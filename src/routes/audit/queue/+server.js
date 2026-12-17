import { json } from '@sveltejs/kit';
import { addToQueue, allowed, readQueue, readRunner } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const DAY = 864e5;

/** What the sandbox has been asked for in the last day, and whether its runner is online. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const [items, runner] = await Promise.all([readQueue(), readRunner()]);
	const recent = items.filter((i) => i.status !== 'done' || Date.now() - Date.parse(i.endedAt || i.at) < DAY);
	return json({ items: recent, runner: runner?.at ? runner : null }, { headers: NO_STORE });
}

/** Ask the sandbox for a carousel: { handle, prompt }. */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { handle, prompt } = await request.json().catch(() => ({}));
	if (typeof handle !== 'string' || !/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	const text = typeof prompt === 'string' ? prompt.trim().slice(0, 600) : '';
	if (!text) return new Response('Empty prompt', { status: 400 });
	return json(await addToQueue(handle, text), { headers: NO_STORE });
}
