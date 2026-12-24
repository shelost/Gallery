import { redirect } from '@sveltejs/kit';
import legacy from '$lib/audit/js/audit-legacy.js?raw';
import { COOKIE, COOKIE_OPTIONS, allowed, tokenFor } from '$lib/server/audit.js';
import { creatorSession, creatorsOn } from '$lib/server/creator-pages.js';
import { CREATOR_HOME, signIn } from '$lib/server/sign-in.js';

/*
 * The page moved to /slides/internal (it was /carousel in between). An old /audit link carries its page in the #anchor, which never reaches the
 * server, so this answers with a page that reads it and goes on to the new address (see audit-legacy.js).
 * Signed-in visitors also get their cookie again for the whole site: it used to be kept for /audit only.
 * The data and the page's calls (/audit/files, /audit/js, /audit/queue, …) stay where they are.
 */
export const prerender = false;

const HEADERS = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'no-store' };

export async function GET({ cookies }) {
	/* A creator has one page; the old address takes them there, not to this one. */
	if (!allowed(cookies) && (await creatorSession(cookies))) redirect(302, CREATOR_HOME);
	if (allowed(cookies) && cookies.get(COOKIE)) {
		const token = cookies.get(COOKIE);
		cookies.delete(COOKIE, { path: '/audit', secure: true, httpOnly: true, sameSite: 'lax' });
		cookies.set(COOKIE, token, COOKIE_OPTIONS);
	}
	return new Response(page, { headers: HEADERS });
}

/* A password form left open on the old page still signs in (counted like the new form's while creator pages are on). */
export async function POST(event) {
	const { request, cookies } = event;
	if (creatorsOn()) return signIn(event, '/slides/internal');
	const token = tokenFor((await request.formData()).get('password'));
	if (token) cookies.set(COOKIE, token, COOKIE_OPTIONS);
	redirect(303, '/slides/internal');
}

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Slides internal</title>
<script>${legacy}
location.replace(legacyPath(location.hash, () => true) || "/slides/internal");</script>
</head><body><noscript><a href="/slides/internal">This page moved to /slides/internal.</a></noscript></body></html>`;
