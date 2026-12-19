import { json } from '@sveltejs/kit';
import { allowed, readEngine } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** The engine description the Engine tab draws (audit/_engine.json in the private store); {} until one is written. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readEngine(), { headers: NO_STORE });
}
