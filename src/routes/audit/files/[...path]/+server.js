import { allowed, file } from '$lib/server/audit.js';

/* ?w= asks for a thumbnail (see THUMB_WIDTHS); If-None-Match lets an unchanged file answer 304. */
export function GET({ params, cookies, url, request }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return file(params.path, { w: url.searchParams.get('w'), etag: request.headers.get('if-none-match') });
}
