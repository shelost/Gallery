import { json } from '@sveltejs/kit';
import { allowed, readStore } from '$lib/server/audit.js';

/*
 * Sprint 1's daily updates, newest first, for /carousel/updates/<date>. The text is kept in the private store
 * (audit/sprint-1/daily.json), never in this repo: { days: [{ date: 'YYYY-MM-DD', groups: [{ title, items: [text] }] }] }.
 * A new day is a new entry in that file; the sidebar and the page pick it up. Only plain text leaves here.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };
const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const doc = await readStore('sprint-1/daily.json').catch(() => ({}));
	const days = (Array.isArray(doc?.days) ? doc.days : [])
		.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d?.date) && Array.isArray(d.groups))
		.map((d) => ({
			date: d.date,
			groups: d.groups
				.map((g) => ({ title: str(g?.title, 40), items: (Array.isArray(g?.items) ? g.items : []).map((i) => str(i, 600)).filter(Boolean) }))
				.filter((g) => g.items.length)
		}))
		.filter((d) => d.groups.length)
		.sort((a, b) => b.date.localeCompare(a.date));
	return json({ days }, { headers: NO_STORE });
}
