import { json } from '@sveltejs/kit';
import { allowed, readStore } from '$lib/server/audit.js';
import { cardsOf, daysOf, sprintOf, storyOf, trainingOf } from '$lib/server/sprint-updates.js';

/*
 * Sprint 1's daily updates, newest first, for /carousel/updates/<date>. The text is kept in the private store
 * (audit/sprint-1/daily.json), never in this repo; sprint-updates.js says which shapes may leave it (each section's
 * title and items, and optionally a caption and its pictures and charts). A new day is a new entry in that file.
 * The same file names the sprint (its goal and days) for the Sprint 1 homepage, and holds each day's cards.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const doc = await readStore('sprint-1/daily.json').catch(() => ({}));
	return json({ days: daysOf(doc), sprint: sprintOf(doc), cards: cardsOf(doc), story: storyOf(doc), training: trainingOf(doc) }, { headers: NO_STORE });
}
