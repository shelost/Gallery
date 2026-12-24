// Create's feed of carousels being made, end to end against a running server, with the job queue mocked in the
// browser: no carousel is ever asked for, cancelled or retried on the server, and nothing is paid for. Every
// /audit/queue call is answered here (a POST never reaches the server); the server is only read, for the page,
// the finished carousels and one finished carousel of the first creator, which the mock request "writes" slide by
// slide (its live drafts are that carousel cut short) and then "finishes" as (the list gains a copy of it).
// It checks, and screenshots each step to the out folder:
//   - a running, a queued and a failed request each take a row at the top of the list, the running one's slides
//     landing in their places as its drafts come;
//   - a reload mid-run draws the same rows again, with the slides written so far, from the server alone;
//   - a request that finished keeps its row until its carousel is in the list, then that row becomes the carousel
//     in place: its slides never go grey, and it ends first in the list;
//   - "Try again" on the failed one queues a new request in its place (answered by the mock);
//   - the filters hide the rows of other creators, and a chip in the bar says so and offers to show them;
//   - a chip scrolls to its row and lights it;
//   - the same at a phone's width (390) and a tablet's (768, two columns).
//   SMOKE_URL=http://localhost:5341 node tests/smoke/jobs-feed.mjs [out]
// Against a dev server with no AUDIT_PASSWORD the page opens signed in; set AUDIT_PASSWORD to sign in otherwise.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = (process.env.SMOKE_URL || 'http://localhost:5341').replace(/\/$/, '');
const out = process.argv[2] || '.smoke/jobs-feed';
const password = process.env.AUDIT_PASSWORD;
await mkdir(out, { recursive: true });

const failures = [];
const notes = [];
const check = (ok, what) => (ok ? notes.push(`ok  ${what}`) : failures.push(what));
const ISO = (ms = Date.now()) => new Date(ms).toISOString();

/* The mock queue, as the server would answer it. `fixture` is the real finished carousel the mock writes. */
const mock = { items: [], listed: false, fixture: null, posts: 0, polls: 0 };
const H = 'jayhoovy';
const JOB = 'mock-feed-j1';
const live = (k) => ({ id: 'mock-run', handle: H, prompt: 'Mock: the three habits that got me my first job', status: 'running', engine: 'cloud', at: ISO(Date.now() - 95e3), startedAt: ISO(Date.now() - 90e3), liveAt: ISO(Date.now() - 50e3), jobId: JOB, plan: { slides: mock.fixture.n, claim: 'Three small habits beat one big plan.' }, ...(k ? { live: `l${k}`, slides: k } : {}) });

const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
let liveSlides = 0;
await context.route('**/audit/queue*', async (route) => {
	const req = route.request();
	if (req.method() !== 'GET') {
		// Try again: a new request, queued, answered here. Nothing is sent on.
		mock.posts++;
		const body = JSON.parse(req.postData() || '{}');
		const item = { id: `mock-again-${mock.posts}`, handle: body.handle, prompt: body.prompt, status: 'queued', engine: 'cloud', at: ISO() };
		mock.items.unshift(item);
		return route.fulfill({ json: item });
	}
	mock.polls++;
	const real = await route.fetch().then((r) => r.json()).catch(() => ({}));
	return route.fulfill({ json: { ...real, items: mock.items, cloudDown: false } });
});
/* The mock job's files are the fixture's; its live draft is the fixture cut to the slides written so far. */
await context.route(`**/audit/files/${H}/gens/${JOB}/**`, async (route) => {
	const url = route.request().url();
	if (/\/live\.json/.test(url)) {
		const d = structuredClone(mock.fixture.draft);
		d.slides = d.slides.slice(0, liveSlides);
		return route.fulfill({ json: d });
	}
	return route.continue({ url: url.replace(JOB, mock.fixture.id) });
});
await context.route('**/audit/files/_gens/state.json*', async (route) => {
	const real = await route.fetch().then((r) => r.json());
	if (mock.listed) real.jobs = [...(real.jobs || []), { ...mock.fixture.job, id: JOB, prompt: live(0).prompt, createdAt: ISO(), endedAt: ISO(), status: 'done' }];
	return route.fulfill({ json: real });
});

