import { json } from '@sveltejs/kit';
import { allowed, gradeSavedEdit } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Grade the edited copy a run has (?handle=&id=): the engine's checks on it, kept apart from the run's own. Answers { quality }, null when it has none. */
export async function POST({ url, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const handle = url.searchParams.get('handle') ?? '';
	const id = url.searchParams.get('id') ?? '';
	if (!/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	if (!/^[\w-]{1,40}$/.test(id)) return new Response('Bad id', { status: 400 });
	return json({ quality: await gradeSavedEdit(handle, id) }, { headers: NO_STORE });
}
