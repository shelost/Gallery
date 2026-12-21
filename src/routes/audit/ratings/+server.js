import { json } from '@sveltejs/kit';
import { allowed, readRatings, setRating } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Every carousel's rating so far (the Sprint 1 page): { "<handle>/<run id>": 1 | 2 | 3 }. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readRatings(), { headers: NO_STORE });
}

/** One carousel's rating: { key: "<handle>/<run id>", rating: 1 | 2 | 3 | null }. Answers every rating. */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { key, rating } = await request.json().catch(() => ({}));
	if (typeof key !== 'string' || !/^[\w.]{1,40}\/[\w-]{1,40}$/.test(key)) return new Response('Bad key', { status: 400 });
	if (rating !== null && ![1, 2, 3].includes(rating)) return new Response('Bad rating', { status: 400 });
	return json(await setRating(key, rating), { headers: NO_STORE });
}
