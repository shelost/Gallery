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
import { GEN, HANDLE, PENDING, POSTS, REEL } from './fixtures.mjs';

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
	await page.goto(`${base}/slides/internal`);
	await page.fill('input[name=password]', password);
	await Promise.all([page.waitForURL(/\/slides\/internal/), page.click('button')]);
	await page.waitForSelector('#view', { timeout: 20000 });
});

await step('posts', async () => {
	await page.goto(`${base}/slides/internal/@${HANDLE}/posts`);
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
	// Instagram's counter in the slide's top-right corner, over it and never taking a click; it follows the slide.
	const counter = () => page.$eval('#tp.on .ig-media', (m) => {
		const c = m.querySelector('.slide-n'), r = c?.getBoundingClientRect(), b = m.getBoundingClientRect();
		return c && { text: c.textContent, corner: r.right <= b.right && b.right - r.right < 24 && r.top - b.top < 24, clicks: getComputedStyle(c).pointerEvents !== 'none' };
	});
	const slides = POSTS.FixtureAAA1.slides.length;
	let c = await counter();
	if (c?.text !== `1/${slides}` || !c.corner || c.clicks) fail('posts', `the slide counter reads ${JSON.stringify(c)}`);
	await page.keyboard.press('ArrowRight');
	await page.waitForFunction((t) => document.querySelector('#tp.on .ig-media .slide-n')?.textContent === t, `2/${slides}`, { timeout: 5000 })
		.catch(async () => fail('posts', `after one step the counter reads ${(await counter())?.text}`));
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
const failedVoice = { passed: false, version: 17, checks: { voice: { passed: false, problems: ['A made-up first problem', 'A made-up second problem'] }, coherence: ok, layout: ok, look: ok, photos: ok } };
/* A PNG's width and height, from its IHDR. */
const pngSize = (b) => ({ png: b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47, w: new DataView(b.buffer, b.byteOffset).getUint32(16), h: new DataView(b.buffer, b.byteOffset).getUint32(20) });
/* This week's sprint (Sprint 2; called Sprint 1 until Dec 24): the old /slides/internal/remix lands on /slides/internal/sprint-2, whose summary draws before any carousel's
   record is in, and counts what's ready to send from the records once they are: the fixture's one passing remix. */
await step('sprint', async () => {
	await page.goto(`${base}/slides/internal/remix`);
	// It opens on the carousels to send (Heewon, Dec 21); the summary is the second tab.
	await page.waitForSelector('#view .sp-tab.on', { timeout: 20000 });
	const tab = (await page.textContent('#view .sp-tab.on'))?.trim();
	if (tab !== 'Carousels to send') fail('sprint', `the page opens on ${tab}`);
	if (await page.$('#view .sp-heads')) fail('sprint', 'the summary shows on the carousels tab');
	await page.waitForSelector('#view .sp-ready', { timeout: 20000 }).catch(() => fail('sprint', "the send set doesn't say whether there are five for each creator"));
	await page.click('#view .sp-tab[data-sub="sprint"]');
	await page.waitForSelector('#view .sp-heads', { timeout: 20000 });
	if (await page.$('#view .rx-g')) fail('sprint', 'the carousels show on the summary tab');
	if (!page.url().endsWith('/slides/internal/sprint-2')) fail('sprint', `the Remix page's address became ${page.url()}`);
	if ((await page.textContent('#view h1'))?.trim() !== 'Sprint 2') fail('sprint', 'the page is not titled Sprint 2');
	await page.waitForFunction(() => /^We have 1 carousel to send$/.test(document.querySelector('#view [data-sp="send"] .sp-big')?.textContent || ''), null, { timeout: 20000 })
		.catch(async () => fail('sprint', `the headline reads "${await page.textContent('#view [data-sp="send"] .sp-big').catch(() => '')}"`));
	if (!(await page.$('#view .sp-ssg .sp-goal'))) fail('sprint', 'the Super Specific Goals are missing');
	// /slides/internal/sprint-1 is last week's page now, and its first line points an old link at this week.
	await page.goto(`${base}/slides/internal/sprint-1`);
	await page.waitForSelector('#view .s1-now a', { timeout: 20000 }).catch(() => fail('sprint', 'last week has no link to this week'));
	if ((await page.textContent('#view h1'))?.trim() !== 'Sprint 1') fail('sprint', 'last week is not titled Sprint 1');
	if ((await page.getAttribute('#view .s1-now a', 'href')) !== '/slides/internal/sprint-2') fail('sprint', "last week's link doesn't open Sprint 2");
});

await step('remix', async () => {
	await page.route(REEL_VIDS, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify([REEL]) }));
	await page.goto(`${base}/slides/internal/remix`);
	// The fixture's remix passed its checks, so it is the creator's first remix slot, suggested until picked.
	const card = `#view .rx-sec .rx[data-job="${GEN}"]`;
	await page.waitForSelector(card, { timeout: 20000 });
	// The send set sits under the sprint's summary, and a carousel is drawn once it's on screen.
	await page.$eval(card, (c) => c.scrollIntoView({ block: 'center' }));
	// The carousel drawn by the renderer: every slide becomes a drawn picture.
	await page.waitForFunction((sel) => {
		document.querySelector(sel)?.scrollIntoView({ block: 'center' });
		const figs = [...document.querySelectorAll('#view .rx .rx-car figure')];
		return figs.length > 0 && figs.every((f) => f.querySelector('img')?.src.startsWith('blob:') && f.querySelector('img').naturalWidth > 0);
	}, card, { timeout: 30000, polling: 250 });
	// Each slide carries Instagram's counter, "k/n", in its own top-right corner.
	const counts = await page.$$eval(`${card} .rx-car figure`, (fs) => fs.map((f) => {
		const c = f.querySelector('.slide-n'), r = c?.getBoundingClientRect(), b = f.getBoundingClientRect();
		return c && r.right <= b.right && b.right - r.right < 24 && r.top - b.top < 24 && getComputedStyle(c).pointerEvents === 'none' ? c.textContent : null;
	}));
	if (counts.join(' ') !== counts.map((_, i) => `${i + 1}/${counts.length}`).join(' ')) fail('remix', `the slide counters read ${JSON.stringify(counts)}`);
	for (const s of ['.rx-h .rx-sug', '.rx-h .rx-pick', '.rx-h .rx-zip', '.rx-h .rx-dl', '.rx-said .rx-tx', '.rx-script .rx-sc']) if (!(await page.$(`${card} ${s}`))) fail('remix', `missing ${s}`);
	// The send set (Heewon, Dec 21): three remix slots and two original slots. One remix passed, so it fills the
	// first; the slots nothing passing can fill say so, and nothing that failed stands in a slot.
	const set = await page.$eval('#view .rx-g', (g) => ({
		slot: g.querySelector('.rx-sec .rx .rx-slot')?.textContent,
		heads: [...g.querySelectorAll('.rx-sh')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()).join(' / '),
		empty: [...g.querySelectorAll('.rx-empty b')].map((b) => b.textContent).join(' / '),
		picked: g.querySelector('.rx-gh small')?.textContent,
		cands: !!g.querySelector('.rx-cands'),
	}));
	if (set.slot !== 'Remix 1') fail('remix', `the remix stands in ${set.slot}`);
	if (set.heads !== 'Remixes / Originals') fail('remix', `the send set reads ${set.heads}`);
	if (set.empty !== '2 remix slots open. / 2 original slots open.') fail('remix', `open slots read ${set.empty}`);
	if (set.picked) fail('remix', `the creator still counts picks: ${set.picked}`);
	if (set.cands) fail('remix', 'Other candidates shows with nothing in it');
	// The carousel leads its card, across the whole of it, four or five slides to a screen; the whole card fits
	// one screen.
	const lay = await page.$eval(card, (c) => {
		const car = c.querySelector('.rx-carw'), box = (el) => el.getBoundingClientRect();
		return { first: c.firstElementChild === car, carW: box(car).width, cardW: c.clientWidth - parseFloat(getComputedStyle(c).paddingLeft) - parseFloat(getComputedStyle(c).paddingRight), slideH: c.querySelector('.rx-car figure').offsetHeight, across: c.querySelector('.rx-car').clientWidth / (c.querySelector('.rx-car figure').offsetWidth + 4), cardH: box(c).height, screenH: innerHeight };
	});
	if (!lay.first) fail('remix', 'the carousel is not first in its card');
	if (lay.carW < lay.cardW - 1) fail('remix', `the carousel is ${Math.round(lay.carW)}px across a ${Math.round(lay.cardW)}px card`);
	// Each carousel is one card: filled, rounded, with a soft shadow and no border, the carousel and its line inside
	// it, and room above it instead of a hairline.
	const shell = await page.$eval(card, (c) => {
		const cs = getComputedStyle(c);
		return {
			fill: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', radius: parseFloat(cs.borderTopLeftRadius), shadow: cs.boxShadow !== 'none',
			border: parseFloat(cs.borderTopWidth) > 0, space: parseFloat(cs.marginTop),
			inside: ['.rx-carw', '.rx-h', '.rx-det'].every((p) => c.querySelector(`:scope > ${p}`)),
		};
	});
	if (!shell.fill || shell.radius < 14 || !shell.shadow || shell.border) fail('remix', `the remix isn't a card: ${JSON.stringify(shell)}`);
	if (!shell.inside) fail('remix', 'the carousel or its line sit outside the card');
	if (shell.space < 12) fail('remix', `only ${shell.space}px above the card`);
	if (lay.slideH < 260 || lay.slideH > 340) fail('remix', `slides ${lay.slideH}px tall`);
	if (lay.across < 4) fail('remix', `only ${lay.across.toFixed(1)} slides across`);
	if (lay.cardH > lay.screenH) fail('remix', `a card ${Math.round(lay.cardH)}px tall on a ${lay.screenH}px screen`);
	// Under the carousel one line and nothing more (Heewon, Dec 21: "hide most of the reel metadata underneath
	// dropdowns"): its slot and title, whether it passed, Suggested, then Pick, Download and Details. The reel, its
	// plays and what was said wait in Details, which is closed, and no video loads until the reel's fold opens.
	const look = await page.$eval(card, (c) => {
		const cs = (el) => getComputedStyle(el), box = (el) => el.getBoundingClientRect();
		return {
			line: [...c.querySelector('.rx-h').children].filter((x) => x.offsetParent).map((x) => x.className).join(','),
			acts: [...c.querySelector('.rx-acts').children].map((x) => x.className).join(','),
			shown: [...c.querySelectorAll('.rx-reel, .rx-said, .rx-m')].filter((x) => cs(x).visibility === 'visible' && box(x).height > 0 && box(x).bottom <= box(c).bottom).length,
			video: !!c.querySelector('.rx-vid video, .rx-vid iframe'),
			detailsOpen: cs(c.querySelector('.rx-det')).visibility !== 'hidden' || box(c.querySelector('.rx-det')).height > 1,
			carBoxed: cs(c.querySelector('.rx-carw')).backgroundColor !== 'rgba(0, 0, 0, 0)',
		};
	});
	if (look.line !== 'rx-ti,rx-sug,rx-acts') fail('remix', `the line under the carousel holds ${look.line}`);
	if (look.acts !== 'rx-rate,rx-pick,rx-zip,rx-ln rx-dl') fail('remix', `its actions are ${look.acts}`);
	if (look.shown) fail('remix', 'the reel or what was said shows outside Details');
	if (look.video) fail('remix', 'the reel loads before its fold is opened');
	if (look.detailsOpen) fail('remix', 'Details shows without being asked for');
	if (look.carBoxed) fail('remix', 'the carousel is boxed');
	// Pick: the slot is Heewon's now, kept on the server (it is still picked after a reload); Unpick gives it back.
	const picks = () => page.evaluate(() => fetch('/audit/picks', { cache: 'no-store' }).then((r) => r.json()));
	await page.click(`${card} .rx-pick`);
	await page.waitForSelector(`${card} .rx-sug.rx-mine`, { timeout: 10000 });
	await page.waitForTimeout(500);
	if (JSON.stringify((await picks())[HANDLE]) !== JSON.stringify({ remix: [`${HANDLE}/${GEN}`] })) fail('remix', `the pick was kept as ${JSON.stringify(await picks())}`);
	await page.reload();
	await page.waitForSelector(`${card} .rx-sug.rx-mine`, { timeout: 20000 }).catch(() => fail('remix', "the pick doesn't last a reload"));
	await page.$eval(card, (c) => c.scrollIntoView({ block: 'center' })).catch(() => {});
	await page.click(`${card} [data-rx="unpick"]`);
	await page.waitForSelector(`${card} .rx-pick`, { timeout: 10000 });
	await page.waitForTimeout(500);
	if ((await picks())[HANDLE]) fail('remix', `unpicked, the picks are ${JSON.stringify(await picks())}`);
	// Rate it 3: kept on the server and still 3 after a reload; the same number again clears it.
	const ratings = () => page.evaluate(() => fetch('/audit/ratings', { cache: 'no-store' }).then((r) => r.json()));
	await page.click(`${card} [data-rx="rate"][data-n="3"]`);
	await page.waitForTimeout(600);
	if ((await ratings())[`${HANDLE}/${GEN}`] !== 3) fail('remix', `rated 3, the ratings are ${JSON.stringify(await ratings())}`);
	await page.reload();
	await page.waitForSelector(`${card} [data-rx="rate"][data-n="3"].on`, { timeout: 20000 }).catch(() => fail('remix', "the rating doesn't last a reload"));
	await page.click(`${card} [data-rx="rate"][data-n="3"]`);
	await page.waitForTimeout(600);
	if (`${HANDLE}/${GEN}` in (await ratings())) fail('remix', `cleared, the ratings are ${JSON.stringify(await ratings())}`);
	await page.waitForFunction((sel) => {
		document.querySelector(sel)?.scrollIntoView({ block: 'center' });
		return [...document.querySelectorAll('#view .rx .rx-car figure img')].every((i) => i.src.startsWith('blob:'));
	}, card, { timeout: 30000, polling: 250 });
	// Details opens to a stack of folds, every one shut: the reel, the carousel's words, the caption. (A card that
	// passed has no Checks fold.)
	const seen = (sel) => page.$eval(card, (c, sel) => { const el = c.querySelector(sel); if (!el) return false; const b = el.getBoundingClientRect(); return getComputedStyle(el).visibility === 'visible' && b.height > 0 && !!el.offsetParent && b.bottom <= el.closest('.rx-dd-i, .rx-det-i, .rx')?.getBoundingClientRect().bottom + 1; }, sel);
	await page.click(`${card} .rx-dl`);
	await page.waitForTimeout(400);
	const folds = await page.$eval(card, (c) => [...c.querySelectorAll('.rx-stack > .rx-dd')].filter((d) => !d.hidden).map((d) => `${d.dataset.dd}:${d.classList.contains('open') ? 'open' : 'shut'}`).join(','));
	if (folds !== 'reel:shut,words:shut,caption:shut') fail('remix', `Details opened to ${folds}`);
	if (!/12K plays/.test(await page.textContent(`${card} [data-dd="reel"] .rx-dd-m`))) fail('remix', "the reel's fold doesn't say its plays");
	if (await seen('.rx-script .rx-sc li')) fail('remix', "the carousel's words show before their fold is opened");
	// The reel's fold: the reel as a plain video (our own copy, not Instagram's embed) beside what was said, three
	// lines of it, which a click opens in place and a second closes.
	await page.click(`${card} [data-dd="reel"] > .rx-dd-b`);
	await page.waitForSelector(`${card} .rx-vid video`, { timeout: 10000 }).catch(() => fail('remix', "the reel's video doesn't come when its fold opens"));
	await page.waitForTimeout(400);
	const reel = await page.$eval(card, (c) => {
		const box = (el) => el.getBoundingClientRect(), tx = c.querySelector('.rx-said .rx-tx');
		const r = box(c.querySelector('.rx-reel')), s = box(c.querySelector('.rx-said'));
		return { beside: s.left >= r.right && Math.abs(s.top - r.top) <= 2, embed: !!c.querySelector('.rx-vid iframe'), label: c.querySelector('.rx-k')?.textContent, lines: tx.clientHeight / parseFloat(getComputedStyle(tx).lineHeight), more: tx.scrollHeight > tx.clientHeight + 2 };
	});
	if (!reel.beside) fail('remix', "the reel and what was said aren't side by side");
	if (reel.embed) fail('remix', "Instagram's embed shows for a reel whose video is stored");
	if (reel.label !== 'From the reel') fail('remix', `what was said is labelled ${reel.label}`);
	if (reel.lines > 3.05 || !reel.more) fail('remix', `what was said shows ${reel.lines.toFixed(1)} lines${reel.more ? '' : ', all of it'}`);
	await page.click(`${card} .rx-said .rx-tx`);
	await page.waitForTimeout(400);
	const opened = await page.$eval(`${card} .rx-said .rx-tx`, (t) => t.clientHeight >= t.scrollHeight - 2 && t.getAttribute('aria-expanded') === 'true');
	await page.click(`${card} .rx-said .rx-tx`);
	await page.waitForTimeout(400);
	const closed = await page.$eval(`${card} .rx-said .rx-tx`, (t) => t.clientHeight / parseFloat(getComputedStyle(t).lineHeight) <= 3.05);
	if (!opened || !closed) fail('remix', `what was said doesn't ${opened ? 'close' : 'open'} on a click`);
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
	// Its arrow turns through to the last slide, which then stands whole in view.
	for (let i = 0; i < 20 && (await page.isVisible(`${card} .rx-go-r`)); i++) {
		await page.click(`${card} .rx-go-r`);
		await page.waitForTimeout(600);
	}
	if (!(await railEndInView(card))) fail('remix', "the carousel's last slide can't be reached with its arrows");
});

