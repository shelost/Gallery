/* Sandbox carousels drawn from their live drafts by the Assembly editor's own renderer (audit-render.js,
   bundled from sahasra's scripts/assembly-audit/render-entry.ts): a row fills in slide by slide while
   Stanley writes it, the expanded view (audit-viewer.js) edits it with Assembly's own carousel editor, and
   the arrow saves its slides as PNGs.
   Carousels from before drafts were kept show their screenshots and offer to run again. */
const RENDER = () => (window.__auditRender ??= import("/audit/js/audit-render.js"));
/* What every slide picture is drawn with: the editor's own renderer (renderSlide in its bundle, the box, padding and
   line joins the editor draws and types with), loaded the first time a slide is drawn. The list's slides, the one a
   slide grows out of when it opens, and Download all draw with it, so none of them is a few px off the editor. It
   comes from audit-editor-draw.js, the renderer alone, built from the same commit as the editor (a third of its
   size); else from the whole editor bundle; only if neither loads does the older copy (audit-render.js) draw, so a
   slide still shows. That copy stays the source of the words' first placement (settle) and the Analysis lines
   (textLines). The JS alone: drawing needs no styles. */
const drawWith = (m) => (typeof m?.renderSlide === "function" ? m : null);
const DRAW = () => (window.__auditDraw ??= import("/audit/js/audit-editor-draw.js").then(drawWith, () => null)
  .then((m) => m || import("/audit/js/audit-editor.js").then(drawWith, () => null))
  .then((m) => m || (window.__auditDraw = null, RENDER())));
const drafts = {}; // "<handle>/<id>" -> the draft, once fetched
const shots = new Map(); // a slide's draft + width -> Promise<object URL>
const PH = 7; // grey slides a carousel starts with, the usual length

/* Drawing a slide takes the main thread ~13 ms, so the list's slides are drawn one per idle moment rather
   six at once: scrolling and animations keep their frames. The editor's large slide (1080) goes straight away. */
const idle = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 150 }) : setTimeout(ok, 16)));
/* A few at a time (RENDER_AT_ONCE), the slides on screen first: a page of twenty carousels (Remix) queues a hundred slides, and
   a card drawn again (a newer run) must not wait behind every card below it. A slide that takes longer than
   RENDER_MS is given up on (marked, and drawn again the next time its row is filled), so one that hangs (a font,
   a photo) can't hold up every slide after it. */
const RENDER_MS = 25e3;
const renderQ = [];
/* Three drawn side by side: a slide takes ~150 ms from start to finish, but most of that is waiting (its photo
   decoded, its fonts), not the main thread, so three at a time draw about twice as many a second. */
const RENDER_AT_ONCE = 3;
let rendering = 0;
const slideOnScreen = (el) => {
  if (!el?.isConnected) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > -200 && r.top < innerHeight + 200;
};
function renderSoon(draft, i, width, fig) {
  if (width >= 1080) return DRAW().then((r) => r.renderSlide(draft, i, width));
  return new Promise((ok, no) => {
    renderQ.push({ draft, i, width, fig, ok, no });
    renderPump();
  });
}
async function renderPump() {
  if (rendering >= RENDER_AT_ONCE) return;
  rendering++;
  try {
    while (renderQ.length) {
      await idle();
      // Another of the pumps may have taken the last slide while this one waited.
      if (!renderQ.length) break;
      const at = Math.max(0, renderQ.findIndex((x) => slideOnScreen(x.fig)));
      const [x] = renderQ.splice(at, 1);
      let timer;
      try {
        const r = await DRAW();
        x.ok(await Promise.race([r.renderSlide(smallPhotos(x.draft, x.i), x.i, x.width), new Promise((_, no) => (timer = setTimeout(() => no(new Error("slide took too long")), RENDER_MS)))]));
      } catch (e) {
        x.no(e);
      } finally {
        clearTimeout(timer);
      }
    }
  } finally {
    rendering--;
  }
}
/* A list slide is drawn 540 wide, so it is drawn from an 800px copy of its photo rather than the original
   (often 1-2 MB). Only the address changes: the renderer keys faces and subjects by path, which stays the same. */
const smallPhoto = (u) => (typeof u === "string" && THUMBABLE.test(u) ? `${u}?w=800` : u);
function smallPhotos(draft, i) {
  const sl = draft.slides[i];
  if (!sl?.photoUri || !THUMBABLE.test(sl.photoUri)) return draft;
  const slides = draft.slides.slice();
  slides[i] = { ...sl, photoUri: smallPhoto(sl.photoUri) };
  return { ...draft, slides };
}
function slideUrl(draft, i, width = 540, fig) {
  const key = `${width}|${draft.aspectRatio || ""}|${JSON.stringify(draft.slides[i])}`;
  /* Still waiting to be drawn: it is drawn for the slide asking now (a card drawn again has new figures). */
  const waiting = renderQ.find((x) => x.key === key);
  if (waiting && fig) waiting.fig = fig;
  if (!shots.has(key)) {
    const job = renderSoon(draft, i, width, fig);
    const queued = renderQ[renderQ.length - 1];
    if (queued && !queued.key && width < 1080) queued.key = key;
    // A slide that couldn't be drawn isn't kept: the next time its row is filled, it is tried again.
    shots.set(key, job.then((b) => URL.createObjectURL(b), (e) => { shots.delete(key); throw e; }));
    if (shots.size > 500) {
      const [k, v] = shots.entries().next().value;
      shots.delete(k);
      v.then((u) => setTimeout(() => URL.revokeObjectURL(u), 3e4), () => {});
    }
  }
  return shots.get(key);
}
const jobKey = (j) => `${j.handle}/${j.id}`;
/* A cloud carousel comes with its words not yet placed (nothing in the cloud can measure text): the
   editor's own placement runs here, once its fonts are in, then it draws like any other. */
async function placed(d) {
  if (!d?.slides || !d.cloud || d.cloud.placed) return d;
  const r = await RENDER();
  const out = await r.settle(d, d.cloud.place, d.cloud.subjects || []);
  return { ...out, cloud: { ...d.cloud, placed: true } };
}
/* A carousel's draft, kept once it is in. A load that fails isn't kept: the next ask tries again, so one slow
   answer (the Remix page asks for twenty at once) can't leave a carousel in the picture view for the visit. */
async function draftOf(j) {
  const k = jobKey(j);
  if (k in drafts) return drafts[k];
  if (!j.carousel) return (drafts[k] = null);
  const path = `${j.handle}/gens/${j.id}/carousel.json`;
  const raw = (await getJson(path).catch(() => null)) ?? (await getJson(path).catch(() => null));
  const d = await placed(raw);
  if (!d?.slides) return null;
  if (raw && raw !== d) storedOf.set(d, raw);
  return (drafts[k] = d);
}

/* ---------- Saved slide pictures (src/lib/server/feed-pictures.js) ----------
   A finished carousel's slides are kept as WebPs, 540 wide, drawn once by the editor's renderer; the list shows those
   and draws nothing. A carousel without them (new, edited, or drawn by an older renderer) is drawn here as before,
   and once its row has every slide, the drawn slides are saved for next time. */
