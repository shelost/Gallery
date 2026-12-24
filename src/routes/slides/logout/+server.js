import { redirect } from '@sveltejs/kit';
import { COOKIE } from '$lib/server/audit.js';
import { endCreatorSession, sameOrigin } from '$lib/server/creator-pages.js';
import { CREATOR_HOME } from '$lib/server/sign-in.js';

/*
 * A creator's Log out: their session is ended on the server (a copy of its cookie stops working too) and the
 * browser goes back to the sign-in at /slides. Only this site's own form can do it.
 */
export const prerender = false;

const CLEAR = { httpOnly: true, secure: true, sameSite: 'lax' };

export async function POST({ cookies, request, url }) {
	if (!sameOrigin(request, url)) return new Response('Forbidden', { status: 403 });
	cookies.delete(COOKIE, { ...CLEAR, path: '/' });
	cookies.delete(COOKIE, { ...CLEAR, path: '/audit' });
	await endCreatorSession(cookies);
	redirect(303, CREATOR_HOME);
}

export function GET() {
	redirect(303, CREATOR_HOME);
}
