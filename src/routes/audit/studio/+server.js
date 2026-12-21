import { json } from '@sveltejs/kit';
import { allowed, visitorOf } from '$lib/server/audit.js';
import { askStudio, cleanPrompt, forget, sameOrigin, studioConfig, studioState } from '$lib/server/studio.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
/* Nobody without the password reaches the Studio's data while it is closed to them. */
const shut = () => new Response('Not found', { status: 404 });

/** The Studio's state for this visitor: { signedIn, ready, why, promptMax, left, perDay, items }. Their own carousels only. */
export async function GET({ cookies, getClientAddress }) {
	const signedIn = allowed(cookies);
	if (!signedIn && !studioConfig().open) return shut();
	return json(await studioState({ cookies, address: visitorOf(getClientAddress()), signedIn }), { headers: NO_STORE });
}

/**
 * { prompt }: ask for a carousel; answers { item, left }, or { reason } with 429 (a limit; retryMs for the cooldown),
 * 503 (not set up, or the cloud is down) or 400 (no prompt, or too long).
 * { forget: id }: take one of their carousels off their Studio.
 */
export async function POST({ request, cookies, url, getClientAddress }) {
	const signedIn = allowed(cookies);
	if (!signedIn && !studioConfig().open) return shut();
	if (!sameOrigin(request, url)) return json({ reason: 'cross-site' }, { status: 403, headers: NO_STORE });
	if (Number(request.headers.get('content-length') ?? 0) > 4000) return json({ reason: 'too-long' }, { status: 413, headers: NO_STORE });
	const body = await request.json().catch(() => ({}));
	if (typeof body.forget === 'string') {
		if (!/^[\w-]{1,40}$/.test(body.forget)) return json({ reason: 'bad-id' }, { status: 400, headers: NO_STORE });
		return json({ ok: await forget(cookies, body.forget) }, { headers: NO_STORE });
	}
	const prompt = cleanPrompt(body.prompt);
	if (!prompt) return json({ reason: 'prompt' }, { status: 400, headers: NO_STORE });
	const got = await askStudio({ cookies, address: visitorOf(getClientAddress()), signedIn, prompt });
	if (got.item) return json(got, { headers: NO_STORE });
	return json({ reason: got.reason, retryMs: got.retryMs }, { status: got.status, headers: NO_STORE });
}
