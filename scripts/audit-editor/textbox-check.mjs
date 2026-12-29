/*
 * The text box check: every boxed caption must be the same box wherever a slide is shown. Run it against a dev
 * server that has the editor bundle (a `build.mjs --dev` build, or the live one), before an editor upload and
 * after any change to how /slides/internal/create draws slides:
 *
 *   node scripts/audit-editor/textbox-check.mjs [--url http://localhost:5173] [--per 3] [--slides list.json] [--out result.json]
 *
 * For each slide it draws each boxed caption's outline, in 1080-wide slide units, in every place it shows:
 *   download  what Download saves, drawn on a fresh page that never opened the editor (DRAW, audit-sandbox.js)
 *   feed      the list's slide at 540 wide (slideUrl, the slide an open grows out of too)
 *   open      the editor's slide as it first paints (its layers picture)
 *   edit      the box drawn while the caption is clicked into (its typing box)
 *   typed     the same after a letter is typed and taken back
 *   closed    the editor's slide again after Escape
 * and fails if any is more than 1.5 units from `open` (2.5 for the 540-wide feed, half its pixels). The photos are
 * swapped for a flat colour so only boxes are measured. Nothing is saved: every request but GET and HEAD is
 * refused, and a caption whose words come back changed fails the run.
 * --slides takes [{ handle, id, i }] (kept out of this public repo); without it, the first --per finished
 * carousels of each creator listed, every slide with a boxed caption.
 */
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const URL_ = arg("url", "http://localhost:5173");
const PER = +arg("per", "3");
const SLIDES = arg("slides") ? JSON.parse(readFileSync(arg("slides"), "utf8")) : null;
const OUT = arg("out");
const LIMIT = { download: 1.5, open: 0, edit: 1.5, typed: 1.5, closed: 1.5, feed: 2.5 };

/* In the page: a caption's outline from a picture, and the distance between two outlines. */
const PAGE_LIB = `
window.__tb = {
  /* A picture (img, canvas or blob) drawn 1080 wide on magenta; per column top/bottom and per row left/right of the
     caption's box colour inside its region, to a fraction of a pixel. */
  async outline(src, box, region, crop) {
    const img = src instanceof Blob ? await createImageBitmap(src) : src;
    const H = Math.round(1080 * crop.ratio);
    const c = new OffscreenCanvas(1080, H), g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#ff00ff"; g.fillRect(0, 0, 1080, H);
    g.drawImage(img, crop.x, crop.y, crop.w, crop.h);
    const B = __tb.rgb(box); if (!B) return null;
    const M = [255, 0, 255], d = [B[0] - M[0], B[1] - M[1], B[2] - M[2]], dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    if (dd < 900) return null;
    const x0 = Math.max(0, Math.floor(region.x0)), x1 = Math.min(1079, Math.ceil(region.x1)), y0 = Math.max(0, Math.floor(region.y0)), y1 = Math.min(H - 1, Math.ceil(region.y1));
    const W = x1 - x0 + 1, R = y1 - y0 + 1, px = g.getImageData(x0, y0, W, R).data;
    const A = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= R) return 0; const p = (y * W + x) * 4; const v = ((px[p] - M[0]) * d[0] + (px[p + 1] - M[1]) * d[1] + (px[p + 2] - M[2]) * d[2]) / dd; return v < 0 ? 0 : v > 1 ? 1 : v; };
    const cols = [], rows = [];
    for (let x = 0; x < W; x++) { let t = -1, b = -1; for (let y = 0; y < R; y++) if (A(x, y) >= 0.5) { if (t < 0) t = y; b = y; } if (t >= 0) cols.push([x0 + x + 0.5, y0 + t + 1 - A(x, t) - A(x, t - 1), y0 + b + A(x, b) + A(x, b + 1)]); }
    for (let y = 0; y < R; y++) { let l = -1, r = -1; for (let x = 0; x < W; x++) if (A(x, y) >= 0.5) { if (l < 0) l = x; r = x; } if (l >= 0) rows.push([y0 + y + 0.5, x0 + l + 1 - A(l, y) - A(l - 1, y), x0 + r + A(r, y) + A(r + 1, y)]); }
    return cols.length > 4 && rows.length > 4 ? { cols, rows } : null;
  },
  rgb(h) {
    const c = document.createElement("canvas").getContext("2d"); c.fillStyle = "#010203"; c.fillStyle = h || ""; const v = c.fillStyle;
    if (v === "#010203" && h !== "#010203") return null;
    const m = /^#([0-9a-f]{6})$/i.exec(v); if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    const r = /rgba?\\(([^)]+)\\)/.exec(v); return r ? r[1].split(",").slice(0, 3).map((x) => Math.round(+x)) : null;
  },
  /* Points along each outline's straight runs (rounded corners skipped), and the farthest any is from the other outline. */
  points(o) {
    const out = [];
    const run = (list, toPt) => list.forEach((e, n) => { const a = list[n - 1], b = list[n + 1]; for (const k of [1, 2]) { const flat = a && b && b[0] - a[0] <= 3 && Math.abs(a[k] - b[k]) < 0.4 * (b[0] - a[0]); out.push({ ...toPt(e[0], e[k]), flat }); } });
    run(o.cols, (x, y) => ({ x, y })); run(o.rows, (y, x) => ({ x, y }));
    return out;
  },
  diff(P, Q) {
    if (!P || !Q) return null;
    const A = __tb.points(P), B = __tb.points(Q);
    const near = (pts, p) => { let m = Infinity; for (const q of pts) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < m) m = d; } return m; };
    let worst = 0, at = null;
    for (const [from, to] of [[A, B], [B, A]]) for (const p of from) { if (!p.flat) continue; const d = near(to, p); if (d > worst) { worst = d; at = [Math.round(p.x), Math.round(p.y)]; } }
    return { px: +worst.toFixed(2), at };
  },
};`;

