import { redirect } from '@sveltejs/kit';
import { signIn } from '$lib/server/sign-in.js';

/*
 * The internal site moved from /carousel to /slides/internal (creators have /slides). An old page address lands on
 * the same page there, its query kept (the browser keeps the #hash). Temporary (307) until the move has settled.
 * Only page loads move: a password form left open on an old page still signs in here, then lands on the new page.
 */
export const prerender = false;

const moved = (url) => `/slides/internal${url.pathname.slice('/carousel'.length)}${url.search}`;

export function GET({ url }) {
	redirect(307, moved(url));
}

export const POST = (event) => signIn(event, moved(event.url));
