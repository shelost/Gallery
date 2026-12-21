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
page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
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

await browser.close();
if (failures.length) {
	console.error(`Smoke test failed:\n${failures.map((f) => `  ${f}`).join('\n')}`);
	process.exit(1);
}
console.log(`Smoke test passed: sign-in, Posts (${Object.keys(POSTS).length} tiles), Remix. Screenshots in ${out}/.`);
