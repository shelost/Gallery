import { json } from '@sveltejs/kit';
import { allowed, freshJson, readStore } from '$lib/server/audit.js';

/*
 * The Sprint 1 page's numbers: for each creator, how much of their own work their profile learned from before
 * the Dec 21 rebuild and now. Both sides are the voice profile's own count of its sample (voice.json `sample`:
 * carousels, slides, words placed on slides, and the depth it judged that enough for), and `elsewhere`, the
 * posts from their other platforms and Stanley Brain the voice now also reads. Before is the voice.json in the
 * copy of the profile taken just before the rebuild (`<handle>/_backup/<stamp>/`, in the cloud's storage); now
 * is the live <handle>/voice.json. Only counts leave here, never a word of theirs.
 *
 * A creator first profiled in this sprint (FRESH) had nothing before: their before is zero, marked `fresh`.
 *
 * `daily` is the sprint's daily posts, newest first, kept in the private store (audit/sprint-1/daily.json), never
 * in this repo: { days: [{ date: 'YYYY-MM-DD', groups: [{ title, items: [text] }] }] }. Only plain text leaves here.
 */
const BEFORE = {
	jayhoovy: 'jayhoovy/_backup/2026-12-21T05-16-25Z/voice.json',
	bakingforbusiness: 'bakingforbusiness/_backup/20261221T051701Z/voice.json',
	'sugar.sparrow': 'sugar.sparrow/_backup/20261221T064627Z/voice.json',
	ranastudies_: 'ranastudies_/_backup/20261221T074534Z/voice.json'
};
const FRESH = ['ashley.elle.co'];
const NOTHING = { sample: { at: null, carousels: 0, slides: 0, words: 0, level: null }, elsewhere: { posts: 0, words: 0, by: {} } };
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

const n = (x) => (Number.isFinite(x) ? x : null);
function sample(v) {
	const s = v?.sample;
	if (!s || typeof s !== 'object') return null;
	return { at: typeof v.generatedAt === 'string' ? v.generatedAt : null, carousels: n(s.carousels), slides: n(s.slides), words: n(s.placedWords), level: typeof s.level === 'string' ? s.level : null };
}
function elsewhere(v) {
	const e = v?.elsewhere;
	if (!e || typeof e !== 'object') return { posts: 0, words: 0, by: {} };
	const by = {};
	for (const [k, c] of Object.entries(e.byPlatform || {})) if (/^[\w-]{1,40}$/.test(k) && Number.isFinite(c)) by[k] = c;
	return { posts: n(e.posts) ?? 0, words: n(e.words) ?? 0, by };
}

/* The backups never change, so they are kept for the life of the instance; the live profiles for ten minutes. */
const kept = new Map();
const LIVE_MS = 10 * 60e3;
async function read(path, forever) {
	const had = kept.get(path);
	if (had && (forever || Date.now() - had.at < LIVE_MS)) return had.v;
	const v = await freshJson(path).catch(() => null);
	if (v) kept.set(path, { v: { sample: sample(v), elsewhere: elsewhere(v) }, at: Date.now() });
	return v ? kept.get(path).v : null;
}

const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);
async function daily() {
	const doc = await readStore('sprint-1/daily.json').catch(() => ({}));
	const days = (Array.isArray(doc?.days) ? doc.days : [])
		.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d?.date) && Array.isArray(d.groups))
		.map((d) => ({
			date: d.date,
			groups: d.groups
				.map((g) => ({ title: str(g?.title, 40), items: (Array.isArray(g?.items) ? g.items : []).map((i) => str(i, 600)).filter(Boolean) }))
				.filter((g) => g.items.length)
		}))
		.filter((d) => d.groups.length);
	return days.sort((a, b) => b.date.localeCompare(a.date));
}

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const [creators, days] = await Promise.all([Promise.all(
		[...Object.entries(BEFORE), ...FRESH.map((handle) => [handle, null])].map(async ([handle, path]) => {
			const [was, now] = await Promise.all([path ? read(path, true) : NOTHING, read(`${handle}/voice.json`, false)]);
			return { handle, ...(path ? {} : { fresh: true }), before: was?.sample ?? null, now: now?.sample ?? null, beforeElsewhere: was?.elsewhere ?? null, elsewhere: now?.elsewhere ?? null };
		})
	), daily()]);
	return json({ creators, daily: days }, { headers: NO_STORE });
}
