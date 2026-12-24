import { redirect } from '@sveltejs/kit';
import { COOKIE } from '$lib/server/audit.js';
import { endCreatorSession, sameOrigin } from '$lib/server/creator-pages.js';

/*
 * Log out: the sidebar's Log out posts here, and so does a creator's page. The signed cookies are cleared (the
 * main one on the whole site and on /audit, where it used to be kept, and a creator's) and the visitor lands on the
 * password form. /slides/internal/create, not /slides/internal: with the Studio open
 * to everyone, /slides/internal itself is the Studio for a signed-out visitor.
 */
export const prerender = false;

const CLEAR = { httpOnly: true, secure: true, sameSite: 'lax' };

export async function POST({ cookies, request, url }) {
	/* Only this site's own Log out: another site's form can't end a session (the browser sends the origin). */
	if (!sameOrigin(request, url)) return new Response('Forbidden', { status: 403 });
	cookies.delete(COOKIE, { ...CLEAR, path: '/' });
	cookies.delete(COOKIE, { ...CLEAR, path: '/audit' });
	await endCreatorSession(cookies);
	redirect(303, '/slides/internal/create');
}

/* An address typed or followed by hand only lands on the page: logging out takes the button (a POST). */
export function GET() {
	redirect(303, '/slides/internal/create');
}
