import { json } from '@sveltejs/kit';
import { allowed, readStore } from '$lib/server/audit.js';
import { creatorSession } from '$lib/server/creator-pages.js';
import { reportOf } from '$lib/server/fix-report.js';

/*
 * The fix report page's data, behind the main password only (allowed), and never for a request that carries a
 * creator's session (creatorSession), whatever else it carries. Its words and statuses live in the private store
 * (audit/fix-report/report.json), never in this repo;
 * fix-report.js says which shapes may leave it.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies) || (await creatorSession(cookies))) return new Response('Not found', { status: 404 });
	const doc = await readStore('fix-report/report.json').catch(() => ({}));
	return json(reportOf(doc), { headers: NO_STORE });
}
