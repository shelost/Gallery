// The copy desk: checks a drafted edition against the lexicon so names stay consistent.

import { idsIn, tokenize } from '../../src/lib/news/markup.js';

const NAMED = new Set(['realm', 'person', 'place', 'institution', 'company']);

// A four-digit number from 1500 to 2099 that isn't part of a larger figure ("2,000" or "1500s" is fine).
const YEAR = /(?<![\d,.$])\b(1[5-9]\d\d|20\d\d)\b(?![\d,%]|s\b| (?:people|workers|jobs|soldiers|troops|hostages|homes|feet|paces|librae))/g;
const UNIT = /\b\d[\d,.]*\s?(?:km|kilomet(?:re|er)s?|met(?:re|er)s|miles|kg|kilograms?|tonnes?|tons|barrels|gallons|litres|liters|hectares|acres|mph|km\/h)\b|\b\d{1,2}:\d\d\b/g;

/** @param {string} s */
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param {{ stories: any[], new_entries: any[] }} draft
 * @param {Map<string, any>} lexicon
 * @returns {string[]}
 */
export function check(draft, lexicon) {
	const issues = [];
	const known = new Map(lexicon);
	for (const e of draft.new_entries) {
		if (lexicon.has(e.id)) issues.push(`new entry "${e.id}" reuses an id that already exists (${lexicon.get(e.id).modern}); use the existing entry or a new id`);
		known.set(e.id, e);
	}

	// Modern names that must never appear bare. Short or lowercase terms ("AI", "oil") are
	// too ambiguous to police, so only capitalized names of four letters or more count.
	const watch = [];
	for (const e of known.values()) {
		if (!NAMED.has(e.kind)) continue;
		for (const term of e.match ?? []) {
			if (term.length >= 4 && /^[A-Z]/.test(term)) watch.push({ term, re: new RegExp(`(^|[^\\w])${escape(term)}(?![\\w])`), id: e.id });
		}
	}

	// Callings and offices with plain lowercase names ("colonel", "businesswoman", "judge"):
	// these must be localized too, except inside a quotation, which stays as spoken.
	const callings = [];
	for (const e of known.values()) {
		if (e.kind !== 'calling' && e.kind !== 'office') continue;
		for (const term of e.match ?? []) {
			if (/^[a-z][a-z' -]+$/.test(term)) callings.push({ term, re: new RegExp(`(^|[^\\w-])${escape(term)}(?![\\w-])`), id: e.id });
		}
	}
	// Longer terms first, so "lieutenant colonel" is reported rather than "colonel".
	callings.sort((a, b) => b.term.length - a.term.length);

	const pieces = [
		...draft.stories.map((story, n) => ({ label: `story ${story.story ?? n}`, fields: [['headline', story.headline], ['dek', story.dek], ...story.body.map((p, i) => [`paragraph ${i + 1}`, p])] })),
		...(draft.briefs ?? []).map((b, n) => ({ label: `brief ${b.brief ?? n}`, fields: [['headline', b.headline]] }))
	];
	const localNames = [...known.values()].map((e) => [e.name, ...(e.forms ?? [])].join(' ')).join(' ');

	for (const { label, fields } of pieces) {
		for (const [where, text] of fields) {
			for (const id of idsIn(text)) {
				if (!known.has(id)) issues.push(`${label}, ${where}: unknown id [[${id}]]`);
			}
			for (const t of tokenize(text)) {
				if (t.type === 'name' && t.text && known.has(t.id)) {
					const entry = known.get(t.id);
					if (!resembles(t.text, entry)) issues.push(`${label}, ${where}: "[[${t.id}|${t.text}]]" is not a form of ${entry.name}`);
				}
			}
			const bare = tokenize(text)
				.filter((t) => t.type === 'text')
				.map((t) => t.text)
				.join(' ');
			for (const w of watch) {
				// A modern name that is also part of a lexicon name (Gaza, Syria) is fine.
				if (w.re.test(bare) && !localNames.includes(w.term)) issues.push(`${label}, ${where}: modern name "${w.term}" appears bare; use [[${w.id}]]`);
			}
			let unquoted = unquote(bare);
			for (const c of callings) {
				if (c.re.test(unquoted)) {
					issues.push(`${label}, ${where}: the modern calling "${c.term}" appears bare; use [[${c.id}]] or its plural form`);
					unquoted = unquoted.replace(new RegExp(c.re.source, 'g'), '$1');
				}
			}
			for (const m of bare.matchAll(YEAR)) issues.push(`${label}, ${where}: "${m[0]}" looks like an unshifted modern year (subtract 1400)`);
			for (const m of bare.matchAll(UNIT)) issues.push(`${label}, ${where}: "${m[0].trim()}" is a modern unit; convert it by the style book`);
		}
	}
	return [...new Set(issues)];
}

/** Text with its quotations removed: double-quoted speech, and single-quoted phrases. @param {string} s */
function unquote(s) {
	return s.replace(/["“][^"”]*["”]/g, ' ').replace(/(^|[\s(])['‘][^'’]+['’](?=[\s,.;:!?)]|$)/g, '$1 ');
}

/** Does the display text share a word with the entry's name or forms? */
function resembles(text, entry) {
	const words = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-zͰ-Ͽ一-鿿]+/).filter((w) => w.length >= 3 && !['the', 'and', 'of'].includes(w));
	const allowed = new Set([entry.name, ...(entry.forms ?? []), entry.greek ?? ''].flatMap(words));
	return words(text).some((w) => allowed.has(w) || [...allowed].some((a) => a.length >= 5 && (w.startsWith(a.slice(0, 5)) || a.startsWith(w.slice(0, 5)))));
}

/** Last resort after repair: unwrap ids that still resolve to nothing. */
export function unwrapUnknown(text, known) {
	return text.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, shown) => (known.has(id) ? m : (shown ?? id.replace(/-/g, ' '))));
}
