// The site moved from /carousel to /slides/internal (creators get /slides). This checks, against the built site, that
// every old page address lands on the same page at the new one (query and #hash kept), that only page loads move:
// a form left open on an old page still signs in or logs out where it posts, and that the rest stayed as it was:
// signed out gets the password form (401), pictures 404, and a creator's session never opens an internal page.
//   SMOKE_URL=http://localhost:4199 AUDIT_PASSWORD=… [CREATOR_PASSWORD=…] node tests/smoke/addresses.mjs
// CREATOR_PASSWORD is a creator's password the server under test knows (fixtures.mjs makes one for CI); without it
// the creator checks are skipped.
import { chromium } from 'playwright-core';
import { HANDLE } from './fixtures.mjs';

const base = (process.env.SMOKE_URL || 'http://localhost:4199').replace(/\/$/, '');
const password = process.env.AUDIT_PASSWORD;
const creatorPassword = process.env.CREATOR_PASSWORD;
if (!password) {
	console.error('Set AUDIT_PASSWORD to the password the server under test was started with.');
	process.exit(2);
}

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const origin = new URL(base).origin;

/* One request, redirects not followed. */
async function ask(path, { method = 'GET', cookie, form } = {}) {
	const headers = { origin };
	if (cookie) headers.cookie = cookie;
	let body;
	if (form) {
		body = new URLSearchParams(form).toString();
		headers['content-type'] = 'application/x-www-form-urlencoded';
	}
	const r = await fetch(base + path, { method, headers, body, redirect: 'manual' });
	return { status: r.status, location: r.headers.get('location'), cookies: r.headers.getSetCookie(), text: await r.text() };
}
const cookieOf = (res, name) => res.cookies.map((c) => c.split(';')[0]).find((c) => c.startsWith(`${name}=`) && c.length > name.length + 1);

/* Old page address → new one. The server never sees a #hash; the browser checks below carry those. */
const MOVES = [
	['/carousel', '/slides/internal'],
	['/carousel/create', '/slides/internal/create'],
	['/carousel/sprint-1', '/slides/internal/sprint-1'],
	['/carousel/sprint-2', '/slides/internal/sprint-2'],
	['/carousel/remix', '/slides/internal/remix'],
	['/carousel/updates', '/slides/internal/updates'],
	['/carousel/updates/2026-12-23', '/slides/internal/updates/2026-12-23'],
	['/carousel/changelog', '/slides/internal/changelog'],
	['/carousel/engine', '/slides/internal/engine'],
	['/carousel/fixes', '/slides/internal/fixes'],
	['/carousel/studio?signin', '/slides/internal/studio?signin'],
	['/carousel/access', '/slides/internal/access'],
	['/carousel/logout', '/slides/internal/logout'],
	[`/carousel/@${HANDLE}`, `/slides/internal/@${HANDLE}`],
	[`/carousel/@${HANDLE}/posts`, `/slides/internal/@${HANDLE}/posts`],
	[`/carousel/@${HANDLE}/sandbox?acct=${HANDLE}`, `/slides/internal/@${HANDLE}/sandbox?acct=${HANDLE}`],
	['/carousel/create?open=fx0001-aaaa&view=grid', '/slides/internal/create?open=fx0001-aaaa&view=grid'],
	['/carousel/@ranastudies_/library?q=a%20b', '/slides/internal/@ranastudies_/library?q=a%20b']
];

/* Signing in on the new address, through the password form, as the site does. */
const signedIn = await ask('/slides/internal/create', { method: 'POST', form: { password } });
const main = cookieOf(signedIn, 'audit');
if (signedIn.status !== 303 || signedIn.location !== '/slides/internal/create' || !main) {
	console.error(`Address check failed: signing in at /slides/internal/create answered ${signedIn.status} → ${signedIn.location}`);
	process.exit(1);
}

for (const [from, to] of MOVES) {
	for (const [who, cookie] of [['signed out', undefined], ['signed in', main]]) {
		const r = await ask(from, { cookie });
		if (r.status !== 307) fail('moves', `${from} (${who}) answered ${r.status}, not a temporary 307`);
		else if (r.location !== to) fail('moves', `${from} (${who}) goes to ${r.location}, not ${to}`);
	}
}

/* The new addresses: the page signed in, the password form signed out, and pictures and data still refused. */
for (const path of ['/slides/internal', '/slides/internal/create', `/slides/internal/@${HANDLE}/posts`, '/slides/internal/sprint-2', '/slides/internal/studio']) {
	const inn = await ask(path, { cookie: main });
	if (inn.status !== 200 || !inn.text.includes('id="view"')) fail('new', `${path} signed in answered ${inn.status}`);
	const out = await ask(path);
	if (out.status !== 401 || !out.text.includes('name="password"')) fail('new', `${path} signed out answered ${out.status}`);
}
for (const path of [`/audit/files/${HANDLE}/posts.json`, `/audit/files/${HANDLE}/FixtureAAA1_01.jpg`, '/audit/creators', '/slides/internal/access']) {
	const out = await ask(path);
	if (out.status !== 404) fail('signed-out', `${path} answered ${out.status}, not 404`);
}