/* A remix that didn't pass: no slot shows it. The open slots say none is ready, and it waits, drawn smaller, under
   Every other version, open from the start; nothing beside its title says pass or fail, its Details say what failed. */
await step('remix-failed', async () => {
	await page.route(QUALITY, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(failedVoice) }));
	await page.route('**/audit/records', (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ records: { [`${HANDLE}/${GEN}`]: failedVoice } }) }));
	await page.goto(`${base}/slides/internal/remix`);
	await page.waitForSelector('#view .rx-g', { timeout: 20000 });
	const set = await page.$eval('#view .rx-g', (g) => ({
		inSlot: !!g.querySelector('.rx-sec:not(.rx-reels) .rx'),
		heads: [...g.querySelectorAll('.rx-sh')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()).join(' / '),
		empty: g.querySelector('.rx-empty')?.textContent || '',
		cands: [...(g.querySelector('.rx-cands-b')?.children || [])].map((x) => x.textContent).filter(Boolean).join(' '),
		drawn: !!g.querySelector('.rx-cands .rx'),
	}));
	if (set.inSlot) fail('remix-failed', 'a carousel that failed stands in a slot');
	// Not ready to send, it still shows under the creator's reels, one card per reel, marked Remix, with the reel it
	// was made from under it; with no other version, Every other version isn't there.
	if (set.heads !== 'Remixes / Originals / More of their reels, remixed1') fail('remix-failed', `the send set reads ${set.heads}`);
	if (!/^3 remix slots open\. No remix of .+'s is ready to send yet\./.test(set.empty)) fail('remix-failed', `the open slots read "${set.empty}"`);
	if (set.cands || set.drawn) fail('remix-failed', `the other versions read ${set.cands}`);
	const card = `#view .rx-reels .rx.rx-c[data-job="${GEN}"]`;
	const from = await page.$eval(card, (c) => ({ kind: c.querySelector('.rx-h .rx-kind')?.textContent, reel: c.querySelector('.rx-from a[href]')?.getAttribute('href') })).catch(() => ({}));
	if (from.kind !== 'Remix') fail('remix-failed', `the card is marked ${from.kind}`);
	if (!from.reel) fail('remix-failed', "the card doesn't show the reel it was made from");
	await page.waitForFunction((sel) => {
		const c = document.querySelector(sel);
		c?.scrollIntoView({ block: 'center' });
		return !!c?.querySelector('.rx-car figure img[src^="blob:"]');
	}, card, { timeout: 30000, polling: 250 });
	await page.waitForTimeout(500);
	const c = await page.$eval(card, (c) => ({ visible: getComputedStyle(c).visibility === 'visible' && c.getBoundingClientRect().height > 0, said: c.querySelector('.rx-st')?.textContent.trim(), pick: c.querySelector('.rx-pick')?.className, slot: c.querySelector('.rx-slot')?.textContent }));
	if (!c.visible) fail('remix-failed', "the candidates don't open");
	if (c.said || !/^Remix \w{3} \d{1,2}$/.test(c.slot || '') || c.pick !== 'rx-pick rx-pick-q') fail('remix-failed', `the candidate reads ${JSON.stringify(c)}`);
	// Its Details: Checks has a line per failed check saying what it found; the line opens to the findings.
	const seen = (sel) => page.$eval(card, (c, sel) => { const el = c.querySelector(sel); if (!el) return false; const b = el.getBoundingClientRect(); return getComputedStyle(el).visibility === 'visible' && b.height > 0 && !!el.offsetParent && b.bottom <= el.closest('.rx-dd-i, .rx-det-i, .rx')?.getBoundingClientRect().bottom + 1; }, sel);
	await page.click(`${card} .rx-dl`);
	await page.waitForTimeout(400);
	await page.click(`${card} [data-dd="checks"] > .rx-dd-b`);
	await page.waitForTimeout(400);
	const line = await page.$eval(`${card} [data-dd="check-voice"] .rx-dd-l`, (l) => l.textContent).catch(() => '');
	if (!/^Voice: 2 lines not in .+'s words$/.test(line)) fail('remix-failed', `the voice check reads "${line}"`);
	if (await seen('[data-dd="check-voice"] .rx-qp li')) fail('remix-failed', "a check's findings show before its line is opened");
	await page.click(`${card} [data-dd="check-voice"] > .rx-dd-b`);
	await page.waitForTimeout(400);
	if (!(await seen('[data-dd="check-voice"] .rx-qp li'))) fail('remix-failed', "a check's line doesn't open to its findings");
	await page.unroute(QUALITY);
	await page.unroute('**/audit/records');
});

