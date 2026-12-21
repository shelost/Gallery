import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { COOKIE, COOKIE_OPTIONS, allowed, tokenFor } from '$lib/server/audit.js';
import { APP, HTML, STUDIO, login } from '$lib/server/audit-pages.js';
import { studioConfig } from '$lib/server/studio.js';

/*
 * /carousel/studio: type a prompt, get a carousel. Signed in (the audit password), it is one page of the /carousel
 * app, with the sidebar. Without the password it is the Studio alone (STUDIO: no sidebar, none of the audit's
 * scripts or data), but only while CAROUSEL_PUBLIC is on; until then a visitor gets the password form, as on every
 * other /carousel page. ?signin shows the password form either way.
 */
export const prerender = false;

export function GET({ cookies, url }) {
	if (allowed(cookies)) return new Response(APP, { headers: HTML });
	if (studioConfig().open && !url.searchParams.has('signin')) return new Response(STUDIO, { headers: { ...HTML, 'x-frame-options': 'DENY' } });
	return new Response(login(env.AUDIT_PASSWORD ? '' : 'This page isn’t set up yet.'), { status: 401, headers: HTML });
}

export async function POST({ request, cookies }) {
	const token = tokenFor((await request.formData()).get('password'));
	if (!token) return new Response(login('That password isn’t right.'), { status: 401, headers: HTML });
	cookies.set(COOKIE, token, COOKIE_OPTIONS);
	redirect(303, '/carousel/studio');
}