const page = await context.newPage();
page.on('pageerror', (e) => failures.push(`page error: ${e.message}`));
if (password) {
	await page.goto(`${base}/carousel/create`);
	await page.fill('input[type=password]', password);
	await Promise.all([page.waitForNavigation(), page.click('button')]);
}
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
const settle = (ms = 900) => page.waitForTimeout(ms);
/* Asks the queue now, as the page's own poll would every 15 s. */
const tick = async () => {
	await page.evaluate(() => liveTick());
	await settle(1400);
};
const open = async () => {
	await page.goto(`${base}/carousel/create`);
	await page.waitForFunction(() => typeof state !== 'undefined' && state.loaded && state.gens, null, { timeout: 60e3 });
	await settle(1500);
};

// The fixture: the first creator's newest finished carousel with a draft.
await page.goto(`${base}/carousel/create`);
await page.evaluate(() => localStorage.removeItem('carousel:create-filters'));
mock.fixture = await page.evaluate(async (h) => {
	const gens = await fetch('/audit/files/_gens/state.json').then((r) => r.json());
	const at = (j) => (typeof j.createdAt === 'number' ? j.createdAt : Date.parse(j.createdAt) || 0);
	const job = gens.jobs.filter((j) => j.handle === h && j.carousel && (!j.status || j.status === 'done')).sort((a, b) => at(b) - at(a))[0];
	const draft = await fetch(`/audit/files/${h}/gens/${job.id}/carousel.json`).then((r) => r.json());
	return { id: job.id, job, draft, n: draft.slides.length };
}, H);
notes.push(`fixture: ${H}/${mock.fixture.id}, ${mock.fixture.n} slides`);

// 1. A running request (2 slides written), a queued one and a failed one.
liveSlides = 2;
mock.items = [live(2), { id: 'mock-queued', handle: H, prompt: 'Mock: what I would tell my first-year self', status: 'queued', engine: 'cloud', at: ISO(Date.now() - 20e3) }, { id: 'mock-failed', handle: H, prompt: 'Mock: a run that did not finish', status: 'failed', engine: 'cloud', at: ISO(Date.now() - 300e3), endedAt: ISO(Date.now() - 200e3), error: 'mock failure' }];
await open();
await page.waitForFunction(() => document.querySelectorAll('[data-q="mock-run"] .rail figure .asm img').length >= 2, null, { timeout: 30e3 }).catch(() => {});
const rows = await page.$$eval('#mj-pending > [data-q]', (rs) => rs.map((r) => r.dataset.q));
check(JSON.stringify(rows) === JSON.stringify(['mock-queued', 'mock-run', 'mock-failed']), `rows at the top of the list, newest first: ${rows}`);
const firstListed = await page.evaluate(() => { const p = document.querySelector('#mj-pending'), r = document.querySelector('.mj-row[data-job]'); return !!(p && r && p.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING); });
check(firstListed, 'the rows sit above the finished carousels');
check(!(await page.$('#run-pop')), 'no floating panel over the filters');
const drawn = () => page.$$eval('[data-q="mock-run"] .rail figure', (fs) => ({ all: fs.length, drawn: fs.filter((f) => f.querySelector('.asm img')).length }));
let d = await drawn();
check(d.all === mock.fixture.n && d.drawn >= 2, `running row: ${d.drawn} of ${d.all} slots drawn, the rest placeholders`);
await shot('1-desktop-running');

// 2. Two more slides come in.
liveSlides = 4;
mock.items[0] = live(4);
await tick();
await page.waitForFunction(() => document.querySelectorAll('[data-q="mock-run"] .rail figure .asm img').length >= 4, null, { timeout: 30e3 }).catch(() => {});
d = await drawn();
check(d.drawn >= 4 && d.all === mock.fixture.n, `slides land in their slots as they're written: ${d.drawn} of ${d.all}`);
await shot('2-desktop-more-slides');

// 3. A reload mid-run: the same rows, the slides written so far.
await open();
await page.waitForFunction(() => document.querySelectorAll('[data-q="mock-run"] .rail figure .asm img').length >= 4, null, { timeout: 30e3 }).catch(() => {});
const rowsAfter = await page.$$eval('#mj-pending > [data-q]', (rs) => rs.map((r) => r.dataset.q));
d = await drawn();
check(JSON.stringify(rowsAfter) === JSON.stringify(rows) && d.drawn >= 4, `after a reload: the same rows (${rowsAfter}), ${d.drawn} slides back`);
await shot('3-desktop-after-reload');

// 4. It finishes, but the list doesn't have it yet: the row stays.
liveSlides = mock.fixture.n;
mock.items[0] = { ...live(mock.fixture.n), status: 'done', endedAt: ISO() };
await tick();
check(!!(await page.$('#mj-pending [data-q="mock-run"].done')), 'finished, not listed yet: its row stays, "Finishing"');
await shot('4-desktop-finishing');