/* On a phone: one slide to a screen, swiped through to the last. */
await step('remix-phone', async () => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${base}/slides/internal/remix`);
	const card = `#view .rx[data-job="${GEN}"]`;
	await page.waitForSelector(card, { timeout: 20000 });
	// Under the sprint's summary, whose pictures can still move it as they load: kept on screen until it's drawn.
	await page.waitForFunction((sel) => {
		const c = document.querySelector(sel);
		c?.scrollIntoView({ block: 'center' });
		return !!c?.querySelector('.rx-car figure img[src^="blob:"]');
	}, card, { timeout: 30000, polling: 250 });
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
	// The line under it stays inside the card; in Details, the reel and what was said stay side by side in it.
	const line = await page.$eval(card, (c) => { const cb = c.getBoundingClientRect(); return [...c.querySelectorAll('.rx-h > *')].filter((x) => x.offsetParent).every((x) => { const b = x.getBoundingClientRect(); return b.left >= cb.left && b.right <= cb.right + 1; }); });
	if (!line) fail('remix-phone', 'the line under the carousel runs out of the card');
	await page.click(`${card} .rx-dl`);
	await page.click(`${card} [data-dd="reel"] > .rx-dd-b`);
	await page.waitForTimeout(500);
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
	await page.goto(`${base}/slides/internal/remix`);
	await page.waitForSelector(`#view .rx[data-job="${GEN}"]`, { timeout: 20000 });
	if (!(await page.$('#view .rx-down'))) fail('remix-board-down', 'no line saying new runs are paused');
	await page.unroute(GENS);
});
await step('remix-list-unknown', async () => {
	await boardDown(() => ({ jobs: [], cloud: { ok: false, from: null } }));
	await page.goto(`${base}/slides/internal/remix`);
	await page.waitForFunction(() => /Couldn.t load the carousels/.test(document.querySelector('#view')?.textContent || ''), null, { timeout: 20000 });
	if (/No carousels have been remade/.test(await page.textContent('#view'))) fail('remix-list-unknown', 'an unread list shown as empty');
	await page.unroute(GENS);
});

