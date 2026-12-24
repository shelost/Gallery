/*
 * The Create feed's slide pictures, from a private R2 bucket (FEED). Nothing else: no listing, no other files, and
 * nothing of the carousel engine's. Gallery's server is the only one that holds FEED_SECRET:
 *   GET  /<handle>/gens/<id>/feed/<version>/<i>.webp?t=<token>   a token Gallery gave a signed-in page for that creator
 *   PUT  /<same key>  with x-feed-sig                              Gallery saving a picture it checked
 * Anything else, or a token or signature that doesn't check out, is a 404, so the worker says nothing about what it
 * holds. The formats are src/lib/server/feed-pictures.js's (readToken, writeSig); its tests describe them.
 */
const PICTURE = /^(\w[\w.]{0,39})\/gens\/[\w-]{1,40}\/feed\/[0-9a-f]{16}-\w{1,40}\/\d{1,2}\.webp$/;
const SLOT = 12 * 36e5;
const MAX_BYTES = 400_000;
const NOPE = () => new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });

const enc = new TextEncoder();
const keys = new Map();
async function hmac(secret, msg) {
	let k = keys.get(secret);
	if (!k) keys.set(secret, (k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])));
	return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/* Equal strings, compared in constant time. */
function same(a, b) {
	if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
	let d = 0;
	for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return d === 0;
}
async function readOk(secret, key, token, now) {
	const m = PICTURE.exec(key);
	const [exp, sig] = String(token ?? '').split('.');
	const e = Number(exp);
	if (!m || !Number.isFinite(e) || e <= now || e > now + 3 * SLOT) return false;
	return same(sig, await hmac(secret, `read|${m[1]}|${e}`));
}
async function writeOk(secret, key, sig, now) {
	const [exp, h] = String(sig ?? '').split('.');
	const e = Number(exp);
	if (!PICTURE.test(key) || !Number.isFinite(e) || e <= now || e > now + 15 * 60e3) return false;
	return same(h, await hmac(secret, `put|${key}|${e}`));
}
const isWebp = (b) => b.length > 12 && b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70 && b[8] === 87 && b[9] === 69 && b[10] === 66 && b[11] === 80;

export default {
	async fetch(request, env, ctx) {
		const secret = env.FEED_SECRET;
		if (!secret || secret.length < 32) return NOPE();
		const url = new URL(request.url);
		let key;
		try { key = decodeURIComponent(url.pathname.slice(1)); } catch { return NOPE(); }
		const now = Date.now();

		if (request.method === 'PUT') {
			if (!(await writeOk(secret, key, request.headers.get('x-feed-sig'), now))) return NOPE();
			const bytes = new Uint8Array(await request.arrayBuffer());
			if (bytes.length > MAX_BYTES || !isWebp(bytes)) return new Response('Not a small WebP', { status: 400 });
			await env.FEED.put(key, bytes, { httpMetadata: { contentType: 'image/webp' } });
			return new Response(null, { status: 201 });
		}
		if (request.method !== 'GET' && request.method !== 'HEAD') return NOPE();
		if (!(await readOk(secret, key, url.searchParams.get('t'), now))) return NOPE();

		/* A picture's address names its version, so it never changes. The Cache API keeps it (keyed without the token)
		   only on a custom domain; on workers.dev every read goes to R2, which the free tier covers. */
		const cacheKey = new Request(`${url.origin}/${key}`);
		const headers = { 'content-type': 'image/webp', 'cache-control': 'private, max-age=31536000, immutable', 'x-robots-tag': 'noindex', 'cross-origin-resource-policy': 'cross-origin' };
		const kept = await caches.default.match(cacheKey);
		if (kept) return new Response(request.method === 'HEAD' ? null : kept.body, { headers });
		const obj = await env.FEED.get(key);
		if (!obj) return NOPE();
		const body = await obj.arrayBuffer();
		ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=31536000, immutable' } })));
		return new Response(request.method === 'HEAD' ? null : body, { headers });
	}
};
