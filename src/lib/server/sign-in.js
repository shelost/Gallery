import { redirect } from '@sveltejs/kit';
import { COOKIE, COOKIE_OPTIONS, tokenFor } from './audit.js';
import { HTML, login } from './audit-pages.js';
import { creatorSignIn, endCreatorSession, noteWrong, passwordGate, rightTry } from './creator-pages.js';

/*
 * The password form's answer, wherever it was shown. The main password signs in as today and lands on `landing`.
 * With creator pages on (creator-pages.js), a creator's own password opens their page instead, and every wrong password,
 * the main one's too, is counted and slowed down (passwordGate). With them off, nothing is counted, as before.
 * Signing in as one ends the other's session in this browser. A creator always lands on their own page (/slides),
 * whichever address they signed in on; the main password always lands on the team's pages.
 */
export const CREATOR_HOME = '/slides';
/* Every wrong password answers after the same time, so how long it takes says nothing about whose it named. */
const WRONG_MS = 2500;
const CLEAR = { httpOnly: true, secure: true, sameSite: 'lax' };
const held = (wait) => new Response(login('Too many tries. Wait a few minutes, then try again.'), { status: 429, headers: { ...HTML, 'retry-after': String(Math.ceil(wait / 1000)) } });

export async function signIn({ request, cookies, getClientAddress }, landing) {
	const started = Date.now();
	const password = (await request.formData()).get('password');
	const gate = await passwordGate(getClientAddress());
	if (gate.wait > 0) return held(gate.wait);
	const token = tokenFor(password);
	if (token) {
		cookies.set(COOKIE, token, COOKIE_OPTIONS);
		await Promise.all([endCreatorSession(cookies), rightTry(gate)]);
		redirect(303, landing);
	}
	const creator = await creatorSignIn({ password, cookies, addr: gate.addr });
	if (creator?.handle) {
		await rightTry(gate);
		cookies.delete(COOKIE, { ...CLEAR, path: '/' });
		cookies.delete(COOKIE, { ...CLEAR, path: '/audit' });
		redirect(303, CREATOR_HOME);
	}
	if (creator?.wait) return held(creator.wait);
	await noteWrong(gate.addr, password);
	await new Promise((r) => setTimeout(r, Math.max(0, started + WRONG_MS - Date.now())));
	return new Response(login('That password isn’t right.'), { status: 401, headers: HTML });
}
