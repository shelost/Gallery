import { file } from '$lib/server/audit.js';
import { creatorPhotoOk, creatorSession } from '$lib/server/creator-pages.js';

/*
 * A photo on one of a creator's carousels, at the address their draft gave it (creatorDraft signs each one for that
 * creator). Any other path, or another creator's signature, is not found. ?w= asks for a thumbnail, as on /audit/files.
 */
export async function GET({ params, cookies, url, request }) {
	const session = await creatorSession(cookies);
	if (!creatorPhotoOk(session, params.sig, params.path)) return new Response('Not found', { status: 404 });
	return file(params.path, { w: url.searchParams.get('w'), etag: request.headers.get('if-none-match') });
}
