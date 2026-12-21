import { json } from '@sveltejs/kit';
import { allowed, saveCarousel } from '$lib/server/audit.js';
import { ownedRun, sameOrigin } from '$lib/server/studio.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Save an edit to one of this visitor's Studio carousels: { id, carousel }. Only their own. */
export async function POST({ request, cookies, url }) {
	const signedIn = allowed(cookies);
	if (!sameOrigin(request, url)) return new Response('Not found', { status: 404 });
	if (Number(request.headers.get('content-length') ?? 0) > 400_000) return new Response('Too large', { status: 413 });
	const { id, carousel } = await request.json().catch(() => ({}));
	if (typeof id !== 'string' || !/^[\w-]{1,40}$/.test(id)) return new Response('Bad id', { status: 400 });
	const house = await ownedRun(cookies, id, signedIn);
	if (!house) return new Response('Not found', { status: 404 });
	if (!Array.isArray(carousel?.slides) || !carousel.slides.length || carousel.slides.length > 20 || JSON.stringify(carousel).length > 400_000) return new Response('Bad carousel', { status: 400 });
	/* A visitor's draft may only point at photos in its own run: nobody's library, nothing off the site. */
	const own = `/audit/files/${house}/gens/${id}/`;
	if (!carousel.slides.every((s) => s?.photoUri == null || s.photoUri === '' || (typeof s.photoUri === 'string' && s.photoUri.startsWith(own) && !s.photoUri.includes('..'))))
		return new Response('Bad photo', { status: 400 });
	await saveCarousel(house, id, carousel);
	return json({ ok: true }, { headers: NO_STORE });
}
