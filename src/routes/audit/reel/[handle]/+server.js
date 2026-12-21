import { json } from '@sveltejs/kit';
import { allowed } from '$lib/server/audit.js';
import { reelCodes } from '$lib/server/audit-reel.js';

/** Which of a creator's reels have a video stored: [shortcode]. Asked once per visit by the Posts tab's reel viewer. */
export async function GET({ params, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await reelCodes(params.handle), { headers: { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' } });
}
