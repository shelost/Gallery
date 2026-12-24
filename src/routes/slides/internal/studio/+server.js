import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { allowed } from '$lib/server/audit.js';
import { APP, HTML, STUDIO, login } from '$lib/server/audit-pages.js';
import { creatorSession } from '$lib/server/creator-pages.js';
import { CREATOR_HOME, signIn } from '$lib/server/sign-in.js';
import { studioConfig } from '$lib/server/studio.js';

/*
 * /slides/internal/studio: type a prompt, get a carousel. Signed in (the audit password), it is one page of the /slides/internal
 * app, with the sidebar. Without the password it is the Studio alone (STUDIO: no sidebar, none of the audit's
 * scripts or data), but only while CAROUSEL_PUBLIC is on; until then a visitor gets the password form, as on every
 * other /slides/internal page. ?signin shows the password form either way. A creator signed in to their own page goes there.
 */
export const prerender = false;

export async function GET({ cookies, url }) {
	if (allowed(cookies)) return new Response(APP, { headers: HTML });
	if (await creatorSession(cookies)) redirect(302, CREATOR_HOME);
	if (studioConfig().open && !url.searchParams.has('signin')) return new Response(STUDIO, { headers: { ...HTML, 'x-frame-options': 'DENY' } });
	return new Response(login(env.AUDIT_PASSWORD ? '' : 'This page isn’t set up yet.'), { status: 401, headers: HTML });
}

export const POST = (event) => signIn(event, '/slides/internal/studio');
