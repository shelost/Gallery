import { posix } from 'node:path';
import { allowed, file } from '$lib/server/audit.js';
import { visitorMayRead } from '$lib/server/studio.js';

/*
 * ?w= asks for a thumbnail (see THUMB_WIDTHS); If-None-Match lets an unchanged file answer 304. Without the
 * password, only a Studio visitor's own carousels can be read (visitorMayRead), and only while the Studio is open.
 * The creator pages' own files (passwords, hashes, sign-in counts) are never served here, to anyone.
 */
export async function GET({ params, cookies, url, request }) {
	if (/^(\.\.\/|\/)*_creator-pages(\/|$)/i.test(posix.normalize(params.path))) return new Response('Not found', { status: 404 });
	if (!allowed(cookies) && !(await visitorMayRead(params.path, cookies))) return new Response('Not found', { status: 404 });
	return file(params.path, { w: url.searchParams.get('w'), etag: request.headers.get('if-none-match') });
}
