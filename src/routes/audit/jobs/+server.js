import { json } from '@sveltejs/kit';
import { allowed, readJobEdits, updateJobEdits } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Every change the page has made to finished jobs: { "<handle>/<id>": { status, feedback } }. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readJobEdits(), { headers: NO_STORE });
}

/**
 * Change one finished job: { key: "<handle>/<id>", action } where action is
 * "remove" (hide it from the lists), "restore" (show it again), "feedback" ({ text }: add a note)
 * or "unfeedback" ({ at }: take one note back). Answers with the job's edits after the change.
 */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { key, action, text, at } = await request.json().catch(() => ({}));
	if (typeof key !== 'string' || !/^[\w.]{1,40}\/[\w-]{1,40}$/.test(key)) return new Response('Bad key', { status: 400 });
	const note = typeof text === 'string' ? text.trim().slice(0, 2000) : '';
	if (action === 'feedback' && !note) return new Response('Empty feedback', { status: 400 });
	if (action === 'unfeedback' && typeof at !== 'string') return new Response('Bad note', { status: 400 });
	if (!['remove', 'restore', 'feedback', 'unfeedback'].includes(action)) return new Response('Bad action', { status: 400 });
	const now = new Date().toISOString();
	const entry = await updateJobEdits((all) => {
		const e = { ...all[key] };
		if (action === 'remove') Object.assign(e, { status: 'removed', removedAt: now });
		if (action === 'restore') { delete e.status; delete e.removedAt; }
		if (action === 'feedback') e.feedback = [...(e.feedback || []), { text: note, at: now }].slice(-50);
		if (action === 'unfeedback') e.feedback = (e.feedback || []).filter((f) => f.at !== at);
		if (!e.feedback?.length) delete e.feedback;
		if (Object.keys(e).length) all[key] = e;
		else delete all[key];
		return all[key] ?? {};
	});
	return json(entry, { headers: NO_STORE });
}
