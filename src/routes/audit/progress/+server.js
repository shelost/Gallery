import { json } from '@sveltejs/kit';
import { allowed, readProgress } from '$lib/server/audit.js';

/** Each creator's pipeline steps, as the local runs last reported them. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readProgress(), { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } });
}
