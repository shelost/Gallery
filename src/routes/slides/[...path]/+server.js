import { redirect } from '@sveltejs/kit';
import { allowed } from '$lib/server/audit.js';
import { CREATOR, HTML, creatorLinkPage, creatorLogin } from '$lib/server/audit-pages.js';
import { LINK_RE, PREVIEW_COOKIE, PREVIEW_COOKIE_OPTIONS, creatorLinkSignIn, creatorPasswordsOn, creatorSession, creatorView, hasPage } from '$lib/server/creator-pages.js';
import { CREATOR_HOME, signIn } from '$lib/server/sign-in.js';

/*
 * The creators' address: /slides is a creator's own page (creator-pages.js), their carousels, and /slides/whats-new
 * what changed. Each creator has a link of their own, /slides/<name>-<random>: opening it signs them in and lands on
 * /slides, so the link leaves the address bar at once and no page ever loads under it. Signed out, /slides asks them
 * to open their link (or, while creator passwords are on, for a password). A creator's session sees only their own
 * page, whatever the address asks for. The main password sees the same page as a preview of one creator's, picked with
 * ?as=<handle> (remembered for the visit); the team's own pages stay at /slides/internal. Their data stays at
 * /audit/mine/*.
 */
export const prerender = false;

const PAGES = new Set(['', 'whats-new']);
/* No page here hands its address to another site: a link must never travel in a Referer. */
const PAGE_HEADERS = { ...HTML, 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' };

const signedOut = async () =>
	new Response((await creatorPasswordsOn()) ? creatorLogin('') : creatorLinkPage(), { status: 401, headers: PAGE_HEADERS });

export async function GET({ cookies, params, url }) {
	const path = (params.path || '').replace(/\/+$/, '');
	if (LINK_RE.test(path)) {
		if (await creatorLinkSignIn({ part: path, cookies })) return new Response(null, { status: 303, headers: { ...PAGE_HEADERS, location: CREATOR_HOME } });
		if (!(await creatorSession(cookies)) && !allowed(cookies)) return signedOut();
		redirect(302, CREATOR_HOME);
	}
	const here = path ? `${CREATOR_HOME}/${path}` : CREATOR_HOME;
	if (await creatorSession(cookies)) {
		/* A creator's own session: ?as= means nothing here. */
		if (!PAGES.has(path) || url.search) redirect(302, PAGES.has(path) ? here : CREATOR_HOME);
		return new Response(CREATOR, { headers: PAGE_HEADERS });
	}
	if (allowed(cookies)) {
		const as = url.searchParams.get('as');
		if (as !== null) {
			if (await hasPage(as)) cookies.set(PREVIEW_COOKIE, as, PREVIEW_COOKIE_OPTIONS);
			redirect(302, PAGES.has(path) ? here : CREATOR_HOME);
		}
		if (!PAGES.has(path)) redirect(302, CREATOR_HOME);
		/* No preview to show (no creators, or the session secret isn't set): the team's own pages instead. */
		if (!(await creatorView(cookies))) redirect(302, '/slides/internal/create');
		return new Response(CREATOR, { headers: PAGE_HEADERS });
	}
	return signedOut();
}

/* The form posts here: a creator lands on /slides, and so does the main password (as a preview). */
export const POST = (event) => signIn(event, CREATOR_HOME, creatorLogin);
