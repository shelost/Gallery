// The smoke test CI runs on every PR: the built site, its data the synthetic fixtures (fixtures.mjs), loaded in a
// headless Chrome. Signs in with the password the server was started with, then opens the Posts tab and the
// Remix page and fails if the page throws, if any picture from /audit/files fails to load, or if what each page
// is for isn't there. Screenshots of both go to the out folder, for the run's artifacts.
//   SMOKE_URL=http://localhost:4199 AUDIT_PASSWORD=… node tests/smoke/smoke.mjs [out]
// The password is whatever the server under test was started with; CI makes up a new one each run.
import { mkdir } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { chromium } from 'playwright-core';
import { GEN, HANDLE, POSTS, REEL } from './fixtures.mjs';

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

/* The last slide of a card's carousel stands whole in its rail, and its dot is lit. */
const railEndInView = (card) => page.$eval(card, (c) => {
	const r = c.querySelector('.rx-car').getBoundingClientRect(), f = [...c.querySelectorAll('.rx-car figure')].pop().getBoundingClientRect();
	return f.left >= r.left - 2 && f.right <= r.right + 2 && !!c.querySelector('.rx-dots i:last-child.on');
});

/* The fixture reel's video, as stored: the list of stored reels names it, and its file is any bytes (no frame is
   drawn here; the page only has to offer it as a video, not Instagram's embed). */
