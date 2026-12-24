import { json } from '@sveltejs/kit';
import { creatorAsk, creatorSession, creatorState, creatorView, previewChoices, sameOrigin } from '$lib/server/creator-pages.js';

/*
 * A creator's own page's data (creator-pages.js): for a creator session, or the main password's read-only preview of
 * one creator's page (creatorView). Starting a carousel takes a creator's own session.
 */
const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const shut = () => new Response('Not found', { status: 404, headers: NO_STORE });

/* A request's body as text, or null once it passes `max` bytes (however it is sent: with a length or in chunks). */
async function readUpTo(request, max) {
	if (Number(request.headers.get('content-length') ?? 0) > max) return null;
	if (!request.body) return '';
	const reader = request.body.getReader();
	const parts = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		/* Past the cap the rest is read and dropped (the platform caps a body's size), so the answer still arrives. */
		size += value.byteLength;
		if (size <= max) parts.push(value);
	}
	return size > max ? null : Buffer.concat(parts).toString('utf8');
}

/** { creator: { name, handle }, canCreate, limit, left, pending, carousels: [{ id, at }], changelog: [{ at, text }] }. */
export async function GET({ cookies }) {
	const view = await creatorView(cookies);
	if (!view) return shut();
	const state = await creatorState(view);
	if (!view.preview) return json(state, { headers: NO_STORE });
	return json({ ...state, canCreate: false, preview: { choices: await previewChoices() } }, { headers: NO_STORE });
}

/*
 * { prompt }: start a carousel for them, from their own profile. Only the prompt is read: whose carousel it is comes
 * from the session, and anything else in the body is ignored. Refused once they have used their limit.
 */
export async function POST({ request, cookies, url }) {
	const session = await creatorSession(cookies);
	if (!session) return shut();
	if (!sameOrigin(request, url)) return json({ reason: 'cross-site' }, { status: 403, headers: NO_STORE });
	const text = await readUpTo(request, 4000);
	if (text === null) return json({ reason: 'prompt' }, { status: 413, headers: NO_STORE });
	let body = {};
	try {
		body = JSON.parse(text);
	} catch {}
	const got = await creatorAsk(session, body?.prompt);
	if (got.id) return json({ id: got.id, left: got.left }, { headers: NO_STORE });
	return json({ reason: got.reason }, { status: got.status, headers: NO_STORE });
}
