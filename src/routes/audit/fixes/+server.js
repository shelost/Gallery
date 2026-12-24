import { json } from '@sveltejs/kit';
import { allowed, readStore } from '$lib/server/audit.js';
import { reportOf } from '$lib/server/fix-report.js';

/*
 * The fix report for /carousel/fixes, behind the main password only (allowed): a creator's own sign-in never reaches
 * it. Its words and statuses live in the private store (audit/fix-report/report.json), never in this repo;
 * fix-report.js says which shapes may leave it.
 */
const NO_STORE = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const doc = await readStore('fix-report/report.json').catch(() => ({}));
	return json(reportOf(doc), { headers: NO_STORE });
}