const PIC_W = 540;
const storedOf = new WeakMap(); // a placed cloud draft -> the draft as stored, whose hash names its pictures
const picSaving = new Set();
let picR = null; // the editor bundle this page loaded: a tab left open across an upload keeps saving under the old one
const hex16 = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
/* Where slide i's saved picture is: R2 through its worker with this creator's read token, or the store through /audit/files. */
function picUrl(j, i) {
  const f = j.feed, a = state.gens?.feed || {}, key = `${j.handle}/gens/${j.id}/feed/${f.v}/${i}.webp`;
  if (f.s === "r2") return a.base && a.tokens?.[j.handle] ? `${a.base}/${key}?t=${a.tokens[j.handle]}` : null;
  return F + key;
}
/* A slide's four corner colours (12 hex digits) as a soft stand-in while its picture comes (audit.css, .sl.pic). */
function picBlur(c) {
  if (!/^[0-9a-f]{12}$/.test(c || "")) return "";
  const [a, b, d, e] = c.match(/.../g).map((x) => `#${x}`);
  return `--ph:linear-gradient(to right,${a},${b}) top/100% 50% no-repeat,linear-gradient(to right,${d},${e}) bottom/100% 50% no-repeat`;
}
/* A carousel kept only as its draft, with no pictures yet: grey slides hold its row's shape until it is drawn. */
const phSlides = (n) => Array.from({ length: n }, (_, i) => `<figure class="sl lv ph" data-i="${i}"><img alt="" decoding="async"></figure>`).join("");
const picsOk = (j) => !!j.feed?.n && Array.from({ length: j.feed.n }, (_, i) => picUrl(j, i)).every(Boolean);
const picSlides = (j) => Array.from({ length: j.feed.n }, (_, i) => `<figure class="sl lv pic" data-i="${i}" style="${picBlur(j.feed.c?.[i])}"><img alt="" decoding="async" data-pic="${esc(picUrl(j, i))}">${slideCount(i, j.feed.n)}</figure>`).join("");
/* The pictures load three screens ahead of the scroll. */
const picNear = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    picNear.unobserve(e.target);
    for (const img of $$("img[data-pic]", e.target)) if (!img.getAttribute("src")) img.src = img.dataset.pic;
  }
}, { rootMargin: "300% 0px" });
/* Pictures drawn by an older renderer (most uploads of the editor change no pixel, so they stay shown): a row that
   stays on screen for 1.5 s is drawn again by the current one, and its new pictures saved. */
const dwell = new Map();
const picDwell = new IntersectionObserver((es) => {
  for (const e of es) {
    clearTimeout(dwell.get(e.target));
    if (!e.isIntersecting) continue;
    dwell.set(e.target, setTimeout(() => {
      picDwell.unobserve(e.target);
      const j = jobOf(e.target.dataset.h, e.target.dataset.job);
      if (j?.feed?.old) draftOf(j).then((d) => d?.slides && e.target.isConnected && fillRail($(".rail", e.target), d, false));
    }, 1500));
  }
}, { threshold: 0.6 });
/* A picture that doesn't come: the row is drawn from its draft instead. */
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.pic) return;
  const row = img.closest(".mj-row[data-job]"), j = row && jobOf(row.dataset.h, row.dataset.job);
  delete img.dataset.pic;
  if (!j?.carousel || row.dataset.picFailed) return;
  row.dataset.picFailed = "1";
  draftOf(j).then((d) => d?.slides && fillRail($(".rail", row), d, false));
}, true);
/* Save a row's drawn slides as its pictures, when they are of its current draft and drawn by the editor's renderer. */
async function savePics(j, draft, urls) {
  const r = (picR ??= state.gens?.feed?.r ?? null);
  if (!r || !j?.carousel || !draft?.slides || urls.length !== draft.slides.length) return;
  if ((await DRAW()) === (await RENDER())) return; // drawn by the older copy: not the editor's slides
  const src = await hex16(JSON.stringify(storedOf.get(draft) ?? draft));
  const v = `${src}-${r}`;
  const k = `${jobKey(j)}|${v}`;
  if (j.feed?.v === v || picSaving.has(k)) return;
  picSaving.add(k);
  try {
    const shots = [];
    for (const u of urls) shots.push(await webpOf(u));
    if (shots.some((s) => s.blob.type !== "image/webp")) return; // a browser that can't write WebP
    const form = new FormData();
    for (const [name, val] of Object.entries({ handle: j.handle, id: j.id, src, r, colors: JSON.stringify(shots.map((s) => s.color)) })) form.set(name, val);
    shots.forEach((s, i) => form.set(`s${i}`, s.blob, `${i}.webp`));
    const res = await fetch("/audit/feed", { method: "POST", body: form });
    const out = res.ok ? await res.json() : null;
    if (!out?.v) picSaving.delete(k); // refused (the draft moved on): the next draw tries again
    // Edited meanwhile: these are of the draft before, and the row is drawn from the new one.
    else if (drafts[jobKey(j)] === draft) j.feed = { v: out.v, n: shots.length, c: shots.map((s) => s.color), s: state.gens?.feed?.base ? "r2" : "blob" };
  } catch {
    picSaving.delete(k); // tried again the next time the row is drawn
  }
}
/* A drawn slide (a PNG at 540) as a WebP, and its four corner colours. */
async function webpOf(url) {
  const bmp = await createImageBitmap(await (await fetch(url)).blob());
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  c.getContext("2d").drawImage(bmp, 0, 0);
  const t = new OffscreenCanvas(2, 2), tc = t.getContext("2d");
  tc.drawImage(bmp, 0, 0, 2, 2);
  const px = tc.getImageData(0, 0, 2, 2).data;
  const color = [0, 1, 2, 3].map((p) => [0, 1, 2].map((ch) => Math.round(px[p * 4 + ch] / 17).toString(16)).join("")).join("");
  bmp.close?.();
  return { blob: await c.convertToBlob({ type: "image/webp", quality: 0.82 }), color };
}

/* Fill a rail with a draft's slides; while it is still being written, grey slides stand for the rest. */
function fillRail(rail, draft, writing) {
  const n = draft?.slides?.length || 0;
  const want = writing ? Math.max(PH, n + 1) : n;
  const figs = $$("figure", rail);
  for (let i = figs.length; i < want; i++) {
    rail.insertAdjacentHTML("beforeend", `<figure class="sl lv ph" data-i="${i}"><img alt="" decoding="async"></figure>`);
    if (figs.length) slideAdded(rail.lastElementChild);
  }
  $$("figure", rail).slice(want).forEach((f) => f.remove());
  // Numbered once it's whole: while it's being written, how many slides it will have isn't known yet.
  countSlides(rail, writing ? 0 : n);
  const row = !writing && rail.closest(".mj-row[data-job]");
  const urls = [];
  for (let i = 0; i < n; i++) {
    const fig = $$("figure", rail)[i];
    urls.push(slideUrl(draft, i, PIC_W, fig));
    urls[i].then((u) => {
      const img = $("img", fig);
      if (img.getAttribute("src") === u) return;
      img.onload = () => { if (fig.classList.contains("ph")) slideArrived(fig); fig.classList.remove("ph", "bad"); };
      // The drawn slide replaces the saved picture's thumbnails (srcset would win over src).
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      delete img.dataset.full;
      delete img.dataset.pic;
      img.src = u;
    }, () => fig.classList.add("bad"));
  }
  if (row) Promise.all(urls).then((us) => savePics(jobOf(row.dataset.h, row.dataset.job), draft, us), () => {});
}

