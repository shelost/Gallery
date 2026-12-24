import { redirect } from '@sveltejs/kit';
import { COOKIE } from '$lib/server/audit.js';

/*
 * Log out: the sidebar's Log out posts here. The signed cookie is cleared (on the whole site, and on /audit where it
 * used to be kept) and the visitor lands on the password form. /carousel/create, not /carousel: with the Studio open
 * to everyone, /carousel itself is the Studio for a signed-out visitor.
 */
export const prerender = false;

const CLEAR = { httpOnly: true, secure: true, sameSite: 'lax' };

export function POST({ cookies }) {
	cookies.delete(COOKIE, { ...CLEAR, path: '/' });
	cookies.delete(COOKIE, { ...CLEAR, path: '/audit' });
	redirect(303, '/carousel/create');
}

/* An address typed or followed by hand only lands on the page: logging out takes the button (a POST). */
export function GET() {
	redirect(303, '/carousel/create');
}
