import { json } from '@sveltejs/kit';
import { allowed, inProgress, saveCarousel } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Save an edited sandbox carousel: { handle, id, carousel } with the draft's slides. */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { handle, id, carousel } = await request.json().catch(() => ({}));
	if (typeof handle !== 'string' || !/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	if (typeof id !== 'string' || !/^[\w-]{1,40}$/.test(id)) return new Response('Bad id', { status: 400 });
	/* A creator whose profile isn't built yet has no carousels to keep. */
	if (await inProgress(handle)) return json({ reason: 'in-progress' }, { status: 409, headers: NO_STORE });
	if (!Array.isArray(carousel?.slides) || !carousel.slides.length || JSON.stringify(carousel).length > 400_000) return new Response('Bad carousel', { status: 400 });
	await saveCarousel(handle, id, carousel);
	return json({ ok: true }, { headers: NO_STORE });
}
