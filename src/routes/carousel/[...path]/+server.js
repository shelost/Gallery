import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { COOKIE, COOKIE_OPTIONS, allowed, tokenFor } from '$lib/server/audit.js';
import { APP, HTML, login } from '$lib/server/audit-pages.js';
import { studioConfig } from '$lib/server/studio.js';

/*
 * /carousel and every page under it (/carousel/create, /carousel/@<handle>/<view>, …) is one document: the
 * page reads its own address and draws the page asked for. The data and the calls it makes stay at /audit/*.
 */
export const prerender = false;

/* A creator's other accounts live on their one page now: an old address for one lands there, on that account. */
const MERGED = { studywrana: 'ranastudies_', 'its.ranazaky': 'ranastudies_' };

export function GET({ cookies, params }) {
	const m = /^@([\w.]+)(\/.*)?$/.exec(params.path || '');
	if (m && MERGED[m[1]]) redirect(308, `/carousel/@${MERGED[m[1]]}${m[2] || ''}?acct=${encodeURIComponent(m[1])}`);
	if (allowed(cookies)) return new Response(APP, { headers: HTML });
	/* With the Studio open to everyone, /carousel itself is the Studio for a visitor without the password. */
	if (!params.path && studioConfig().open) redirect(302, '/carousel/studio');
	return new Response(login(env.AUDIT_PASSWORD ? '' : 'This page isn’t set up yet.'), { status: 401, headers: HTML });
}

/* The password form posts to the page it was shown on, so signing in lands there. */
export async function POST({ request, cookies, url }) {
	const form = await request.formData();
	const token = tokenFor(form.get('password'));
	if (!token) return new Response(login('That password isn’t right.'), { status: 401, headers: HTML });
	cookies.set(COOKIE, token, COOKIE_OPTIONS);
	redirect(303, url.pathname);
}