const REEL_VIDS = `**/audit/reel/${HANDLE}`;
/* A record for the fixture run that didn't pass its voice check, so Checks has a line to fold. */
const QUALITY = `**/audit/files/${HANDLE}/gens/${GEN}/quality.json*`;
const ok = { passed: true, problems: [] };
const failedVoice = { passed: false, checks: { voice: { passed: false, problems: ['A made-up first problem', 'A made-up second problem'] }, coherence: ok, layout: ok, look: ok, photos: ok } };
/* A PNG's width and height, from its IHDR. */
const pngSize = (b) => ({ png: b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47, w: new DataView(b.buffer, b.byteOffset).getUint32(16), h: new DataView(b.buffer, b.byteOffset).getUint32(20) });
await step('remix', async () => {
	await page.route(REEL_VIDS, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify([REEL]) }));
	await page.route(QUALITY, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(failedVoice) }));
	await page.goto(`${base}/carousel/remix`);
	await page.waitForSelector(`#view .rx[data-job="${GEN}"]`, { timeout: 20000 });
	// The carousel drawn by the renderer: every slide becomes a drawn picture.
	await page.waitForFunction(() => {
		const figs = [...document.querySelectorAll('#view .rx .rx-car figure')];
		return figs.length > 0 && figs.every((f) => f.querySelector('img')?.src.startsWith('blob:') && f.querySelector('img').naturalWidth > 0);
	}, null, { timeout: 30000 });
	for (const s of ['.rx-said .rx-tx', '.rx-script .rx-sc', '.rx-h .rx-fail', '.rx-h .rx-zip', '.rx-h .rx-dl', '.rx-vid video']) if (!(await page.$(`#view .rx ${s}`))) fail('remix', `missing ${s}`);
	// The carousel leads its card, across the whole of it, four or five slides to a screen (Heewon, Dec 21: not
	// larger); the reel and the rest come after, and the whole card fits one screen.
	const card = `#view .rx[data-job="${GEN}"]`;
	const lay = await page.$eval(card, (c) => {
		const car = c.querySelector('.rx-carw'), box = (el) => el.getBoundingClientRect();
		return { first: c.firstElementChild === car, carW: box(car).width, cardW: c.clientWidth - parseFloat(getComputedStyle(c).paddingLeft) - parseFloat(getComputedStyle(c).paddingRight), slideH: c.querySelector('.rx-car figure').offsetHeight, across: c.querySelector('.rx-car').clientWidth / (c.querySelector('.rx-car figure').offsetWidth + 4), cardH: box(c).height, screenH: innerHeight, belowReel: box(car).bottom <= box(c.querySelector('.rx-reel')).top };
	});
	if (!lay.first || !lay.belowReel) fail('remix', 'the carousel is not first in its card');
	if (lay.carW < lay.cardW - 1) fail('remix', `the carousel is ${Math.round(lay.carW)}px across a ${Math.round(lay.cardW)}px card`);
	// Each remix is one card (Heewon, Dec 21): filled, rounded, with a soft shadow and no border, the carousel,
	// its line and its tiles all inside it, and room above it instead of a hairline.
	const shell = await page.$eval(card, (c) => {
		const cs = getComputedStyle(c);
		return {
			fill: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', radius: parseFloat(cs.borderTopLeftRadius), shadow: cs.boxShadow !== 'none',
			border: parseFloat(cs.borderTopWidth) > 0, space: parseFloat(cs.marginTop),
			inside: ['.rx-carw', '.rx-h', '.rx-bento'].every((p) => c.querySelector(`:scope > ${p}`)),
		};
	});
	if (!shell.fill || shell.radius < 14 || !shell.shadow || shell.border) fail('remix', `the remix isn't a card: ${JSON.stringify(shell)}`);
	if (!shell.inside) fail('remix', 'the carousel, its line or its tiles sit outside the card');
	if (shell.space < 12) fail('remix', `only ${shell.space}px above the card`);
	if (lay.slideH < 260 || lay.slideH > 340) fail('remix', `slides ${lay.slideH}px tall`);
	if (lay.across < 4) fail('remix', `only ${lay.across.toFixed(1)} slides across`);
	if (lay.cardH > lay.screenH) fail('remix', `a card ${Math.round(lay.cardH)}px tall on a ${lay.screenH}px screen`);
	// Under it two things side by side and nothing more (Heewon, Dec 21: "simplify"): the reel as a plain video
	// (our own copy, not Instagram's embed) and what was said in it, one small label over the words, three lines of
	// them ("way too much text"); on the title line only the title, whether it passed, Download and Details, with
	// no check dots or slide count; Details closed.
	const tiles = await page.$eval(card, (c) => {
		const box = (el) => el.getBoundingClientRect(), cs = (el) => getComputedStyle(el), clear = (el) => cs(el).backgroundColor === 'rgba(0, 0, 0, 0)';
		const ts = [...c.querySelectorAll('.rx-bento > *')].filter((t) => t.offsetParent);
		const reel = box(c.querySelector('.rx-reel')), said = box(c.querySelector('.rx-said'));
		const shown = (sel) => [...c.querySelectorAll(sel)].filter((x) => x.offsetParent).length;
		const tx = c.querySelector('.rx-said .rx-tx');
		return {
			cols: ts.map((t) => t.className).join(','),
			beside: said.left >= reel.right && Math.abs(said.top - reel.top) <= 2,
			labels: [...c.querySelectorAll('.rx-k')].filter((k) => k.offsetParent).map((k) => k.textContent).join(','),
			embed: !!c.querySelector('.rx-vid iframe'),
			line: [...c.querySelector('.rx-h').children].filter((x) => x.offsetParent).map((x) => x.className).join(','),
			oldLine: shown('.rx-h .rx-q, .rx-h .rx-q i') + /\d+ slides?\b/.test(c.querySelector('.rx-h').textContent),
			saidLines: tx.clientHeight / parseFloat(cs(tx).lineHeight), saidMore: tx.scrollHeight > tx.clientHeight + 2,
			detailsOpen: cs(c.querySelector('.rx-det')).visibility !== 'hidden' || box(c.querySelector('.rx-det')).height > 1,
			carBoxed: !clear(c.querySelector('.rx-carw')),
		};
	});
	if (tiles.cols !== 'rx-reel,rx-said') fail('remix', `under the title: ${tiles.cols}`);
	if (!tiles.beside) fail('remix', "the reel and what was said aren't side by side");
	if (tiles.labels !== 'From the reel') fail('remix', `labels shown: ${tiles.labels}`);
	if (tiles.embed) fail('remix', "Instagram's embed shows for a reel whose video is stored");
	if (tiles.line !== 'rx-t,rx-st,rx-zip,rx-ln rx-dl') fail('remix', `the title line holds ${tiles.line}`);
	if (tiles.oldLine) fail('remix', 'check dots or a slide count on the title line');
	if (tiles.saidLines > 3.05 || !tiles.saidMore) fail('remix', `what was said shows ${tiles.saidLines.toFixed(1)} lines${tiles.saidMore ? '' : ', all of it'}`);
	if (tiles.detailsOpen) fail('remix', 'Details shows without being asked for');
	if (tiles.carBoxed) fail('remix', 'the carousel is boxed');
	// A click on what was said opens it in place, and a second closes it to three lines again.
	await page.click(`${card} .rx-said .rx-tx`);
	await page.waitForTimeout(400);
	const opened = await page.$eval(`${card} .rx-said .rx-tx`, (t) => t.clientHeight >= t.scrollHeight - 2 && t.getAttribute('aria-expanded') === 'true');
	await page.click(`${card} .rx-said .rx-tx`);
	await page.waitForTimeout(400);
	const closed = await page.$eval(`${card} .rx-said .rx-tx`, (t) => t.clientHeight / parseFloat(getComputedStyle(t).lineHeight) <= 3.05);
	if (!opened || !closed) fail('remix', `what was said doesn't ${opened ? 'close' : 'open'} on a click`);
	// Details opens to a stack of folds, every one shut: the checks, the carousel's words, the caption. Checks has a
	// line per failed check saying what it found; the line opens to the findings themselves.
	const seen = (sel) => page.$eval(card, (c, sel) => { const el = c.querySelector(sel); if (!el) return false; const b = el.getBoundingClientRect(); return getComputedStyle(el).visibility === 'visible' && b.height > 0 && !!el.offsetParent && b.bottom <= el.closest('.rx-dd-i, .rx-det-i, .rx')?.getBoundingClientRect().bottom + 1; }, sel);
	await page.click(`${card} .rx-dl`);
	await page.waitForTimeout(400);
	const folds = await page.$eval(card, (c) => [...c.querySelectorAll('.rx-stack > .rx-dd')].filter((d) => !d.hidden).map((d) => `${d.dataset.dd}:${d.classList.contains('open') ? 'open' : 'shut'}`).join(','));
	if (folds !== 'checks:shut,words:shut,caption:shut') fail('remix', `Details opened to ${folds}`);
	if (await seen('.rx-script .rx-sc li')) fail('remix', "the carousel's words show before their fold is opened");
	await page.click(`${card} [data-dd="checks"] > .rx-dd-b`);
	await page.waitForTimeout(400);
	const line = await page.$eval(`${card} [data-dd="check-voice"] .rx-dd-l`, (l) => l.textContent).catch(() => '');
	if (!/^Voice: 2 lines not in .+'s words$/.test(line)) fail('remix', `the voice check reads "${line}"`);
	if (await seen('[data-dd="check-voice"] .rx-qp li')) fail('remix', "a check's findings show before its line is opened");
	await page.click(`${card} [data-dd="check-voice"] > .rx-dd-b`);
	await page.waitForTimeout(400);
	if (!(await seen('[data-dd="check-voice"] .rx-qp li'))) fail('remix', "a check's line doesn't open to its findings");
	await page.click(`${card} [data-dd="words"] > .rx-dd-b`);
	await page.waitForTimeout(400);
	if (!(await seen('.rx-script .rx-sc li'))) fail('remix', "the carousel's words don't open");
	await page.click(`${card} .rx-dl`);
	await page.waitForTimeout(400);
	if (await seen('.rx-stack')) fail('remix', "Details doesn't close");
	// Download: every slide, 1080x1350 PNGs, in a zip named for the creator and the carousel's title.
	const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click(`${card} .rx-zip`)]);
	const name = dl.suggestedFilename();
	if (name !== `${HANDLE}-a-made-up-first-slide.zip`) fail('remix', `the zip is named ${name}`);
	const zip = unzipSync(new Uint8Array(await readFile(await dl.path())));
	const pngs = Object.entries(zip).map(([n, b]) => ({ n, ...pngSize(b) }));
	if (pngs.map((p) => p.n).join(',') !== 'slide-01.png,slide-02.png,slide-03.png') fail('remix', `the zip holds ${pngs.map((p) => p.n).join(', ')}`);
	const bad = pngs.filter((p) => !p.png || p.w !== 1080 || p.h !== 1350);
	if (bad.length) fail('remix', `slides that aren't 1080x1350 PNGs: ${bad.map((p) => `${p.n} ${p.w}x${p.h}`).join(', ')}`);
	if ((await page.textContent(`${card} .rx-zip`)).trim() !== 'Download') fail('remix', 'the Download button stays busy');
	await page.unroute(REEL_VIDS);
	await page.unroute(QUALITY);
	// Its arrow turns through to the last slide, which then stands whole in view.
	for (let i = 0; i < 20 && (await page.isVisible(`${card} .rx-go-r`)); i++) {
		await page.click(`${card} .rx-go-r`);
		await page.waitForTimeout(600);
	}
	if (!(await railEndInView(card))) fail('remix', "the carousel's last slide can't be reached with its arrows");
});

