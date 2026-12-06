#!/usr/bin/env node
// Makes one edition of the Novarum Romanorum:
//   1. fetch today's headlines from public feeds and group them by story,
//   2. have the editor choose the day's stories,
//   3. fetch the full text of the chosen stories from their sources,
//   4. have the writer localize and write them against the lexicon,
//   5. check every name against the lexicon, and send it back once if anything is off,
//   6. save the edition and add any new coinages to the lexicon.
//
// Usage: npm run news [-- --date 2026-12-05] [-- --stories 15] [-- --briefs 14] [-- --force]
//        npm run news -- --revise   send the day's cached draft back through the copy desk
//                                    under the current style book and lexicon, then save it again

import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchAll, cluster, shortlist, articleText, readableFirst, addImages } from './feeds.js';
import { generate, MODEL } from './model.js';
import { systemPrompt, selectPrompt, writePrompt, repairPrompt, SELECT_SCHEMA, WRITE_SCHEMA } from './prompts.js';
import { check, unwrapUnknown } from './check.js';
import { OFFSET } from '../../src/lib/news/calendar.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const LEXICON = join(root, 'src/lib/news/lexicon.json');
const EDITIONS = join(root, 'src/lib/news/editions');
const CACHE = join(root, 'scripts/news/.cache');

const arg = (name, fallback) => {
	const i = process.argv.indexOf(`--${name}`);
	return i > -1 ? process.argv[i + 1] : fallback;
};
const localDate = () => {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const date = arg('date', localDate());
const count = Number(arg('stories', 15));
const briefCount = Number(arg('briefs', 14));
const out = join(EDITIONS, `${date}.json`);

const revise = process.argv.includes('--revise');

if (!process.argv.includes('--force') && !revise) {
	try {
		await access(out);
		console.log(`Edition ${date} already exists. Pass --force to make it again.`);
		process.exit(0);
	} catch {}
}

const lexicon = JSON.parse(await readFile(LEXICON, 'utf8'));
const known = new Map(lexicon.entries.map((e) => [e.id, e]));
const system = systemPrompt(lexicon, Number(date.slice(0, 4)) - OFFSET);
await mkdir(join(CACHE, date), { recursive: true });
const save = (name, data) => writeFile(join(CACHE, date, name), JSON.stringify(data, null, 1));

console.log(`Novarum Romanorum, ${date} (${MODEL})`);

/** @type {any[]} */ let chosen;
/** @type {any[]} */ let briefs;
/** @type {any} */ let draft;

if (revise) {
	const cached = (name) => readFile(join(CACHE, date, name), 'utf8').then(JSON.parse);
	({ chosen, briefs } = await cached('chosen.json'));
	draft = await cached('draft.json');
	// Coinages from the first pass are in the lexicon already.
	draft.new_entries = (draft.new_entries ?? []).filter((e) => !known.has(e.id));
	console.log(`Revising the ${date} draft against the current style book…`);
} else {
	console.log('Gathering headlines…');
	const items = await fetchAll();
	const groups = cluster(items);
	const pool = shortlist(groups);
	console.log(`  ${items.length} headlines, ${groups.length} stories, ${pool.length} on the shortlist`);
	await save('pool.json', pool);

	console.log('Choosing the stories…');
	const picks = await generate({ system, prompt: selectPrompt(pool, count, briefCount), schema: SELECT_SCHEMA, effort: 'medium', label: 'editor' });
	const used = new Set();
	const resolve = (list, limit) =>
		list
			.map((p) => ({ ...p, groups: p.groups.filter((g) => pool[g] && !used.has(g)) }))
			.filter((p) => p.groups.length && p.groups.every((g) => used.add(g)))
			.map((p) => ({ ...p, items: p.groups.flatMap((g) => pool[g].items) }))
			.slice(0, limit);
	chosen = resolve(picks.stories, count);
	briefs = resolve(picks.briefs, briefCount);
	for (const p of chosen) console.log(`  [${p.section}] ${p.angle}`);
	for (const p of briefs) console.log(`  brief [${p.section}] ${p.angle}`);

	console.log('Reading the sources…');
	await Promise.all(
		chosen.map(async (story) => {
			story.texts = [];
			for (const item of readableFirst(story.items)) {
				if (story.texts.length >= 2) break;
				const text = await articleText(item.link);
				if (text.length > 400) story.texts.push({ outlet: item.outlet, text });
			}
		})
	);
	console.log(`  full text for ${chosen.filter((s) => s.texts.length).length} of ${chosen.length} stories`);
	await save('chosen.json', { chosen, briefs });

	console.log('Writing the edition…');
	draft = await generate({ system, prompt: writePrompt(chosen, briefs), schema: WRITE_SCHEMA, effort: 'high', label: 'writer' });
	await save('draft.json', draft);
}

let issues = check(draft, known);
if (issues.length) {
	console.log(`  the copy desk found ${issues.length} problems; sending it back`);
	for (const i of issues) console.log(`    ${i}`);
	draft = await generate({ system, prompt: repairPrompt(draft, issues), schema: WRITE_SCHEMA, effort: 'medium', label: 'copy desk' });
	await save('draft.json', draft);
	issues = check(draft, known);
	for (const i of issues) console.log(`  still: ${i}`);
}

// Add the new coinages to the lexicon, so tomorrow's paper uses the same names.
const coined = [];
for (const e of draft.new_entries) {
	if (known.has(e.id) || !/^[a-z0-9-]+$/.test(e.id)) continue;
	const entry = { id: e.id, kind: e.kind, modern: e.modern, match: e.match, name: e.name, forms: e.forms, ...(e.greek ? { greek: e.greek } : {}), gloss: e.gloss, since: date };
	lexicon.entries.push(entry);
	known.set(e.id, entry);
	coined.push(e.id);
}

const fix = (s) => unwrapUnknown(s, known);
/** One link per outlet, with the outlet's own headline and summary, for the paper's key. */
const sourcesOf = (items) => {
	const seen = new Set();
	return items
		.filter((it) => !seen.has(it.outlet) && seen.add(it.outlet))
		.slice(0, 4)
		.map((it) => ({ outlet: it.outlet, title: it.title, url: it.link, summary: it.summary.slice(0, 400) }));
};
const edition = {
	date,
	generated: new Date().toISOString(),
	model: MODEL,
	motto: draft.motto,
	stories: draft.stories.map((s, i) => {
		const source = chosen[s.story] ?? chosen[i];
		return {
			section: source.section,
			kicker: s.kicker,
			headline: fix(s.headline),
			dek: fix(s.dek),
			body: s.body.map(fix),
			modern: s.modern_headline,
			sources: sourcesOf(source.items)
		};
	}),
	briefs: (draft.briefs ?? [])
		.map((b, i) => {
			const source = briefs[b.brief] ?? briefs[i];
			return source && { section: source.section, headline: fix(b.headline), modern: b.modern_headline, sources: sourcesOf(source.items) };
		})
		.filter(Boolean),
	coined
};

// A revision keeps the record of what the first pass coined.
if (revise) {
	try {
		const before = JSON.parse(await readFile(out, 'utf8'));
		edition.coined = [...new Set([...(before.coined ?? []), ...coined])];
	} catch {}
}

console.log('Finding pictures…');
const feedImages = new Map(chosen.flatMap((s) => s.items).map((it) => [it.link, it.image]));
console.log(`  pictures for ${await addImages(edition.stories, feedImages)} of ${edition.stories.length} stories`);

await mkdir(EDITIONS, { recursive: true });
await writeFile(out, JSON.stringify(edition, null, '\t') + '\n');
await writeFile(LEXICON, serialize(lexicon));
console.log(`Saved ${out}`);
console.log(`  ${edition.stories.length} stories, ${edition.briefs.length} briefs; coined ${coined.length ? coined.join(', ') : 'nothing new'}`);

/** One entry per line, so each day's coinages show up as clean one-line diffs. */
function serialize(lex) {
	const rows = lex.entries.map((e) => '    ' + JSON.stringify(e, null, 1).replace(/\n\s*/g, (m, i, all) => (all[i - 1] === '[' || all[i + m.length] === ']' || all[i - 1] === '{' || all[i + m.length] === '}' ? '' : ' '))).join(',\n');
	return `{\n  "about": ${JSON.stringify(lex.about)},\n  "entries": [\n${rows}\n  ]\n}\n`;
}
