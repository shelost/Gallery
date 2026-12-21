import { allowed } from '$lib/server/audit.js';
import { reelVideo } from '$lib/server/audit-reel.js';

/** One reel's video (signed in, like /audit/files), in byte ranges so Safari can play it. */
export function GET({ params, cookies, request }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return reelVideo(params.handle, params.code, request.headers.get('range'));
}
