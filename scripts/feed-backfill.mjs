#!/usr/bin/env node
/*
 * Saves slide pictures for every finished carousel that has none yet (src/lib/server/feed-pictures.js), so the Create
 * feed shows them instead of drawing each slide as it scrolls past. The slides are drawn by the page itself, in a
 * headless Chrome on this machine: the editor's renderer, at the feed's size, exactly as the feed would draw them,
 * and saved through the page's own POST /audit/feed. No model is called; nothing else is written.
 *
 *   node scripts/feed-backfill.mjs <dev-server-url> [--tabs 3] [--limit N] [--old]
 *
 * The server is a local dev server reading the store (`vite dev` with the store's env), so it lets the page in
 * without a password. --old also redraws carousels whose pictures an older renderer drew. Safe to run again: a
 * carousel with current pictures is skipped, and the server keeps a picture only if its draft hasn't changed.
 */
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const base = args.find((a) => /^https?:/.test(a)) ?? 'http://localhost:5173';
const opt = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? Number(args[i + 1]) : d; };
const tabs = opt('tabs', 3), limit = opt('limit', Infinity), old = args.includes('--old');
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base.replace(/\/$/, ''))) throw new Error('Run it against a local dev server.');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
/* Only the pictures' own save goes through: every other write the page might make is refused. */
await ctx.route('**/*', (r) => {
	const m = r.request().method(), path = new URL(r.request().url()).pathname;
	return m === 'GET' || m === 'HEAD' || (m === 'POST' && path === '/audit/feed') ? r.continue() : r.abort();
});
const refused = {};
const open = async () => {
	const p = await ctx.newPage();
	p.on('response', async (res) => {
		if (res.request().method() !== 'POST' || res.ok()) return;
		const why = `${res.status()} ${(await res.text().catch(() => '')).slice(0, 80)}`;
		refused[why] = (refused[why] ?? 0) + 1;
	});
	await p.goto(`${base}/slides/internal/create`, { waitUntil: 'domcontentloaded' });
	await p.waitForFunction(() => typeof state !== 'undefined' && state.gens?.jobs?.length && typeof savePics === 'function', null, { timeout: 120000 });
	return p;
};
const first = await open();
const todo = await first.evaluate((old) => state.gens.jobs.filter((j) => j.carousel && (!j.status || j.status === 'done') && (!j.feed || (old && j.feed.old))).map((j) => [j.handle, j.id]), old);
const queue = todo.slice(0, limit);
console.log(`${queue.length} carousels to draw (${todo.length} without current pictures)`);

const counts = { ok: 0, failed: 0 };
const failed = [];
let done = 0;
const t0 = Date.now();
async function worker(page) {
	for (let x; (x = queue.shift()); ) {
		const [h, id] = x;
		const out = await page.evaluate(async ([h, id]) => {
			const j = jobOf(h, id);
			if (!j) return 'gone';
			const d = await draftOf(j);
			if (!d?.slides) return 'no draft';
			const m = await DRAW();
			const urls = [];
			try {
				for (let i = 0; i < d.slides.length; i++) urls.push(URL.createObjectURL(await m.renderSlide(smallPhotos(d, i), i, PIC_W)));
				const before = j.feed?.v;
				await savePics(j, d, urls);
				return j.feed?.v && j.feed.v !== before ? 'ok' : 'not saved';
			} finally {
				urls.forEach((u) => URL.revokeObjectURL(u));
				delete drafts[jobKey(j)];
			}
		}, [h, id]).catch((e) => String(e?.message ?? e).slice(0, 120));
		if (out === 'ok') counts.ok++;
		else { counts.failed++; failed.push(`${h}/${id}: ${out}`); }
		if (++done % 10 === 0) console.log(`${done}/${done + queue.length} · ${counts.ok} saved · ${counts.failed} not · ${Math.round((Date.now() - t0) / 1000)}s`);
	}
}
const pages = [first, ...(await Promise.all(Array.from({ length: Math.max(0, tabs - 1) }, open)))];
await Promise.all(pages.map(worker));
await browser.close();
console.log(JSON.stringify({ ...counts, refused, seconds: Math.round((Date.now() - t0) / 1000) }));
if (failed.length) console.log(failed.join('\n'));
