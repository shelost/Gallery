import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { allowed, editorBundle } from '$lib/server/audit.js';
import { askModel, chatSettings, checkRequest, MAX_REQUEST_BYTES, systemPrompt } from '$lib/server/editor-chat.js';

/*
 * The model behind Stanley's chat in the editor (src/lib/server/editor-chat.js), for this page only: behind the
 * site password, like the page. GET says whether it is on; POST asks it for one plan.
 */
const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { on } = chatSettings(env);
	return json({ on: on && !!(await systemPrompt(editorBundle)) }, { headers: NO_STORE });
}

export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	if (!chatSettings(env).on) return json({ off: true }, { status: 409, headers: NO_STORE });
	const system = await systemPrompt(editorBundle);
	if (!system) return json({ off: true }, { status: 409, headers: NO_STORE });
	if (Number(request.headers.get('content-length') || 0) > MAX_REQUEST_BYTES) return new Response('Too big', { status: 413 });
	const raw = await request.text();
	if (raw.length > MAX_REQUEST_BYTES) return new Response('Too big', { status: 413 });
	let body = null;
	try {
		body = JSON.parse(raw);
	} catch {
		body = null;
	}
	const why = checkRequest(body);
	if (why) return new Response(why, { status: 400 });
	try {
		const { usage, ...plan } = await askModel({ request: body.request, env, system, signal: AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]) });
		/* What each message cost goes to the server's log, not the page. */
		console.log(JSON.stringify({ event: 'editor_chat.plan', handle: typeof body.handle === 'string' ? body.handle.slice(0, 40) : null, actions: Array.isArray(plan.actions) ? plan.actions.length : null, ...usage }));
		return json(plan, { headers: NO_STORE });
	} catch (e) {
		console.log(JSON.stringify({ event: 'editor_chat.failed', error: String(e?.message || e).slice(0, 200) }));
		return new Response('The model did not answer', { status: 502 });
	}
}
