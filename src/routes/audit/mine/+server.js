import { json } from '@sveltejs/kit';
import { creatorAsk, creatorSession, creatorState, sameOrigin } from '$lib/server/creator-pages.js';

/* A creator's own page's data (creator-pages.js). Only a creator session reaches it; the main password has its own pages. */
const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const shut = () => new Response('Not found', { status: 404, headers: NO_STORE });

/** { creator: { name, handle }, canCreate, limit, left, pending, carousels: [{ id, at }], changelog: [{ at, text }] }. */
export async function GET({ cookies }) {
	const session = await creatorSession(cookies);
	if (!session) return shut();
	return json(await creatorState(session), { headers: NO_STORE });
}

/*
 * { prompt }: start a carousel for them, from their own profile. Only the prompt is read: whose carousel it is comes
 * from the session, and anything else in the body is ignored. Refused once they have used their limit.
 */
export async function POST({ request, cookies, url }) {
	const session = await creatorSession(cookies);
	if (!session) return shut();
	if (!sameOrigin(request, url)) return json({ reason: 'cross-site' }, { status: 403, headers: NO_STORE });
	if (Number(request.headers.get('content-length') ?? 0) > 4000) return json({ reason: 'prompt' }, { status: 413, headers: NO_STORE });
	const body = await request.json().catch(() => ({}));
	const got = await creatorAsk(session, body?.prompt);
	if (got.id) return json({ id: got.id, left: got.left }, { headers: NO_STORE });
	return json({ reason: got.reason }, { status: got.status, headers: NO_STORE });
}
