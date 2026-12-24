import { redirect } from '@sveltejs/kit';
import { allowed } from '$lib/server/audit.js';
import { CREATOR, HTML, login } from '$lib/server/audit-pages.js';
import { creatorSession, creatorsOn } from '$lib/server/creator-pages.js';
import { CREATOR_HOME, signIn } from '$lib/server/sign-in.js';

/*
 * The creators' address: /slides is a creator's own page (creator-pages.js), their carousels, and /slides/whats-new
 * what changed. Signed out it asks for a password. A creator's password opens their page; the main password goes on
 * to the team's pages, which a creator's session never reaches. Their data stays at /audit/mine/*.
 */
export const prerender = false;

const PAGES = new Set(['', 'whats-new']);
const TEAM_HOME = '/carousel/create';

export async function GET({ cookies, params }) {
	const path = (params.path || '').replace(/\/+$/, '');
	if (!creatorsOn()) {
		if (allowed(cookies)) redirect(302, TEAM_HOME);
		return new Response('Not found', { status: 404 });
	}
	if (await creatorSession(cookies)) {
		if (!PAGES.has(path)) redirect(302, CREATOR_HOME);
		return new Response(CREATOR, { headers: { ...HTML, 'x-frame-options': 'DENY' } });
	}
	if (allowed(cookies)) redirect(302, TEAM_HOME);
	return new Response(login(''), { status: 401, headers: { ...HTML, 'x-frame-options': 'DENY' } });
}

/* The form posts here: a creator lands on /slides, the main password on the team's pages. */
export const POST = (event) => (creatorsOn() ? signIn(event, TEAM_HOME) : new Response('Not found', { status: 404 }));
