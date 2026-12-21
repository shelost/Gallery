import { json } from '@sveltejs/kit';
import { allowed, freshJson } from '$lib/server/audit.js';

/*
 * Many runs' quality records in one answer, for the Sprint 1 page's send set: { keys: ["<handle>/<id>", …] } →
 * { records: { "<handle>/<id>": quality.json | null } }. The page used to ask for each record itself, one request
 * apiece, and waited for every remix's before it drew anything (about ten seconds for ~200). Here they are read
 * side by side, close to the data, and each kept a minute per instance (a run can be graded again later, so not
 * longer), so a page load mostly reads what the last one already did.
 */
const KEY = /^[\w.]{1,40}\/[\w-]{1,40}$/;
const MAX = 400;
const AT_ONCE = 24;
const TTL = 60e3;
const kept = new Map();

async function record(key) {
	const had = kept.get(key);
	if (had && Date.now() - had.at < TTL) return had.v;
	const [handle, id] = key.split('/');
	const v = await freshJson(`${handle}/gens/${id}/quality.json`).catch(() => null);
	const q = v && typeof v === 'object' ? v : null;
	kept.set(key, { v: q, at: Date.now() });
	return q;
}

export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const body = await request.json().catch(() => null);
	const keys = Array.isArray(body?.keys) ? [...new Set(body.keys.filter((k) => typeof k === 'string' && KEY.test(k)))] : null;
	if (!keys || keys.length > MAX) return new Response('Bad keys', { status: 400 });
	const records = {};
	const next = keys.slice();
	const one = async () => {
		for (let k; (k = next.shift()); ) records[k] = await record(k);
	};
	await Promise.all(Array.from({ length: Math.min(AT_ONCE, keys.length) }, one));
	return json({ records }, { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } });
}