/* A creator whose profile isn't built yet: in the sidebar under Creators, marked "Profile in progress", with a page
   that says so and nothing else of theirs; never in Create's creator picker; and the server refuses to start or keep
   a carousel for them. Nothing of theirs is asked for from the store. */
await step('in-progress', async () => {
	const theirs = [];
	const seen = (r) => new URL(r.url()).pathname.startsWith(`/audit/files/${PENDING.handle}/`) && theirs.push(new URL(r.url()).pathname);
	page.on('request', seen);
	await page.goto(`${base}/slides/internal/create`);
	const row = `#nav [data-pending="${PENDING.handle}"]`;
	await page.waitForSelector(row, { timeout: 20000 });
	const text = await page.$eval(row, (a) => [a.querySelector('.np-n')?.textContent, a.querySelector('.np-s')?.textContent, a.querySelector('.av-txt')?.textContent].join(' / '));
	if (text !== `${PENDING.name} / Profile in progress / PF`) fail('in-progress', `the sidebar row reads "${text}"`);
	// It sits in the sidebar's Creators menu, which opens in place.
	const under = await page.$eval(row, (a) => a.closest('.ng')?.querySelector('.ng-h')?.textContent.trim());
	if (under !== 'Creators') fail('in-progress', `the row sits under ${under}`);
	if (await page.$(`#cp-list .cp-o[data-h="${PENDING.handle}"]`)) fail('in-progress', "the creator picker offers them");
	if (!(await page.$(`#cp-list .cp-o[data-h="${HANDLE}"]`))) fail('in-progress', 'the creator picker lost the fixture creator');
	if ((await page.$eval('.ng[data-g="creators"] .ng-t', (b) => b.getAttribute('aria-expanded'))) !== 'true') await page.click('.ng[data-g="creators"] .ng-t');
	await page.click(row);
	await page.waitForURL(new RegExp(`/slides/internal/@${PENDING.handle.replace('.', '\\.')}$`), { timeout: 10000 });
	await page.waitForSelector('#view .pend', { timeout: 10000 });
	const pg = await page.$eval('#view', (v) => ({ h1: v.querySelector('h1')?.textContent, tag: v.querySelector('.pend-tag')?.textContent, p: v.querySelector('.pend-p')?.textContent, imgs: v.querySelectorAll('img').length, form: !!v.querySelector('form'), views: !document.querySelector('#views')?.hidden }));
	if (pg.h1 !== PENDING.name) fail('in-progress', `the page is titled ${pg.h1}`);
	if (pg.tag !== 'Profile in progress') fail('in-progress', `the page is marked ${pg.tag}`);
	if (!pg.p?.includes(`${PENDING.posts} of their posts are collected so far`)) fail('in-progress', `the page reads "${pg.p}"`);
	if (pg.imgs) fail('in-progress', `${pg.imgs} pictures on their page`);
	if (pg.form) fail('in-progress', 'their page has a prompt');
	if (pg.views) fail('in-progress', "their page shows a creator's tabs");
	// Their other addresses land on the same page.
	await page.goto(`${base}/slides/internal/@${PENDING.handle}/sandbox`);
	await page.waitForSelector('#view .pend', { timeout: 20000 }).catch(() => fail('in-progress', 'their sandbox address shows something else'));
	const post = (path, body, type = 'application/json') => page.evaluate(([path, body, type]) => fetch(path, { method: 'POST', headers: { 'content-type': type }, body }).then(async (r) => ({ status: r.status, body: await r.text() })), [path, body, type]);
	// An empty prompt: refused as in-progress first, and harmless (400) if the guard were ever missing.
	const queue = await post('/audit/queue', JSON.stringify({ handle: PENDING.handle, prompt: '' }));
	if (queue.status !== 409 || !queue.body.includes('in-progress')) fail('in-progress', `asking for a carousel answered ${queue.status} ${queue.body}`);
	const save = await post('/audit/carousel', JSON.stringify({ handle: PENDING.handle, id: 'fx-made-up', carousel: { slides: [{}] } }));
	if (save.status !== 409) fail('in-progress', `saving a carousel answered ${save.status}`);
	const photo = await post(`/audit/photo?handle=${PENDING.handle}&id=fx-made-up`, 'x', 'image/jpeg');
	if (photo.status !== 409) fail('in-progress', `keeping a photo answered ${photo.status}`);
	const picks = await post('/audit/picks', JSON.stringify({ handle: PENDING.handle, kind: 'remix', keys: [] }));
	if (picks.status !== 409) fail('in-progress', `picking for them answered ${picks.status}`);
	// The client refuses before it asks, too.
	const asked = await page.evaluate((h) => ask(h, 'A made-up prompt'), PENDING.handle);
	if (asked) fail('in-progress', 'the page asked for a carousel for them');
	page.off('request', seen);
	if (theirs.length) fail('in-progress', `asked the store for ${theirs.join(', ')}`);
	// The sidebar on a phone: the row stands whole, its two lines inside it.
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto(`${base}/slides/internal/@${PENDING.handle}`);
	await page.waitForSelector('#view .pend', { timeout: 20000 });
	const fits = await page.$eval(row, (a) => { const r = a.getBoundingClientRect(); return [...a.querySelectorAll('.np-n, .np-s')].every((s) => { const b = s.getBoundingClientRect(); return b.height > 0 && b.top >= r.top && b.bottom <= r.bottom; }); });
	if (!fits) fail('in-progress', "the phone sidebar row doesn't hold its two lines");
	await page.setViewportSize({ width: 1440, height: 1000 });
	// Signed out, their list is not served.
	const ctx = await browser.newContext();
	const out = await ctx.request.get(`${base}/audit/creators`);
	if (out.status() !== 404) fail('in-progress', `signed out, /audit/creators answered ${out.status()}`);
	await ctx.close();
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
	await tab.goto(`${base}/slides/internal`);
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
console.log(`Smoke test passed: sign-in, Posts (${Object.keys(POSTS).length} tiles), Remix and its send set. Screenshots in ${out}/.`);
