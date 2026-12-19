import { json } from '@sveltejs/kit';
import { allowed, readSpend } from '$lib/server/audit.js';

/* What carousels have cost, Mac and cloud: { day, mac: {today, all}, cloud: {today, all, since}, notCounted }. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readSpend(), { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } });
}
