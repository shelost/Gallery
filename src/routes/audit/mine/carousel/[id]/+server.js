import { json } from '@sveltejs/kit';
import { creatorDraft, creatorSession } from '$lib/server/creator-pages.js';

/* One of a creator's own carousels, as their page draws it (creatorDraft: the slides, nothing about how it was made). */
export async function GET({ cookies, params }) {
	const session = await creatorSession(cookies);
	const draft = session && (await creatorDraft(session.handle, params.id));
	if (!draft) return new Response('Not found', { status: 404 });
	return json(draft, { headers: { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' } });
}