/* ---------- Rows ---------- */
const SB_ICON = {
  open: `<svg viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  zip: `<svg viewBox="0 0 16 16"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  note: `<svg viewBox="0 0 16 16"><path d="M2.75 3.75a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7l-2.75 2.5v-2.5h-.5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  remove: `<svg viewBox="0 0 16 16"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.55 8.5h5.9l.55-8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  again: `<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
const iconBtn = (act, icon, label) => `<button type="button" class="ib" data-act="${act}" aria-label="${label}" title="${label}">${SB_ICON[icon]}</button>`;
function genRow(j, fresh, who) {
  const g = state.grades?.[gradeKey(j)];
  const shots = picsOk(j) ? picSlides(j) : !j.slides.length && j.carousel ? phSlides(6) : j.slides.map((f, i) => `<figure class="sl lv" data-i="${i}"><img loading="lazy" decoding="async" src="${esc(src(`${j.handle}/gens/${j.id}/${f}`))}" alt="">${slideCount(i, j.slides.length)}</figure>`).join("");
  return `<article class="mj-row ${fresh ? "fresh" : ""}" data-job="${esc(j.id)}" data-h="${esc(j.handle)}" data-flip-id="${rowFid(j.handle, j.id)}">
    <div class="mj-s rail" data-act="open">${shots}</div>
    <aside class="mj-m">${who ? whoTag(j.handle) : ""}<p class="mj-p">${esc(cap1(j.prompt))}</p>${reelLink(j)}
      <div class="mj-x">${g?.grade ? `<span class="mj-g">${g.grade}/5</span>` : ""}${(() => { const v = versionAt(madeAt(j)); return v ? `<a class="mj-ver" href="/slides/internal/changelog#v${esc(v)}" title="Made on engine v${esc(v)}${clName(v) ? `, ${esc(clName(v))}` : ""}">v${esc(v)}${clName(v) ? `<span>${esc(clName(v))}</span>` : ""}</a>` : ""; })()}${j.carousel ? "" : `<span class="mj-baked" title="Made before drafts were kept: its slides are pictures">Pictures</span>`}<span class="sp"></span>${iconBtn("feedback", "note", "Leave feedback").replace("<button", '<button aria-expanded="false"')}${iconBtn("open", "open", "Open")}${iconBtn("zip", "zip", "Download slides as PNGs")}${iconBtn("again", "again", j.carousel ? "Run again" : "Run again as a live carousel")}<i class="mj-x-sep"></i>${iconBtn("remove", "remove", "Remove from Jobs")}</div>
      ${reviewSlot(j)}${fbHtml()}${notesHtml(j)}
    </aside></article>`;
}
/* Whose carousel a row is, on the Jobs page where every creator's share one list. */
const whoTag = (h) => `<a class="mj-who" href="${esc(pathOf(h, "sandbox"))}">${avatarImg(h)}<span>${esc(nameOf(h))}</span></a>`;
/* The creator the sandbox rows are for: one on their Sandbox page, every creator (null) on Jobs. */
const scopeH = () => (state.tab === "jobs" ? null : cur?.h);
/* A request that didn't finish stays an hour, on every page and from either sandbox, and goes at once when it
   is dismissed (kept on this device); an old failure is noise, not news. */
const FAIL_TTL = 36e5;
const dismissed = (() => { try { return new Set(JSON.parse(localStorage.getItem("carousel:dismissed") || "[]")); } catch { return new Set(); } })();
function dismissFail(id) {
  dismissed.add(id);
  try { localStorage.setItem("carousel:dismissed", JSON.stringify([...dismissed].slice(-200))); } catch {}
}
const staleFail = (q) => q.status === "failed" && (dismissed.has(q.id) || !(Date.now() - Date.parse(q.endedAt || q.at) < FAIL_TTL));
const inScope = (q, h = scopeH()) => (h ? q.handle === h : true) && !staleFail(q);
/* Why a request stopped, for the hover: the first line of the error, short. The row itself only says it didn't finish. */
const failWhy = (q) => (String(q.error || "").split("\n").find((l) => l.trim()) || "The sandbox stopped").trim().slice(0, 160);
/* The Mac sandbox's own requests, in the order its runner takes them (src/lib/audit/queue-order.js, the same rule):
   a prompt typed on this page before anything a script queued, then a batch re-run (`redo`) after the rest, oldest first. */
const onMac = (q) => q.engine !== "cloud";
const macOnline = () => !!state.mac && Date.now() - Date.parse(state.mac.at) < 9e4;
const isManual = (q) => q?.source === "manual";
const takeOrder = (a, b) => isManual(b) - isManual(a) || !!a.redo - !!b.redo || (a.at || "").localeCompare(b.at || "");
const macWaiting = () => state.queue.filter((q) => onMac(q) && q.status === "queued").sort(takeOrder);
function macQueued(q) {
  if (!macOnline()) return "Queued on the Mac · its sandbox is offline";
  const n = macWaiting().findIndex((w) => w.id === q.id) + 1, max = state.mac.max;
  return `Queued on the Mac · ${n > 1 ? `${n - 1} ahead` : "next"}${max ? `, it writes ${max} at a time` : ""}`;
}
/* What the Mac has, for the status line beside the cloud's: nothing when it has no requests. */
function macLine() {
  const run = state.queue.filter((q) => onMac(q) && q.status === "running").length, wait = macWaiting().length;
  if (!run && !wait) return "";
  return ` · Mac: ${[run && `${run} writing`, wait && `${wait} waiting`].filter(Boolean).join(", ")}${macOnline() ? "" : " (offline)"}`;
}
/* A creator the cloud is still studying: their requests wait and run once the study lands. */
const studying = (h) => `${esc(nameOf(h))} is still being studied. Carousels will be ready once that's done.`;
/* The requests drawn as rows. On Create (audit-feed.js): every creator's, under the page's filters, a finished one
   keeping its row until its carousel is in the list. On a creator's Sandbox: theirs, until they finish. */
const inList = (q) => !!jobOf(q.handle, q.jobId);
function pendingOf(h) {
  if (h || state.tab !== "jobs") return state.queue.filter((q) => inScope(q, h) && q.status !== "done").sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  return feedRows(state.queue, { has: inList, keep: (q) => inScope(q, h) && feedMatch(q, cf, (x) => versionAt(Date.parse(x.at) || 0)) });
}
/* Asked for and not back yet: grey slides at once, then the carousel as Stanley writes it. */
function pendingRows(h) {
  return pendingOf(h).map((q) => {
    const st = q.status === "done" ? "Finishing" : q.status === "running" ? runningLine(q) : q.status === "waiting" ? studying(q.handle) : q.engine === "cloud" ? "Waiting for a free worker" : macQueued(q);
    const steps = q.status === "running" ? stepsHtml(q) : "";
    // A failed request is one quiet line, not a row of empty slides: what was asked, that it didn't finish
    // (why, on hover), Try again, and × to put it away.
    if (q.status === "failed") return `<article class="mj-row pend failed" data-q="${esc(q.id)}" data-st="failed" data-flip-id="${fid(`q-${q.id}`)}"><p class="mj-fail">${h ? "" : `<span class="mj-fail-who">${esc(nameOf(q.handle))}</span>`}<b>${esc(cap1(q.prompt))}</b><span class="mj-fail-st" title="${esc(failWhy(q))}">Couldn't finish this one</span><span class="sp"></span><button type="button" class="mj-fail-b" data-qa="again">Try again</button><button type="button" class="mj-fail-x" data-qa="dismiss" aria-label="Dismiss" title="Dismiss"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></p></article>`;
    return `<article class="mj-row pend ${esc(q.status)}" data-q="${esc(q.id)}" data-st="${esc(q.status)}" data-flip-id="${fid(`q-${q.id}`)}"${q.plan ? ' data-plan="1"' : ""}><div class="mj-s rail">${Array.from({ length: q.plan?.slides || PH }, (_, i) => phSlide(i)).join("")}</div>
      <aside class="mj-m">${h ? "" : whoTag(q.handle)}<p class="mj-p">${esc(cap1(q.prompt))}</p>${q.plan ? angleHtml(q) : ""}${steps}<div class="mj-x"><span class="mj-st">${st}</span></div>${q.status === "running" ? `<div class="mj-eta"><i style="--p:${etaPart(q).toFixed(3)}"></i></div>` : ""}</aside></article>`;
  }).join("");
}
/* How long a carousel takes, from the runs already done: the time until Stanley's first draft
   (planning) and the whole run. Recent requests give both; older carousels give only the whole. */
const midSecs = (xs) => median(xs.filter((x) => x > 0)) || 0;
function typical() {
  const done = state.queue.filter((q) => q.status === "done" && q.startedAt && q.endedAt);
  const total = midSecs(done.map((q) => (Date.parse(q.endedAt) - Date.parse(q.startedAt)) / 1000)) || midSecs((state.gens?.jobs || []).map((j) => Number(j.seconds))) || 150;
  const plan = midSecs(done.map((q) => (q.liveAt ? (Date.parse(q.liveAt) - Date.parse(q.startedAt)) / 1000 : 0))) || Math.round(total * 0.6);
  return { total, plan };
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const elapsed = (q) => Math.max(0, (Date.now() - Date.parse(q.startedAt || q.at)) / 1000);
/* What a request is doing now, in a few words: the step it is on. */
const stageOf = (q) => stepsOf(q).find((s) => s.st === "now")?.label || "Finishing";
/* Under a running row's steps: how long it has run, and about how long is left by the runs before it. */
function runningLine(q) {
  const t = elapsed(q), left = Math.max(0, typical().total - t);
  return `${clock(t)}${left > 5 ? ` · about ${Math.ceil(left / 60)} min left` : " · finishing"}`;
}

/* ---------- The making of a carousel, step by step ----------
   A running row lists what its run has done and is doing, from what the run itself reports, nothing staged:
   the wait for a worker (asked → startedAt); the plan (startedAt → liveAt, when its first slide was written);
   each slide as the writer finishes it (the board's count, and the slide's own words from live.json); then
   the checks. A run that reports its stages as it goes (`stages`: for each step finished, the seconds from
   the run's start, as the cloud engine times them for run.json) shows each of those, timed, in its place;
   until runs do, the checks are one line still to come, and nothing claims to know when writing ended. */
const STAGE_DONE = { plan: "Planned the angle", context: "Gathered their photos and facts", write: "Wrote the slides", check: "Read it back for sense and facts", revise: "Revised the argument", gate: "Held each line to their facts", restamp: "Reshaped the slides", reread: "Read the final words again", lines: "Rewrote the lines it flagged", polish: "Polished the words", "layout-cut": "Trimmed to fit the layout", save: "Saved" };
/* What comes after a stage, where the engine always takes the same next one; after the checks it varies, so it says so. */
const STAGE_NEXT = { plan: "Gathering their photos and facts", context: "Writing", write: "Reading it back", "layout-cut": "Saving" };
const liveDraft = {}; // request id -> its newest live draft, for the words of the slide just written
/* A slide's headline: its biggest line of words. */
function headline(sl) {
  const t = (sl?.textItems || []).filter((x) => String(x.text || "").trim());
  if (!t.length) return "";
  const size = (x) => Number(x.textStyle?.fontSize) || 0;
  return String(t.reduce((a, b) => (size(b) > size(a) ? b : a)).text).replace(/\s+/g, " ").trim();
}
const secsBetween = (a, b) => Math.max(0, ((b ? Date.parse(b) : Date.now()) - Date.parse(a)) / 1000);
/* The newest slide written, in its own words: "Slide 5 · 4. Finish with flashcards". */
function lastWritten(q) {
  const d = liveDraft[q.id], n = d?.slides?.length || 0;
  const words = n ? headline(d.slides[n - 1]) : "";
  return words ? `Slide ${n} · ${words}` : "";
}
function stepsOf(q) {
  if (q.status === "queued") return [{ k: "wait", st: "now", label: q.engine === "cloud" ? "Waiting for a cloud worker" : macQueued(q), t: elapsed(q) }];
  if (q.status === "waiting") return [{ k: "wait", st: "now", label: "Waiting for their study", t: elapsed(q) }];
  const out = [], start = q.startedAt || q.at, written = q.slides || 0;
  if (q.startedAt && secsBetween(q.at, q.startedAt) >= 3) out.push({ k: "wait", st: "done", label: "Waited for a worker", t: secsBetween(q.at, q.startedAt) });
  const writing = { k: "write", st: "now", label: written ? `Writing slide ${written + 1}` : "Writing the slides", detail: lastWritten(q) };
  const stages = q.stages && typeof q.stages === "object" ? Object.entries(q.stages).filter(([, v]) => Number.isFinite(+v)).sort((a, b) => a[1] - b[1]) : [];
  if (stages.length) {
    let prev = 0;
    for (const [k, v] of stages) {
      out.push({ k, st: "done", label: STAGE_DONE[k] || k, t: v - prev, ...(k === "write" && written ? { detail: plural(written, "slide") } : {}) });
      prev = +v;
    }
    const last = stages.at(-1)[0];
    if (last === "save") return out;
    const t = Math.max(0, elapsed(q) - prev);
    out.push(last === "context" ? { ...writing, t } : { k: `after-${last}`, st: "now", label: STAGE_NEXT[last] || "Checking and polishing", t });
    return out;
  }
  if (!q.live && !q.plan) {
    out.push({ k: "plan", st: "now", label: "Planning", t: elapsed(q), detail: `Usually about ${clock(typical().plan)} until the first slide` });
  } else {
    out.push({ k: "plan", st: "done", label: q.plan ? `Planned ${plural(q.plan.slides, "slide")}` : "Planned the carousel", t: q.liveAt ? secsBetween(start, q.liveAt) : null, title: "From the start until its first slide was written" });
    out.push({ ...writing, t: q.liveAt ? secsBetween(q.liveAt) : null });
  }
  out.push({ k: "check", st: "next", label: "Check and polish" });
  return out;
}
const STEP_TICK = `<svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const stepHtml = (s) => `<li class="mj-step" data-k="${esc(s.k)}" data-st="${s.st}"${s.title ? ` title="${esc(s.title)}"` : ""}><span class="mj-step-i" aria-hidden="true">${s.st === "done" ? STEP_TICK : ""}</span><span class="mj-step-l">${esc(s.label)}</span><span class="mj-step-t">${s.t != null ? clock(s.t) : ""}</span><span class="mj-step-d">${esc(s.detail || "")}</span></li>`;
const stepsHtml = (q) => `<ol class="mj-steps" aria-label="What it is doing">${stepsOf(q).map(stepHtml).join("")}</ol>`;
/* Brought up to date each second and whenever the run reports: times and words change in place; a step that
   finishes turns into a tick and the one after it comes in under it. One thing moves at a time (the step that
   is new, or the words of the slide just written), in 200ms, and nothing waits for it. */
function stepsTick(row, q) {
  const box = row && $(".mj-steps", row);
  if (!box) return;
  const steps = stepsOf(q), lis = $$(".mj-step", box);
  const same = lis.length === steps.length && steps.every((s, i) => lis[i].dataset.k === s.k && lis[i].dataset.st === s.st);
  if (!same) {
    const was = new Map(lis.map((li) => [li.dataset.k, li.dataset.st]));
    box.innerHTML = steps.map(stepHtml).join("");
    for (const li of $$(".mj-step", box)) {
      const before = was.get(li.dataset.k);
      if (before === li.dataset.st) continue;
      if (!before) stepIn(li);
      else if (li.dataset.st === "done") stepIn($(".mj-step-i", li), true);
      else stepIn($(".mj-step-l", li));
    }
    return;
  }
  steps.forEach((s, i) => {
    const li = lis[i], d = $(".mj-step-d", li), l = $(".mj-step-l", li);
    if (l.textContent !== s.label) l.textContent = s.label;
    $(".mj-step-t", li).textContent = s.t != null ? clock(s.t) : "";
    if (d.textContent !== (s.detail || "")) {
      d.textContent = s.detail || "";
      if (s.detail) stepIn(d);
    }
  });
}
/* A step, or a part of one, arriving: it fades up from just below (a tick grows a little into place). Reduced motion: it fades. */
function stepIn(el, tick) {
  if (!el?.animate) return;
  const from = RM ? { opacity: 0 } : tick ? { opacity: 0, transform: "scale(.6)" } : { opacity: 0, transform: "translateY(4px)" };
  el.animate([from, { opacity: 1, transform: "none" }], { duration: RM ? 160 : 200, easing: "cubic-bezier(.23, 1, .32, 1)" });
}
/* How far along: slides written out of the usual count once they are coming, else time against the usual run. */
const etaPart = (q) => Math.min(0.97, Math.max(q.slides ? q.slides / PH : 0, elapsed(q) / typical().total));
setInterval(() => { if ((state.tab === "jobs" || state.view === "sandbox") && state.queue.some((q) => inScope(q) && (q.status === "running" || q.status === "queued"))) sandboxPending(); }, 1000);

/* The draft each request's rail was last drawn from, and which rail: a page redrawn in place has new rails, which
   are drawn again from the same draft instead of staying grey until the next one comes. */
const liveSeen = {};
function drawLive(q) {
  const rail = $(`[data-q="${CSS.escape(q.id)}"] .rail`);
  const seen = liveSeen[q.id];
  if (!rail || !q.live || (seen?.live === q.live && seen.rail === rail)) return;
  liveSeen[q.id] = { live: q.live, rail };
  getJson(`${q.handle}/gens/${q.jobId}/live.json`).then(placed).then((d) => {
    if (!d?.slides) return;
    liveDraft[q.id] = d;
    stepsTick(rail.closest(".mj-row"), q);
    return assemble(q, rail, d);
  }).catch(() => {});
}

/* ---------- A carousel being assembled, as in the editor, from what the run has really done ----------
   Nothing here is staged: each beat is a change the runner reported. The plan lands (the rail takes its
   slide count, the angle shows under the prompt), then each new draft is compared with the one shown,
   slide by slide: a photo that was picked drops into its slide, and each line Stanley wrote or moved
   appears where it was placed, in the editor's selection frame for a moment. Every layer is the editor's
   own renderer; when a beat ends the slide is one picture again. A newer draft that comes mid-beat stacks
   on top and plays from there, so nothing waits and nothing jumps. */
const phSlide = (i) => `<figure class="sl lv ph" data-i="${i}"><img alt=""></figure>`;
const angleHtml = (q) => `<p class="mj-angle">${esc(q.plan.claim)}</p>`;
/* A strong ease-out, as cubic-bezier(.23, 1, .32, 1) reads: every beat starts at once and settles. */
const asmEase = (t) => 1 - Math.pow(1 - t, 3.2);

/* The rail holds `want` slides: empty ones come in at the end, empty extras go. Slides with something on them stay. */
function railSlots(rail, want, animate) {
  const figs = $$("figure", rail);
  const added = [];
  for (let i = figs.length; i < want; i++) {
    rail.insertAdjacentHTML("beforeend", phSlide(i));
    added.push(rail.lastElementChild);
  }
  const extra = figs.slice(want).filter((f) => f.classList.contains("ph") && !$(".asm", f));
  if (!animate || RM) {
    extra.forEach((f) => f.remove());
    return;
  }
  // The new ones arrive as one short wave, gaps shrinking; the empties that aren't needed leave together.
  added.forEach((f, k) => gsap.fromTo(f, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.22, ease: asmEase, delay: Math.min(0.12, 0.05 * Math.sqrt(k)), clearProps: "opacity,transform" }));
  extra.forEach((f) => gsap.to(f, { opacity: 0, scale: 0.96, duration: 0.16, ease: asmEase, onComplete: () => f.remove() }));
}

/* The plan arriving: the slide count it set, and its angle under the prompt. */
function planIn(row, q) {
  if (!q.plan || row.dataset.plan) return;
  row.dataset.plan = "1";
  const rail = $(".rail", row);
  const drawn = $$("figure", rail).filter((f) => $(".asm", f)).length;
  railSlots(rail, Math.max(q.plan.slides, drawn), true);
  $(".mj-p", row)?.insertAdjacentHTML("afterend", angleHtml(q));
  const a = $(".mj-angle", row);
  if (a && !RM) gsap.fromTo(a, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.24, ease: asmEase, clearProps: "opacity,transform" });
}

/* What a slide shows, to tell a new draft from the last: its photo, and each line with its look and place. */
const asmShown = {}; // "<request id>:<slide>" -> { photo, texts: Map(id -> key) }
const asmGen = new WeakMap(); // figure -> the newest beat started on it
const lineKey = (t) => JSON.stringify([t.text, t.textStyle, t.transform]);
const linesOf = (sl) => new Map((sl.textItems || []).filter((t) => String(t.text || "").trim()).map((t) => [t.id, lineKey(t)]));
const withLines = (draft, i, keep) => ({ ...draft, slides: draft.slides.map((s, j) => (j === i ? { ...s, textItems: (s.textItems || []).filter((t) => keep(t)) } : s)) });

function asmLayer(box, url, clip) {
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  img.src = url;
  if (clip) img.style.clipPath = clip;
  box.append(img);
  return img;
}
const insetOf = (b, pad = 0.015) => `inset(${Math.max(0, (b.cy - b.h / 2 - pad) * 100)}% ${Math.max(0, (1 - b.cx - b.w / 2 - pad) * 100)}% ${Math.max(0, (1 - b.cy - b.h / 2 - pad) * 100)}% ${Math.max(0, (b.cx - b.w / 2 - pad) * 100)}%)`;

async function assemble(q, rail, draft) {
  const n = draft.slides.length;
  railSlots(rail, Math.max(q.plan?.slides || 0, n, q.plan ? 0 : Math.max(PH, n + 1)), true);
  const figs = $$("figure", rail);
  let lead = -1;
  const beats = [];
  for (let i = 0; i < n; i++) {
    const fig = figs[i], sl = draft.slides[i], key = `${q.id}:${i}`;
    const was = asmShown[key];
    const photo = sl.photoUri || "";
    const lines = linesOf(sl);
    if (!was && !photo && !lines.size) continue; // a slide not started yet stays an empty slot
    const fresh = !$(".asm", fig); // a slide the page hasn't drawn yet (or a redrawn row)
    const photoNew = !was || was.photo !== photo;
    const newLines = [...lines].filter(([id, k]) => was?.texts.get(id) !== k).map(([id]) => id);
    const gone = was ? [...was.texts.keys()].some((id) => !lines.has(id)) : false;
    if (!fresh && !photoNew && !newLines.length && !gone) continue;
    asmShown[key] = { photo, texts: lines };
    // A row drawn again (another request changed) shows what it already showed, still.
    beats.push({ fig, i, still: fresh && was && !photoNew && !newLines.length && !gone, photoNew, newLines });
    lead = i;
  }
  if (!beats.length) return;
  // Each new line is revealed and framed on the box the slide was drawn with (the editor's renderer, as the slide was).
  const D = await DRAW(), R = typeof D.textBoxes === "function" ? D : await RENDER();
  for (const b of beats) {
    const { fig, i } = b;
    const keep = new Set(b.newLines);
    const [full, base] = await Promise.all([slideUrl(draft, i), b.still || !keep.size ? null : slideUrl(withLines(draft, i, (t) => !keep.has(t.id)), i)]).catch(() => [null, null]);
    if (!full || !fig.isConnected) continue;
    const gen = (asmGen.get(fig) || 0) + 1;
    asmGen.set(fig, gen);
    let box = $(".asm", fig);
    if (!box) {
      fig.insertAdjacentHTML("afterbegin", `<div class="asm"></div>`);
      box = $(".asm", fig);
    }
    fig.classList.remove("ph");
    const tweens = [];
    const collapse = () => {
      if (asmGen.get(fig) !== gen) return; // a newer beat owns the slide now
      const last = asmLayer(box, full);
      [...box.children].forEach((c) => c !== last && c.tagName === "IMG" && c.remove());
    };
    if (b.still || RM) {
      // Reduced motion: each change simply appears, the slide as it now is.
      if (RM && !b.still) tweens.push(gsap.fromTo(asmLayer(box, full), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }));
      else asmLayer(box, full);
    } else {
      // The photo is the lead: it drops into its slide, the slide's other lines riding on it.
      const under = base || full;
      if (b.photoNew) tweens.push(gsap.fromTo(asmLayer(box, under), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.24, ease: asmEase }));
      else if (base) tweens.push(gsap.fromTo(asmLayer(box, base), { opacity: 0 }, { opacity: 1, duration: 0.14, ease: asmEase }));
      // Each new line lands where it was placed, just after its photo, with the editor's selection frame on it.
      const at = b.photoNew ? 0.1 : 0;
      const frames = R.textBoxes(draft, i);
      b.newLines.forEach((id, k) => {
        const f = frames.find((x) => x.id === id);
        if (!f) return;
        const delay = at + 0.06 * Math.sqrt(k);
        tweens.push(gsap.fromTo(asmLayer(box, full, insetOf(f)), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: asmEase, delay }));
        const sel = document.createElement("i");
        sel.className = "asm-sel";
        Object.assign(sel.style, { left: `${(f.cx - f.w / 2) * 100}%`, top: `${(f.cy - f.h / 2) * 100}%`, width: `${f.w * 100}%`, height: `${f.h * 100}%` });
        box.append(sel);
        gsap.timeline({ delay, onComplete: () => sel.remove() })
          .fromTo(sel, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: asmEase })
          .to(sel, { opacity: 0, duration: 0.18, ease: asmEase }, "+=0.6");
      });
    }
    if (tweens.length) Promise.all(tweens.map((t) => t.then())).then(collapse);
    else collapse();
  }
  // The slide being worked on is the selected one, as in the editor's filmstrip, and kept in view.
  figs.forEach((f, i) => f.classList.toggle("at", i === lead));
  const fig = figs[lead];
  // Not while someone is looking along it: a pointer on it, or a finger that swiped it in the last few seconds (audit-mobile.js).
  if (fig && !rail.matches(":hover") && !(Date.now() - (+rail.dataset.touched || 0) < 5000)) {
    // Only as far as it takes: the slides already written stay in sight beside it. (Scrolled to put it first, the
    // rail showed that one slide and grey slots after it, as if the slides before had gone: Rana's, Dec 22.)
    const r = fig.getBoundingClientRect(), box = rail.getBoundingClientRect();
    const dx = r.left < box.left ? r.left - box.left - 8 : r.right > box.right ? r.right - box.right + 8 : 0;
    if (dx) rail.scrollTo({ left: rail.scrollLeft + dx, behavior: RM ? "auto" : "smooth" });
  }
}
function sandboxPending() {
  const box = $("#mj-pending");
  if (!box) return;
  const mine = pendingOf(scopeH());
  const rows = $$("[data-q]", box);
  $("#mj-runner") && ($("#mj-runner").innerHTML = runnerLine());
  if (!(rows.length === mine.length && mine.every((q) => rows.some((r) => r.dataset.q === q.id && r.dataset.st === q.status)))) {
    // A row that stays (its status changed: running to finishing, say) keeps its slides as drawn and where its
    // strip was scrolled, instead of starting again from grey at the first slide.
    const kept = new Map(rows.filter((r) => mine.some((q) => q.id === r.dataset.q)).map((r) => { const rail = $(".rail", r); return [r.dataset.q, [rail, rail?.scrollLeft || 0]]; }));
    flipAround(() => {
      box.innerHTML = pendingRows(scopeH());
      for (const [id, [rail, x]] of kept) {
        const to = rail && $(`[data-q="${CSS.escape(id)}"] .rail`, box);
        if (to) railKeep(to, rail, x);
      }
    });
    for (const q of mine) if (!kept.get(q.id)?.[0]?.isConnected) delete liveSeen[q.id];
  }
  for (const q of mine) {
    const row = $(`[data-q="${CSS.escape(q.id)}"]`, box);
    const st = $(".mj-st", row);
    if (st && q.status === "running") st.textContent = runningLine(q);
    if (q.status === "running") stepsTick(row, q);
    const bar = $(".mj-eta i", row);
    if (bar) bar.style.setProperty("--p", etaPart(q).toFixed(3));
    planIn(row, q);
    drawLive(q);
  }
  runsTick();
}
/* Rows with a draft redraw from it as they scroll into view, so edits show and nothing is a stale picture. */
const rowSeen = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    rowSeen.unobserve(e.target);
    const j = jobOf(e.target.dataset.h, e.target.dataset.job);
    // Saved pictures are shown as they are. Drawn by an older renderer, they are drawn again and saved anew, but only
    // once the row has been looked at for a moment (picDwell): scrolling past draws nothing.
    if (j?.carousel && !picsOk(j)) draftOf(j).then((d) => d?.slides && fillRail($(".rail", e.target), d, false));
    else if (j?.feed?.old) picDwell.observe(e.target);
    if (j) loadReview(e.target, j);
  }
}, { rootMargin: "400px" });
function sandboxRowsAfter() {
  for (const r of $$(".mj-row[data-job]")) {
    rowSeen.observe(r);
    if ($("img[data-pic]", r)) picNear.observe(r);
  }
  for (const q of state.queue) if (inScope(q)) drawLive(q);
  const i = $("#mj-in");
  if (i) grow(i);
}
const jobOf = (h, id) => (state.gens?.jobs || []).find((j) => j.handle === h && j.id === id);

/* ---------- Prompt box: Enter (or ⌘/Ctrl+Enter) sends, Shift+Enter is a new line ---------- */
/* Grows with what's typed, without a jump. The textarea takes its new height at once, so its text never scrolls
   inside it while it grows (that scroll, then the box catching up, was the jitter); the box around it (.mj-grow)
   eases to that height, clipping the line that is arriving, and the composer's foot rides down with it. The
   transition retargets from wherever it is, so typing fast never restarts it. Past its max-height it scrolls. */
const grow = (t) => {
  const box = t.parentElement?.classList.contains("mj-grow") ? t.parentElement : null;
  const max = parseFloat(getComputedStyle(t).maxHeight) || 200;
  t.style.height = "auto";
  const to = Math.min(t.scrollHeight, max);
  t.style.height = `${to}px`;
  t.style.overflowY = t.scrollHeight > max ? "auto" : "hidden";
  if (box) {
    box.style.height = `${t.offsetHeight}px`;
    box.scrollTop = 0; // where overflow: clip isn't supported, the box can still have been scrolled to the caret
  }
};
document.addEventListener("input", (e) => e.target.id === "mj-in" && grow(e.target));
/* A wider or narrower composer wraps the words again, so its height is measured again. */
addEventListener("resize", () => { const t = $("#mj-in"); if (t) grow(t); });
document.addEventListener("keydown", (e) => {
  // A held Enter repeats: only a fresh press sends (one that picked an idea pill moves here still held down).
  if (e.target.id !== "mj-in" || e.key !== "Enter" || e.shiftKey || e.isComposing || e.repeat) return;
  e.preventDefault();
  $("#mj-form").requestSubmit();
});

/* Why the cloud said no, in words. */
const REFUSED = {
  "daily-cap": "Today's spending cap is reached. It resets at midnight UTC.",
  "visitor-busy": "You already have carousels being written. Try again when one finishes.",
  "visitor-hourly": "That's the hourly limit for one visitor. Try again in a little while.",
  "queue-full": "The queue is full right now. Try again in a minute.",
  "no-profile": "This creator is still being studied. Carousels will be ready once that's done.",
  "in-progress": "This creator's profile isn't built yet, so no carousels can be made for them.",
  offline: "The generator didn't answer. Try again in a minute.",
};
function refused(reason, h) {
  const el = $("#mj-runner");
  if (!el) return;
  el.innerHTML = `<i class="dot warn"></i>${reason === "no-profile" && h ? studying(h) : esc(REFUSED[reason] || REFUSED.offline)}`;
  clearTimeout(refused.t);
  refused.t = setTimeout(() => (el.innerHTML = runnerLine()), 8000);
}
/* `series` is the one picked beside the prompt; without one the engine picks it from the prompt. */
async function ask(h, prompt, series) {
  /* A creator whose profile isn't built yet never gets a carousel; the server refuses it too. */
  if (isPending(h)) return refused("in-progress", h), null;
  const r = await fetch("/audit/queue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: h, prompt, ...(series ? { series } : {}) }) }).then(
    async (x) => (x.ok ? x.json() : { refused: (await x.json().catch(() => ({}))).reason || "offline" }),
    () => ({ refused: "offline" }),
  );
  if (r?.refused) refused(r.refused, h);
  if (!r?.id) return null;
  state.queue = [r, ...state.queue];
  sandboxPending();
  liveBadge();
  liveAsked();
  return r;
}

/* ---------- PNG zip ----------
   A carousel's slides as 1080x1350 PNGs in a zip, drawn as the viewer draws them: by the editor's own renderer at
   full size from the draft (or the copy given), else, for a run kept only as pictures, from its saved screenshots.
   The zip is fflate's (stored, not deflated: PNGs don't compress further), loaded the first time one is saved. */
const SLIDE_W = 1080, SLIDE_H = 1350;
const FFLATE = () => (window.__fflate ??= new Promise((ok, no) => {
  if (window.fflate) return ok(window.fflate);
  const fail = () => { window.__fflate = null; no(new Error("The zip library didn't load")); };
  document.head.append(Object.assign(document.createElement("script"), { src: "/audit/js/fflate.min.js", onload: () => (window.fflate ? ok(window.fflate) : fail()), onerror: fail }));
}));
/* A saved screenshot as a PNG the size of a slide, covering it as the slide's own picture does. */
async function shotPng(url) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`A slide's picture didn't load: ${url}`)); i.src = url; });
  const c = Object.assign(document.createElement("canvas"), { width: SLIDE_W, height: SLIDE_H });
  const s = Math.max(SLIDE_W / img.naturalWidth, SLIDE_H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
  c.getContext("2d").drawImage(img, (SLIDE_W - w) / 2, (SLIDE_H - h) / 2, w, h);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("A slide couldn't be saved"))), "image/png"));
}
/* The zip, its slides drawn one at a time; `progress(done, of)` hears of each. */
async function zipSlides(j, { deck, progress } = {}) {
  const d = deck?.slides ? deck : await draftOf(j);
  const n = d?.slides ? d.slides.length : j.slides.length;
  if (!n) throw new Error("This carousel has no slides to save");
  const lib = FFLATE(), files = {};
  for (let i = 0; i < n; i++) {
    progress?.(i, n);
    const b = d?.slides ? await DRAW().then((r) => r.renderSlide(d, i, SLIDE_W)) : await shotPng(src(`${j.handle}/gens/${j.id}/${j.slides[i]}`));
    files[`slide-${String(i + 1).padStart(2, "0")}.png`] = new Uint8Array(await b.arrayBuffer());
  }
  progress?.(n, n);
  return new Blob([(await lib).zipSync(files, { level: 0 })], { type: "application/zip" });
}
function saveBlob(blob, name) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
}
async function downloadZip(j, btn) {
  btn?.classList.add("busy");
  try {
    saveBlob(await zipSlides(j), `${j.handle}-${j.id}.zip`);
  } finally {
    btn?.classList.remove("busy");
  }
}

/* ---------- Motion for the summary: tiles settle in, figures count up; the folded analysis lays out when opened ---------- */
function summaryIn() {
  const tiles = $$(".sb .sb-t, .bento .tile");
  if (!tiles.length || RM) return;
  gsap.from(tiles, { opacity: 0, y: 12, scale: 0.985, duration: 0.5, ease: "expo.out", stagger: { each: 0.045, from: "start" }, clearProps: "opacity,transform" });
  for (const b of $$(".sb-num b, .sb-place b")) {
    const m = b.textContent.match(/^(-?\d+(?:\.\d+)?)(%?)$/);
    if (!m) continue;
    const to = Number(m[1]), dp = (m[1].split(".")[1] || "").length, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.1, ease: "power3.out", delay: 0.15, onUpdate: () => (b.textContent = `${o.v.toFixed(dp)}${m[2]}`) });
  }
}
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d.matches?.("details.more") || !d.open) return;
  afterDeep();
  gsap.from(d.children[1] ? [...d.children].slice(1) : [], { opacity: 0, y: 10, duration: T(0.5), ease: "expo.out", stagger: T(0.03) });
}, true);

/* ---------- Jobs: every creator's sandbox carousels in one list, as on Midjourney ----------
   The filters first, then one prompt bar with a creator picker; then what is running, queued or didn't finish,
   each in its own row at the top of the list, the carousel filling in slide by slide as Stanley writes it (a
   chip in the page's top bar says how far each is and scrolls to it, audit-create.js); then the newest finished
   carousels, each marked with whose it is. */
const madeAt = (j) => (typeof j.createdAt === "number" ? j.createdAt : Date.parse(j.createdAt) || 0);
const SANDBOX_CREATORS = () => CREATORS.filter((h) => !REELS.includes(h) && !isPending(h));
function jobsView() {
  const done = (state.gens?.jobs || []).filter((j) => !j.status || j.status === "done");
  const kept = done.filter(cfMatch);
  const jobs = kept.sort((a, b) => madeAt(b) - madeAt(a)).slice(0, 60);
  const groups = [];
  for (const j of jobs) {
    const day = DAY(j.createdAt);
    (groups.at(-1)?.[0] === day ? groups.at(-1)[1] : groups[groups.push([day, []]) - 1][1]).push(j);
  }
  const pick = SANDBOX_CREATORS().includes(state.jobsFor) ? state.jobsFor : "jayhoovy";
  return `<section class="wide sbx jobs${cf.ov ? " ov-on" : ""}${lvGrid ? " lv-grid" : ""}">
    <form class="mj-bar" id="mj-form" autocomplete="off">
      <div class="mj-grow"><textarea id="mj-in" name="prompt" rows="1" maxlength="600" placeholder="What should they post about?" aria-label="Prompt"></textarea></div>
      <div class="mj-foot">${creatorPicker(pick, SANDBOX_CREATORS())}${seriesPick(pick)}<span class="sp"></span><kbd>↵</kbd>
      <button type="submit" class="mj-go" aria-label="Generate"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    </form>
    <div class="mj-under">${ideasHtml(pick)}</div>
    ${done.length ? cfBar(done, kept.length) : ""}
    <div id="mj-pending" class="mj-live" role="region" aria-label="Being made">${pendingRows(null)}</div>
    ${done.length && !kept.length ? cfNone() : ""}
    ${groups.map(([day, js]) => `<h3 class="mj-day" data-toc data-toc-title="${esc(day)}" data-flip-id="${fid(`d-${day}`)}">${esc(day)}</h3>${js.map((j) => genRow(j, false, true)).join("")}`).join("")}
  </section>`;
}
function jobsAfter() {
  sandboxRowsAfter();
  ideasFor($("#mj-h")?.value);
  ovWatch();
  runsTick();
  // A picture seen before is shown at once on a redraw; only a first arrival fades up.
  for (const img of $$('.mj-row[data-job] .mj-s img')) if (img.complete || jobsSeen.has(img.currentSrc || img.src)) img.classList.add("in");
}
/* Slides fade up as their pictures arrive, instead of popping into the grey; so does every thumbnail on the page. */
const jobsSeen = new Set();
const jobsShown = (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !(img.dataset.full || img.closest('.mj-row[data-job] .mj-s'))) return;
  jobsSeen.add(img.currentSrc || img.src);
  img.classList.add("in");
};
document.addEventListener("load", jobsShown, true);
document.addEventListener("error", jobsShown, true);
/* While Jobs is open: the queue keeps its rows live, and a carousel that finishes becomes its finished row where it
   stands. The list is asked for again when one finishes, and on every tick while a finished one isn't in it yet. */
async function jobsPoll(prevQ) {
  const shown = new Set($$("#mj-pending [data-q]").map((r) => r.dataset.q));
  const fresh = state.queue.filter((x) => x.status === "done" && prevQ.find((y) => y.id === x.id)?.status !== "done");
  const holding = state.queue.some((q) => shown.has(q.id) && feedHolding(q, inList));
  if (fresh.length || holding) {
    const [gens] = await Promise.all([getJson("_gens/state.json"), loadJobEdits()]);
    if (gens) { state.gens = gens; applyJobEdits(); }
    if (state.tab !== "jobs") return;
  }
  const over = feedHandoffs(state.queue, shown, inList);
  if (over.length) return jobsHandoff(over);
  // One that finished without a row here (the filters hid it while it ran) still joins the list.
  if (fresh.some((q) => !shown.has(q.id) && inList(q))) return jobsRedraw();
  // Compares before it redraws: a row held past its time goes, and nothing else moves.
  sandboxPending();
}
/* The hand-off: the row that was filling in takes the finished carousel's id, so the list is drawn again around it
   and it glides to its place (the top of the list, as the newest); its slides go with it as they were drawn, so
   nothing goes grey and comes back. The finished draft then draws over them as the row comes into view. */
function jobsHandoff(over) {
  const carry = [];
  for (const q of over) {
    const row = $(`#mj-pending [data-q="${CSS.escape(q.id)}"]`);
    if (!row) continue;
    const id = rowFid(q.handle, q.jobId);
    row.dataset.flipId = id;
    const rail = $(".rail", row);
    if (rail && $(".asm img", rail)) carry.push([id, rail, rail.scrollLeft]);
    delete liveSeen[q.id];
  }
  flipAround(() => {
    draw(true, true);
    for (const [id, rail, x] of carry) {
      const to = $(`.mj-row[data-job][data-flip-id="${CSS.escape(id)}"] .rail`);
      if (!to) continue;
      railKeep(to, railDone(rail), x);
      // Landed, it turns back to its cover, as every finished row shows it, unless someone is looking along it.
      if (!RM && rail.scrollLeft > 0) gsap.to(rail, { scrollTo: { x: 0 }, duration: 0.6, ease: "power2.inOut", delay: 0.5, onStart() { if (rail.matches(":hover") || Date.now() - (+rail.dataset.touched || 0) < 5000) this.kill(); } });
    }
  });
}
/* Puts a rail drawn before in the place of a new one, scrolled to `x`, where it was before the redraw took it out
   (out of the page an element's scroll reads 0, so it is read before). */
