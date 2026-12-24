import { json } from '@sveltejs/kit';
import { allowed, inProgress, savePhoto } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const MAX_BYTES = 4_000_000;

/** Keep a photo uploaded in a sandbox carousel's editor: ?handle=&id=, the image as the body. Answers { url }. */
export async function POST({ request, url, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const handle = url.searchParams.get('handle') ?? '';
	const id = url.searchParams.get('id') ?? '';
	if (!/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	if (!/^[\w-]{1,40}$/.test(id)) return new Response('Bad id', { status: 400 });
	/* A creator whose profile isn't built yet has no carousels to keep. */
	if (await inProgress(handle)) return json({ reason: 'in-progress' }, { status: 409, headers: NO_STORE });
	const type = (request.headers.get('content-type') ?? '').split(';')[0].trim();
	if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return new Response('Only JPEG, PNG or WebP photos', { status: 415 });
	const bytes = new Uint8Array(await request.arrayBuffer());
	if (!bytes.length || bytes.length > MAX_BYTES) return new Response('That photo is too large', { status: 413 });
	const path = await savePhoto(handle, id, bytes, type);
	return json({ url: `/audit/files/${path}` }, { headers: NO_STORE });
}
