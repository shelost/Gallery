import { file } from '$lib/server/audit.js';
import { creatorPhotoPath, creatorSession } from '$lib/server/creator-pages.js';

/*
 * A photo on one of a creator's carousels, at the sealed address their draft gave it (creatorDraft): the address
 * holds the file's place, encrypted for that creator. Anything else, or another creator's address, is not found.
 * ?w= asks for a thumbnail, as on /audit/files.
 */
export async function GET({ params, cookies, url, request }) {
	const path = creatorPhotoPath(await creatorSession(cookies), params.token);
	if (!path) return new Response('Not found', { status: 404 });
	return file(path, { w: url.searchParams.get('w'), etag: request.headers.get('if-none-match') });
}
