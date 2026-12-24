import { json } from '@sveltejs/kit';
import { allowed, readStore } from '$lib/server/audit.js';
import { inProgressOf } from '$lib/server/creators.js';

/*
 * The creators whose profile isn't built yet, for the sidebar and their own page: { inProgress: [{ handle, name,
 * posts, avatar }] }. Kept in the private store (audit/_creators.json), never in this repo; creators.js says which
 * shapes may leave it.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const doc = await readStore('_creators.json').catch(() => ({}));
	return json({ inProgress: inProgressOf(doc) }, { headers: NO_STORE });
}