// 5. The list has it: the row becomes the carousel in place.
mock.listed = true;
const before = await page.$eval('[data-q="mock-run"]', (r) => r.getBoundingClientRect().top);
await page.evaluate(() => liveTick());
await page.waitForSelector(`.mj-row[data-job="${JOB}"]`, { timeout: 15e3 }).catch(() => {});
const right = await page.evaluate((job) => {
	const row = document.querySelector(`.mj-row[data-job="${job}"]`);
	const figs = row ? [...row.querySelectorAll('.rail figure')] : [];
	return { row: !!row, figs: figs.length, pictured: figs.filter((f) => f.querySelector(':scope > img')?.getAttribute('src')).length, grey: figs.filter((f) => f.classList.contains('ph')).length, top: row?.getBoundingClientRect().top, first: document.querySelector('.mj-row[data-job]') === row, pending: !!document.querySelector('[data-q="mock-run"]') };
}, JOB);
check(right.row && !right.pending, 'the row became the finished carousel (no request row left)');
check(right.first, 'it is first in the list');
check(right.pictured === right.figs && right.grey === 0, `its slides came with it, none grey: ${right.pictured} of ${right.figs} pictured right after the hand-off`);
notes.push(`row top before the hand-off ${Math.round(before)}px, at the first frame after ${Math.round(right.top)}px (FLIP starts it where it was)`);
await settle(1200);
await shot('5-desktop-finished-in-place');

// 6. Try again on the failed one: a new request takes its place (the mock answers; nothing reaches the server).
await page.click('[data-q="mock-failed"] [data-qa="again"]');
await settle(1200);
const afterAgain = await page.$$eval('#mj-pending > [data-q]', (rs) => rs.map((r) => r.dataset.q));
check(mock.posts === 1 && afterAgain.includes('mock-again-1') && !afterAgain.includes('mock-failed'), `Try again: a new request in its place (${afterAgain})`);
await shot('6-desktop-try-again');

// 7. Filters: another creator picked hides these rows; the chip says so and shows them again.
await page.evaluate(() => { cf.who = 'nobody.here'; cfSave(); jobsRedraw(); });
await settle(800);
check((await page.$$('#mj-pending > [data-q]')).length === 0, 'another creator picked: the rows are hidden');
await page.click('#runs .run[data-run="mock-queued"]');
await settle(500);
const toastText = await page.$eval('#toast', (t) => t.textContent).catch(() => '');
check(/filters hide/.test(toastText), `the chip says the filters hide it: "${toastText}"`);
await shot('7-desktop-filtered');
await page.click('#toast button');
await settle(1200);
check((await page.$$('#mj-pending > [data-q]')).length > 0, 'Show it: filters cleared, the rows are back');

// 8. A chip scrolls to its row and lights it.
await page.evaluate(() => scrollTo(0, 2000));
await settle(300);
await page.click('#runs .run[data-run="mock-queued"]');
await settle(700);
const lit = await page.$eval('[data-q="mock-queued"]', (r) => ({ lit: r.classList.contains('lit'), top: r.getBoundingClientRect().top, h: innerHeight }));
check(lit.lit && lit.top > 0 && lit.top < lit.h, `chip → its row, in view and lit (top ${Math.round(lit.top)}px)`);
await shot('8-desktop-chip-scrolls');

// 9. A phone and a tablet.
for (const [w, h, name] of [[390, 844, 'phone-390'], [768, 1024, 'tablet-768']]) {
	await page.setViewportSize({ width: w, height: h });
	await open();
	const n = await page.$$eval('#mj-pending > [data-q]', (rs) => rs.length);
	const box = await page.$eval('#mj-pending', (b) => getComputedStyle(b).display);
	// The failed one was put away when it was tried again; the rest are still being made.
	check(n === mock.items.filter((q) => q.status !== 'done' && q.id !== 'mock-failed').length, `${name}: ${n} rows at the top (${box})`);
	await shot(`9-${name}`);
}

check(mock.posts === 1, `the server was asked for no carousel (the one POST was answered by the mock)`);
await browser.close();
await writeFile(`${out}/result.json`, JSON.stringify({ failures, notes, polls: mock.polls, posts: mock.posts }, null, 1));
for (const n of notes) console.log(n);
for (const f of failures) console.log(`FAIL ${f}`);
process.exit(failures.length ? 1 : 0);
