// The smoke test CI runs on every PR: the built site, its data the synthetic fixtures (fixtures.mjs), loaded in a
// headless Chrome. Signs in with the password the server was started with, then opens the Posts tab and the
// Remix page and fails if the page throws, if any picture from /audit/files fails to load, or if what each page
// is for isn't there. Screenshots of both go to the out folder, for the run's artifacts.
//   SMOKE_URL=http://localhost:4199 AUDIT_PASSWORD=… node tests/smoke/smoke.mjs [out]
// The password is whatever the server under test was started with; CI makes up a new one each run.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { GEN, HANDLE, POSTS } from './fixtures.mjs';

const base = (process.env.SMOKE_URL || 'http://localhost:4199').replace(/\/$/, '');
const password = process.env.AUDIT_PASSWORD;
const out = process.argv[2] || '.smoke';
if (!password) {
	console.error('Set AUDIT_PASSWORD to the password the server under test was started with.');
	process.exit(2);
}
await mkdir(out, { recursive: true });

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
let where = 'sign-in';
page.on('pageerror', (e) => fail(where, `page error: ${e.message}${e.stack ? ` (${e.stack.split('\n').find((l) => /^\s+at /.test(l))?.trim() ?? ''})` : ''}`));
/* The Remix cards frame each reel's Instagram embed. The fixture reel doesn't exist, and its embed page, as
   Instagram serves it to CI's machines, can throw its own errors, which land here as this page's. The
   smoke test is of this site, so Instagram is never asked. */
await page.route(/^https:\/\/([\w-]+\.)*(instagram|cdninstagram|facebook)\.(com|net)\//, (r) => r.abort());
/* Pictures of the fixture creator that fail to load. (The page also asks for the real creators it names in its
   code, whose files the fixtures don't have; those 404s are expected here.) */
page.on('response', (r) => {
	const u = new URL(r.url());
	if (r.request().resourceType() === 'image' && u.pathname.startsWith(`/audit/files/${HANDLE}/`) && r.status() >= 400) fail(where, `${r.status()} for ${u.pathname}${u.search}`);
});

async function step(name, fn) {
	where = name;
	try {
		await fn();
	} catch (e) {
		fail(name, e.message.split('\n')[0]);
	}
	await page.screenshot({ path: `${out}/${name}.png`, fullPage: false }).catch(() => {});
}

/* Every picture in a part of the page has loaded with real pixels (after it has been scrolled into view). */
async function allLoaded(selector, n) {
	await page.waitForFunction(([s, n]) => document.querySelectorAll(s).length >= n, [selector, n], { timeout: 20000 });
	for (const img of await page.$$(selector)) await img.scrollIntoViewIfNeeded();
	await page.waitForFunction((s) => [...document.querySelectorAll(s)].every((i) => i.complete && i.naturalWidth > 0), selector, { timeout: 20000 });
}

await step('sign-in', async () => {
	await page.goto(`${base}/carousel`);
	await page.fill('input[name=password]', password);
	await Promise.all([page.waitForURL(/\/carousel/), page.click('button')]);
	await page.waitForSelector('#view', { timeout: 20000 });
});

await step('posts', async () => {
	await page.goto(`${base}/carousel/@${HANDLE}/posts`);
	await page.waitForSelector('#tp-h', { timeout: 20000 });
	const n = Object.keys(POSTS).length;
	await allLoaded('#tp-g .tp-t img', n);
	// Their Instagram grid, above the posts: kept as .png, asked for as .jpg.
	await allLoaded('.tp-shots img', 1);
	const count = await page.$$eval('#tp-g .tp-t[data-tp]', (ts) => ts.length);
	if (count !== n) fail('posts', `${count} tiles for ${n} posts`);
	// The tiles come as thumbnails (?w=), as on the live site.
	const thumbs = await page.$$eval('#tp-g .tp-t img', (is) => is.filter((i) => /[?&]w=\d+/.test(i.currentSrc)).length);
	if (thumbs !== n) fail('posts', `${thumbs} of ${n} tiles drawn from a thumbnail`);
	// A tile opens the post in the viewer, its first slide large.
	await page.click('#tp-g .tp-t[data-tp="0"]');
	await allLoaded('#tp.on .ig-media .ig-slide:first-child img', 1);
	await page.keyboard.press('Escape');
});

await step('remix', async () => {
	await page.goto(`${base}/carousel/remix`);
	await page.waitForSelector(`#view .rx[data-job="${GEN}"]`, { timeout: 20000 });
	// The carousel drawn by the renderer: every slide becomes a drawn picture.
	await page.waitForFunction(() => {
		const figs = [...document.querySelectorAll('#view .rx .rx-car figure')];
		return figs.length > 0 && figs.every((f) => f.querySelector('img')?.src.startsWith('blob:') && f.querySelector('img').naturalWidth > 0);
	}, null, { timeout: 30000 });
	for (const s of ['.rx-said .rx-tx', '.rx-script .rx-sc', '.rx-q .rx-pass']) if (!(await page.$(`#view .rx ${s}`))) fail('remix', `missing ${s}`);
});

/* The cloud's job board down (Dec 20: its Durable Object reads spent, /jobs and /gens 500 until midnight UTC).
   The server then sends the last copy of the list marked { cloud: { ok: false } } (tests/cloud-gens.test.mjs);
   the page keeps its cards and says new runs are paused. With no list at all it says it couldn't load, never
   that no carousel was ever made. */
const GENS = '**/audit/files/_gens/state.json';
const boardDown = (edit) => page.route(GENS, async (route) => {
	const res = await route.fetch();
	route.fulfill({ response: res, json: edit(await res.json()) });
});
await step('remix-board-down', async () => {
	await boardDown((s) => ({ ...s, cloud: { ok: false, from: 'saved', at: '2026-12-20T12:00:00Z' } }));
	await page.goto(`${base}/carousel/remix`);
	await page.waitForSelector(`#view .rx[data-job="${GEN}"]`, { timeout: 20000 });
	if (!(await page.$('#view .rx-down'))) fail('remix-board-down', 'no line saying new runs are paused');
	await page.unroute(GENS);
});
await step('remix-list-unknown', async () => {
	await boardDown(() => ({ jobs: [], cloud: { ok: false, from: null } }));
	await page.goto(`${base}/carousel/remix`);
	await page.waitForFunction(() => /Couldn.t load the carousels/.test(document.querySelector('#view')?.textContent || ''), null, { timeout: 20000 });
	if (/No carousels have been remade/.test(await page.textContent('#view'))) fail('remix-list-unknown', 'an unread list shown as empty');
	await page.unroute(GENS);
});

await browser.close();
if (failures.length) {
	console.error(`Smoke test failed:\n${failures.map((f) => `  ${f}`).join('\n')}`);
	process.exit(1);
}
console.log(`Smoke test passed: sign-in, Posts (${Object.keys(POSTS).length} tiles), Remix. Screenshots in ${out}/.`);