function railKeep(to, rail, x) {
  to.replaceWith(rail);
  rail.scrollLeft = x;
}
/* A rail written live, made a finished row's: each slide keeps the picture it last showed as its own, and the
   assembly layers (styled only inside a row being made) go. */
function railDone(rail) {
  rail.dataset.act = "open";
  for (const fig of $$("figure", rail)) {
    const top = $$(".asm img", fig).at(-1), img = $(":scope > img", fig);
    if (top && img) {
      img.src = top.src;
      img.classList.add("in");
      fig.classList.remove("ph");
    }
    $(".asm", fig)?.remove();
    fig.classList.remove("at");
  }
  return rail;
}

/* A failed request's own two buttons: Try again asks for it once more; × puts it away. */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-qa]");
  const row = b?.closest(".mj-row.failed[data-q]");
  if (!row) return;
  const q = state.queue.find((x) => x.id === row.dataset.q);
  if (!q) return;
  if (b.dataset.qa === "dismiss") { dismissFail(q.id); return sandboxPending(); }
  // Tried again, the new request takes its place; refused (the sandbox offline), it stays, and the runner line says why.
  b.disabled = true;
  ask(q.handle, q.prompt, q.series).then((r) => { b.disabled = false; if (r) { dismissFail(q.id); sandboxPending(); } });
});