const browser = await chromium.launch({ channel: process.env.CHECK_CHANNEL || "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 2 });
const refused = [];
await context.route("**/*", (route) => {
  const m = route.request().method();
  if (m === "GET" || m === "HEAD") return route.continue();
  refused.push(`${m} ${new URL(route.request().url()).pathname}`);
  return route.abort();
});
await context.addInitScript(PAGE_LIB);
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(`${URL_}/slides/internal/create`);
await page.waitForFunction(() => typeof state !== "undefined" && state.gens?.jobs?.length > 0, null, { timeout: 120000 });
await page.waitForTimeout(3000);

/* Download on a page that never opened the editor: DRAW must hand over the editor's renderer (the bundle's, or the
   same renderer built alone from the same commit, audit-editor-draw.js), not the older copy. That they draw alike is
   what the download column checks. */
const drawIsEditor = await page.evaluate(async () => {
  if (window.__auditEditor) return "editor already loaded";
  if (typeof DRAW !== "function") return "this page has no DRAW: its slides are drawn with the older renderer";
  const draw = await DRAW();
  const alone = await import("/audit/js/audit-editor-draw.js").catch(() => null);
  if (alone && draw.renderSlide === alone.renderSlide) return true;
  const editor = await import("/audit/js/audit-editor.js");
  return draw.renderSlide === editor.renderSlide ? true : "DRAW is not the editor's renderer";
});

const list = SLIDES ?? (await page.evaluate(async (per) => {
  const out = [];
  const by = {};
  for (const j of state.gens.jobs) if (j.status === "done" && j.carousel) (by[j.handle] ??= []).push(j);
  for (const js of Object.values(by)) {
    let n = 0;
    for (const j of js) {
      if (n >= per) break;
      const d = await draftOf(j).catch(() => null);
      if (!d?.slides) continue;
      n++;
      d.slides.forEach((s, i) => { if (s.textItems?.some((t) => t.textStyle?.backdropStyle === "rectangle")) out.push({ handle: j.handle, id: j.id, i }); });
    }
  }
  return out;
}, PER));

const results = [];
for (const s of list) {
  const row = { ...s, caps: [] };
  try {
    await page.waitForFunction(([h, id]) => state.gens.jobs.some((x) => x.handle === h && x.id === id), [s.handle, s.id], { timeout: 60000 });
    /* The page's own slides on a flat colour (download and the feed's 540), drawn before the editor opens. */
    const flat = await page.evaluate(async ({ handle, id, i }) => {
      const j = state.gens.jobs.find((x) => x.handle === handle && x.id === id);
      const d = structuredClone(await draftOf(j));
      const c = document.createElement("canvas"); c.width = c.height = 8; const g = c.getContext("2d"); g.fillStyle = "#ff00ff"; g.fillRect(0, 0, 8, 8);
      d.slides[i] = { ...d.slides[i], photoUri: c.toDataURL("image/png"), photoIsBackdrop: false };
      // A page from before DRAW drew Download and the list with the older renderer: measured as it was.
      const draw = typeof DRAW === "function" ? await DRAW() : await RENDER();
      const dl = await draw.renderSlide(d, i, 1080);
      const feedUrl = await slideUrl(d, i, 540);
      const feed = await (await fetch(feedUrl)).blob();
      const bmp = await createImageBitmap(dl);
      window.__flat = { dl, feed, ratio: bmp.height / bmp.width, draft: d };
      return { ratio: bmp.height / bmp.width };
    }, s);
    await page.evaluate(({ handle, id, i }) => {
      if (cx.j) { cxDrop(); cx.j = null; }
      const j = state.gens.jobs.find((x) => x.handle === handle && x.id === id);
      return openCx(j, i);
    }, s);
    await page.waitForFunction((i) => { const l = document.querySelector(".cz-track__slot.is-active img.face__layers"); return cx.d?.selectedSlideIndex === i && l?.complete && l.naturalWidth > 0; }, s.i, { timeout: 45000 });
    await page.waitForTimeout(300);
    const items = await page.evaluate((i) => cx.d.slides[i].textItems.map((t) => ({ id: t.id, text: t.text, box: t.textStyle?.backdropStyle, color: t.textStyle?.outlineColor })), s.i);
    const boxes = await page.evaluate(async (i) => (await import("/audit/js/audit-editor.js")).textBoxes?.(cx.d, i) ?? null, s.i);
    for (let n = 0; n < items.length; n++) {
      const it = items[n];
      if (it.box !== "rectangle") continue;
      const cap = { n, st: {} };
      const f = boxes?.find((b) => b.id === it.id);
      const hit = await page.evaluate((n) => { const s = document.querySelector(".cz-track__slot.is-active").getBoundingClientRect(); const r = document.querySelectorAll(".cz-hit.is-text")[n]?.getBoundingClientRect(); return r && { x0: (r.left - s.left) / s.width, x1: (r.right - s.left) / s.width, y0: (r.top - s.top) / s.width, y1: (r.bottom - s.top) / s.width }; }, n);
      const reg = f ? { x0: f.cx - f.w / 2, x1: f.cx + f.w / 2, y0: (f.cy - f.h / 2) * flat.ratio, y1: (f.cy + f.h / 2) * flat.ratio } : hit;
      if (!reg) { cap.error = "no region"; row.caps.push(cap); continue; }
      const region = { x0: reg.x0 * 1080 - 30, x1: reg.x1 * 1080 + 30, y0: reg.y0 * 1080 - 30, y1: reg.y1 * 1080 + 30 };
      const measure = (what) => page.evaluate(async ({ what, color, region, ratio }) => {
        const slot = document.querySelector(".cz-track__slot.is-active");
        const sr = slot.getBoundingClientRect(), k = 1080 / sr.width;
        const full = { x: 0, y: 0, w: 1080, h: 1080 * ratio, ratio };
        if (what === "download") return __tb.outline(__flat.dl, color, region, full);
        if (what === "feed") return __tb.outline(__flat.feed, color, region, full);
        // The typing box is drawn over the slide, outside its slot.
        const el = what === "layers" ? slot.querySelector("img.face__layers") : document.querySelector(".cz-edit__shape");
        if (!el) return null;
        if (what === "shape" && !el.complete) await el.decode().catch(() => {});
        const r = el.getBoundingClientRect();
        return __tb.outline(el, color, region, { x: (r.left - sr.left) * k, y: (r.top - sr.top) * k, w: r.width * k, h: r.height * k, ratio });
      }, { what, color: it.color, region, ratio: flat.ratio });
      const P = {};
      P.download = await measure("download");
      P.feed = await measure("feed");
      P.open = await measure("layers");
      const c = await page.evaluate((n) => { const s = document.querySelector(".cz-track__slot.is-active"); const h = document.querySelectorAll(".cz-hit.is-text")[n].getBoundingClientRect(); return { x: (h.left + h.right) / 2, y: (h.top + h.bottom) / 2 }; }, n);
      await page.mouse.click(c.x, c.y);
      await page.waitForTimeout(500);
      if (!(await page.$(".cz-edit__field"))) { await page.mouse.dblclick(c.x, c.y); await page.waitForTimeout(500); }
      P.edit = await measure("shape");
      if (await page.$(".cz-edit__field")) {
        await page.evaluate(() => { const f = document.querySelector(".cz-edit__field"); f.focus(); const r = document.createRange(); r.selectNodeContents(f); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
        await page.keyboard.type("s");
        await page.waitForTimeout(250);
        await page.keyboard.press("Backspace");
        await page.waitForTimeout(400);
        P.typed = await measure("shape");
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      if (!(await page.evaluate(() => !!cx.j))) {
        await page.evaluate(({ handle, id, i }) => openCx(state.gens.jobs.find((x) => x.handle === handle && x.id === id), i), s);
        await page.waitForFunction(() => document.querySelector(".cz-track__slot.is-active img.face__layers")?.complete, null, { timeout: 45000 });
      }
      await page.waitForTimeout(300);
      P.closed = await measure("layers");
      const now = await page.evaluate(({ i, n }) => cx.d.slides[i].textItems[n].text, { i: s.i, n });
      if (now !== it.text) cap.error = "the caption's words changed";
      for (const st of ["download", "feed", "edit", "typed", "closed"]) {
        if (!P[st] || !P.open) { cap.st[st] = null; continue; }
        cap.st[st] = await page.evaluate(([a, b]) => __tb.diff(a, b), [P[st], P.open]);
      }
      cap.off = Object.entries(cap.st).filter(([st, v]) => v && v.px > LIMIT[st]).map(([st, v]) => `${st} ${v.px}`);
      row.caps.push(cap);
    }
  } catch (e) {
    row.error = String(e.message).split("\n")[0].slice(0, 200);
  }
  results.push(row);
  const bad = row.caps.filter((c) => c.off?.length || c.error);
  console.log(`${row.handle} ${row.id} slide ${row.i + 1}: ${row.error ? `error: ${row.error}` : `${row.caps.length} boxed, ${bad.length ? bad.map((c) => `caption ${c.n + 1}: ${c.error ?? c.off.join(", ")}`).join("; ") : "all match"}`}`);
}
await browser.close();

const caps = results.flatMap((r) => r.caps);
const off = caps.filter((c) => c.off?.length || c.error);
const missing = caps.filter((c) => Object.values(c.st).some((v) => v === null)).length;
const summary = { url: URL_, slides: results.length, captions: caps.length, off: off.length, unmeasured: missing, slideErrors: results.filter((r) => r.error).length, downloadUsesEditor: drawIsEditor, refused, pageErrors: errors.slice(0, 20) };
if (OUT) writeFileSync(OUT, JSON.stringify({ summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 1));
// A state that could not be measured was not checked: that fails too.
const failed = off.length || missing || summary.slideErrors || drawIsEditor !== true || !caps.length;
process.exit(failed ? 1 : 0);
