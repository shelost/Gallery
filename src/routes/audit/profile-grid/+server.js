import { json } from '@sveltejs/kit';
import { allowed, profileGrids } from '$lib/server/audit.js';

/** The screenshots of one creator's real Instagram grid, for the top of their Posts tab. */
export async function GET({ cookies, url }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const paths = await profileGrids(url.searchParams.get('handle') ?? '');
	return json(paths, { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } });
}
