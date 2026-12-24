import { json } from '@sveltejs/kit';
import { SEND_SLOTS, allowed, inProgress, readPicks, setPicks } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Every creator's send set as picked so far (the Remix page). */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readPicks(), { headers: NO_STORE });
}

/** One creator's picks of one kind, slot by slot: { handle, kind: "remix" | "original", keys: [key | null] }. */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { handle, kind, keys } = await request.json().catch(() => ({}));
	if (typeof handle !== 'string' || !/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	if (!Object.hasOwn(SEND_SLOTS, kind)) return new Response('Bad kind', { status: 400 });
	/* A creator whose profile isn't built yet has no carousels to keep. */
	if (await inProgress(handle)) return json({ reason: 'in-progress' }, { status: 409, headers: NO_STORE });
	if (!Array.isArray(keys) || keys.length > SEND_SLOTS[kind]) return new Response('Bad keys', { status: 400 });
	const own = (k) => k === null || (typeof k === 'string' && k.startsWith(`${handle}/`) && /^[\w-]{1,40}$/.test(k.slice(handle.length + 1)));
	if (!keys.every(own)) return new Response('Bad keys', { status: 400 });
	if (new Set(keys.filter(Boolean)).size !== keys.filter(Boolean).length) return new Response('A carousel is picked twice', { status: 400 });
	return json(await setPicks(handle, kind, keys), { headers: NO_STORE });
}