/* Only page loads move: a form left open on an old page still does its job where it posts, then lands on the new page. */
const oldIn = await ask('/carousel/@fixture.creator/posts', { method: 'POST', form: { password } });
if (oldIn.status !== 303 || oldIn.location !== `/slides/internal/@${HANDLE}/posts` || !cookieOf(oldIn, 'audit')) fail('old-forms', `signing in at an old address answered ${oldIn.status} → ${oldIn.location}`);
const oldWrong = await ask('/carousel/create', { method: 'POST', form: { password: 'not-the-password' } });
if (oldWrong.status !== 401) fail('old-forms', `a wrong password at an old address answered ${oldWrong.status}`);
const oldAudit = await ask('/audit', { method: 'POST', form: { password } });
if (oldAudit.status !== 303 || oldAudit.location !== '/slides/internal' || !cookieOf(oldAudit, 'audit')) fail('old-forms', `signing in at /audit answered ${oldAudit.status} → ${oldAudit.location}`);
for (const path of ['/carousel/logout', '/slides/internal/logout']) {
	const out = await ask(path, { method: 'POST', cookie: main });
	const cleared = out.cookies.some((c) => /^audit=;/.test(c) || (/^audit=/.test(c) && /Max-Age=0|Expires=Thu, 01 Jan 1970/i.test(c)));
	if (out.status !== 303 || out.location !== '/slides/internal/create' || !cleared) fail('old-forms', `Log out at ${path} answered ${out.status} → ${out.location}${cleared ? '' : ', cookie kept'}`);
}

/* /slides is the creators' sign-in. The main password typed there signs in and shows a preview of a creator's page;
   when no preview can show (creator pages off: no session secret), it goes on to the internal site, never /carousel. */
const atSlides = await ask('/slides', { method: 'POST', form: { password } });
if (atSlides.status !== 303 || atSlides.location !== '/slides' || !cookieOf(atSlides, 'audit')) fail('slides', `the main password at /slides answered ${atSlides.status} → ${atSlides.location}`);
const form = await ask('/slides');
if (form.status !== 401 || !form.text.includes('name="password"')) fail('slides', `/slides signed out answered ${form.status}`);
const team = await ask('/slides', { cookie: main });
const previews = creatorPassword ? team.status === 200 : team.status === 302 && team.location === '/slides/internal/create';
if (!previews) fail('slides', `/slides signed in answered ${team.status} → ${team.location}`);

/* A creator: their password on any internal address lands on /slides, and their session opens nothing internal. */
if (creatorPassword) {
	for (const at of ['/slides/internal/create', '/carousel/create', `/slides/internal/@${HANDLE}/posts`]) {
		const r = await ask(at, { method: 'POST', form: { password: creatorPassword } });
		if (r.status !== 303 || r.location !== '/slides') fail('creator', `a creator's password at ${at} answered ${r.status} → ${r.location}`);
		if (cookieOf(r, 'audit')) fail('creator', `a creator's password at ${at} set the main cookie`);
	}
	const signin = await ask('/slides/internal/create', { method: 'POST', form: { password: creatorPassword } });
	const session = signin.cookies.map((c) => c.split(';')[0]).filter((c) => !c.endsWith('=')).join('; ');
	if (!session) fail('creator', 'no session cookie came back');
	else {
		const own = await ask('/slides', { cookie: session });
		if (own.status !== 200) fail('creator', `their own page /slides answered ${own.status}`);
		for (const path of ['/slides/internal', '/slides/internal/create', `/slides/internal/@${HANDLE}/posts`, '/slides/internal/sprint-2', '/slides/internal/studio', '/slides/internal/access', '/slides/internal/whats-new']) {
			const r = await ask(path, { cookie: session });
			if (r.status === 200 || r.text.includes('id="view"')) fail('creator', `${path} answered ${r.status} to a creator's session`);
		}
		for (const path of ['/audit/progress', `/audit/files/${HANDLE}/posts.json`, '/audit/queue']) {
			const r = await ask(path, { cookie: session });
			if (r.status === 200) fail('creator', `${path} answered 200 to a creator's session`);
		}
	}
} else console.log('No CREATOR_PASSWORD: the creator checks are skipped.');

/* In a browser: the #hash rides along, and the old /audit#anchors land on their page under the new address. */
const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || 'chrome', headless: true });
const page = await browser.newPage();
await page.context().addCookies([{ name: 'audit', value: main.slice('audit='.length), url: base }]);
const BROWSER = [
	['/carousel/changelog#v0.0.2', '/slides/internal/changelog#v0.0.2'],
	[`/carousel/@${HANDLE}/posts?x=1#top`, `/slides/internal/@${HANDLE}/posts?x=1#top`],
	['/audit#jobs', '/slides/internal/create'],
	[`/audit#${HANDLE}/posts`, `/slides/internal/@${HANDLE}/posts`],
	['/audit', '/slides/internal/create']
];
for (const [from, to] of BROWSER) {
	await page.goto(base + from);
	await page.waitForURL((u) => !u.pathname.startsWith('/audit') && !u.pathname.startsWith('/carousel'), { timeout: 10000 }).catch(() => {});
	await page.waitForSelector('#view', { timeout: 20000 }).catch(() => {});
	const u = new URL(page.url());
	if (u.pathname + u.search + u.hash !== to) fail('browser', `${from} ended at ${u.pathname + u.search + u.hash}, not ${to}`);
}
await browser.close();

if (failures.length) {
	console.error(`Address check failed:\n${failures.map((f) => `  ${f}`).join('\n')}`);
	process.exit(1);
}
console.log(`Address check passed: ${MOVES.length} old addresses, the old forms, signed out, ${creatorPassword ? 'a creator, ' : ''}and ${BROWSER.length} in a browser.`);