/* On a phone: one slide to a screen, swiped through to the last. */
await step('remix-phone', async () => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${base}/carousel/remix`);
	const card = `#view .rx[data-job="${GEN}"]`;
	await page.waitForSelector(`${card} .rx-car figure img[src^="blob:"]`, { timeout: 30000 });
	const fit = await page.$eval(card, (c) => {
		const rail = c.querySelector('.rx-car'), f = c.querySelector('.rx-car figure');
		const b = c.getBoundingClientRect();
		return { slide: f.offsetWidth, rail: rail.clientWidth, card: c.clientWidth, left: b.left, right: b.right, screen: document.documentElement.clientWidth };
	});
	// The card nearly edge to edge, and one slide across the whole of it.
	if (fit.left > 8 || fit.right < fit.screen - 8) fail('remix-phone', `the card runs ${Math.round(fit.left)}–${Math.round(fit.right)} on a ${fit.screen}px screen`);
	if (Math.abs(fit.slide - fit.rail) > 1 || Math.abs(fit.rail - fit.card) > 1) fail('remix-phone', `a slide ${fit.slide}px wide in a ${fit.rail}px carousel in a ${fit.card}px card`);
	await page.$eval(`${card} .rx-car`, (rail) => rail.scrollTo({ left: rail.scrollWidth }));
	await page.waitForTimeout(400);
	if (!(await railEndInView(card))) fail('remix-phone', "the carousel's last slide can't be swiped to");
	// The reel and what was said stay side by side, inside the card.
	const pair = await page.$eval(card, (c) => {
		const cb = c.getBoundingClientRect(), r = c.querySelector('.rx-reel').getBoundingClientRect(), s = c.querySelector('.rx-said').getBoundingClientRect();
		return s.left >= r.right && s.right <= cb.right + 1 && r.left >= cb.left;
	});
	if (!pair) fail('remix-phone', "the reel and what was said don't sit side by side in the card");
	await page.setViewportSize({ width: 1440, height: 1000 });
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

/* How often an open tab asks for the queue (Dec 21: every 2-5 s, each ask a read of the cloud's job board, spent
   the account's Durable Object reads). Five minutes on the page's clock: with nothing queued and no carousel asked
   for, it asks once and stops; with something queued, no more than every 15 s. Focusing the tab asks again. */
await step('poll-cadence', async () => {
	const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
	await ctx.addCookies(await page.context().cookies());
	const tab = await ctx.newPage();
	const asks = [];
	tab.on('request', (r) => new URL(r.url()).pathname === '/audit/queue' && r.method() === 'GET' && asks.push(r));
	await tab.clock.install();
	await tab.goto(`${base}/carousel`);
	await tab.waitForSelector('#view', { timeout: 20000 });
	await tab.waitForFunction(() => typeof state !== 'undefined' && state.queueIn, null, { timeout: 20000 });
	const busy = await tab.evaluate(() => state.queue.some((q) => q.status === 'queued' || q.status === 'running'));
	for (let i = 0; i < 20; i++) {
		await tab.clock.runFor(15e3);
		await tab.waitForTimeout(100);
	}
	const most = busy ? 1 + 20 : 1;
	if (asks.length > most) fail('poll-cadence', `${asks.length} asks for the queue in five minutes${busy ? ' with something queued' : ' with nothing queued'} (at most ${most})`);
	if (!busy) {
		const before = asks.length;
		await tab.evaluate(() => window.dispatchEvent(new Event('focus')));
		await tab.waitForTimeout(300);
		if (asks.length !== before + 1) fail('poll-cadence', `focusing an idle tab asked ${asks.length - before} times (want 1)`);
	}
	await ctx.close();
});

await browser.close();
if (failures.length) {
	console.error(`Smoke test failed:\n${failures.map((f) => `  ${f}`).join('\n')}`);
	process.exit(1);
}
console.log(`Smoke test passed: sign-in, Posts (${Object.keys(POSTS).length} tiles), Remix. Screenshots in ${out}/.`);
