import { json } from '@sveltejs/kit';
import { allowed, listedCreators } from '$lib/server/audit.js';

/*
 * The creators listed in the private store (audit/_creators.json) as not built yet, split by where their data says
 * they stand: { inProgress: [{ handle, name, posts, slides, avatar }], ready: [{ handle, name }] }. In progress goes
 * to the sidebar and their own page; ready joins the creators. Never in this repo; creators.js says which shapes
 * may leave the store.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await listedCreators(), { headers: NO_STORE });
}
