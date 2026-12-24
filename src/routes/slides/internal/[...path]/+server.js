import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { allowed } from '$lib/server/audit.js';
import { APP, HTML, login } from '$lib/server/audit-pages.js';
import { creatorSession } from '$lib/server/creator-pages.js';
import { CREATOR_HOME, signIn } from '$lib/server/sign-in.js';
import { studioConfig } from '$lib/server/studio.js';

/*
 * /slides/internal and every page under it (/slides/internal/create, /slides/internal/@<handle>/<view>, …) is one document: the
 * page reads its own address and draws the page asked for. The data and the calls it makes stay at /audit/*.
 * A creator signed in with their own password (creator-pages.js) has their own page at /slides; any address here
 * takes them there.
 */
export const prerender = false;

/* A creator's other accounts live on their one page now: an old address for one lands there, on that account. */
const MERGED = { studywrana: 'ranastudies_', 'its.ranazaky': 'ranastudies_' };

export async function GET({ cookies, params }) {
	const m = /^@([\w.]+)(\/.*)?$/.exec(params.path || '');
	if (m && MERGED[m[1]]) redirect(308, `/slides/internal/@${MERGED[m[1]]}${m[2] || ''}?acct=${encodeURIComponent(m[1])}`);
	if (allowed(cookies)) return new Response(APP, { headers: HTML });
	if (await creatorSession(cookies)) redirect(302, params.path === 'whats-new' ? `${CREATOR_HOME}/whats-new` : CREATOR_HOME);
	/* With the Studio open to everyone, /slides/internal itself is the Studio for a visitor without the password. */
	if (!params.path && studioConfig().open) redirect(302, '/slides/internal/studio');
	return new Response(login(env.AUDIT_PASSWORD ? '' : 'This page isn’t set up yet.'), { status: 401, headers: HTML });
}

/* The password form posts to the page it was shown on, so signing in lands there. */
export const POST = (event) => signIn(event, event.url.pathname);
