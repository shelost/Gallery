import { json } from '@sveltejs/kit';
import { allowed, saveFeedPictures } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/*
 * Keep a carousel's slide pictures for the Create feed (feed-pictures.js): a form with handle, id, src (the hash of
 * the draft they were drawn from), r (the renderer's version), colors (JSON, one per slide) and the WebPs as s0, s1,
 * …. Under the page's password only. Answers { ok, v }, or 409 { error } when the draft has changed since.
 */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const form = await request.formData().catch(() => null);
	if (!form) return new Response('Bad form', { status: 400 });
	const handle = String(form.get('handle') ?? '');
	/* A creator whose profile is still being built has carousels in the feed too: their pictures are kept like any
	   other's (saveFeedPictures keeps them only if they are of the draft as stored). */
	let colors = null;
	try { colors = JSON.parse(String(form.get('colors') ?? 'null')); } catch {}
	const files = [];
	for (let i = 0; form.has(`s${i}`) && i < 31; i++) {
		const f = form.get(`s${i}`);
		files.push(typeof f === 'string' ? new Uint8Array() : new Uint8Array(await f.arrayBuffer()));
	}
	const out = await saveFeedPictures({ handle, id: String(form.get('id') ?? ''), src: String(form.get('src') ?? ''), r: String(form.get('r') ?? ''), colors, files }).catch((e) => ({ error: String(e?.message ?? e), down: true }));
	if (out.error) return json({ error: out.error }, { status: out.down ? 502 : /changed|no draft/.test(out.error) ? 409 : 400, headers: NO_STORE });
	return json(out, { headers: NO_STORE });
}
