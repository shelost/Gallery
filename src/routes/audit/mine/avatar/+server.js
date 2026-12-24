import { creatorAvatar, creatorSession } from '$lib/server/creator-pages.js';

/* The signed-in creator's own picture: it names no one, so it can only ever be theirs. */
export async function GET({ cookies }) {
	const session = await creatorSession(cookies);
	if (!session) return new Response('Not found', { status: 404 });
	return creatorAvatar(session.handle);
}
