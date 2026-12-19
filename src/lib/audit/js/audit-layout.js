/* Overlay on a Jobs carousel: the measured overlay the creator pages draw over their own slides (text blocks by
   role, type size, line height, faces), drawn over Stanley's slide and over the creator's own slide from the same
   place in a carousel, side by side, so what the engine took from their carousels can be checked by eye.
   Stanley's lines are measured by the editor's own renderer (audit-render.js textLines) from the live draft; the
   creator's come from analysis.json. The subject band is the one the words were placed around (the run's
   layout.json, or a cloud carousel's own subjects); the dashed frame is where their words sit, measured by
   analyze.ts (analysis.json placement), on both sides. */
const lay = { j: null, i: 0, k: 0, layouts: {} };
const LAY_W = 1080;

/* The run's subjects and the frame it was handed (generate.ts writes layout.json beside carousel.json). */
const layoutOf = (j) => (lay.layouts[jobKey(j)] ??= getJson(`${j.handle}/gens/${j.id}/layout.json`).catch(() => null));

/* Their slide from the same place in a carousel (cover, a middle slide, the last), from their most recent posts. */
function theirSlide(h, i, n) {
  const A = state.deep?.[h];
  if (!A?.fits || !A.posts) return null;
  const at = (p) => (i === 0 ? p.slides[0] : i === n - 1 ? p.slides[p.slides.length - 1] : p.slides[Math.min(i, p.slides.length - 2)]);
  const files = sortedPosts(A).map(([, p]) => p).filter((p) => p.slides?.length > 2).map(at).filter((f) => A.fits[f]?.lines?.length);
  return files.length ? files[lay.k % files.length] : null;
}

/* The numbers the overlay labels, for the line under the pair: the first block's size (the headline, when a slide
   has more than one), the rest's size and line height, and how wide the rest runs. */
function layNums(lines) {
  const blocks = blocksOf(lines);
  const head = blocks.length > 1 ? blocks[0].lines : [];
  const body = blocks.slice(blocks.length > 1 ? 1 : 0).flatMap((b) => b.lines);
  const xs = body.map((l) => geo(l));
  return {
    head: median(head.map((l) => l.sizePx1080)),
    body: median(body.map((l) => l.sizePx1080)),
    lh: median(body.map((l) => l.lineHeight)),
    width: xs.length ? Math.max(...xs.map((g) => g.x + g.w)) - Math.min(...xs.map((g) => g.x)) : null,
  };
}
const px = (v) => (v == null ? "–" : `${Math.round(v)}px`);
function layLine(ours, theirs, who) {
  const row = (label, a, b) => `<span><b>${label}</b> ${a} <i>vs</i> ${b}</span>`;
  return [
    row("Headline", px(ours.head), px(theirs.head)),
    row("Points", px(ours.body), px(theirs.body)),
    row("Line height", ours.lh?.toFixed(2) ?? "–", theirs.lh?.toFixed(2) ?? "–"),
    row("Block width", ours.width == null ? "–" : `${Math.round(ours.width * 100)}%`, theirs.width == null ? "–" : `${Math.round(theirs.width * 100)}%`),
  ].join("") + `<small>Stanley's slide first, then ${esc(who)}'s.</small>`;
}

async function layDraw() {
  const { j } = lay;
  const el = $("#cx .cx-lay");
  if (!j || !el || !cx.d?.slides) return;
  const d = cx.d, n = d.slides.length, i = Math.min(lay.i, n - 1);
  const A = state.deep?.[j.handle], file = theirSlide(j.handle, i, n);
  const layout = await layoutOf(j);
  const frame = A?.placement?.frame || layout?.frame || null;
  const subjects = layout?.subjects || d.cloud?.subjects || [];
  const [r, url] = await Promise.all([RENDER(), slideUrl(d, i, LAY_W)]);
  const { lines, subject } = await r.textLines(d, i, subjects);
  if (lay.j !== j || lay.i !== i) return;
  const h = Math.round(LAY_W * r.aspect(d));
  const band = subject ? [{ x: 0.03, y: subject[0], w: 0.94, h: subject[1] - subject[0], label: "SUBJECT" }] : [];
  const ours = overlaySvg({ w: LAY_W, h, lines }, band, frame);
  const theirs = file ? overlaySvg(A.fits[file], state.faces?.[j.handle]?.[file.replace(/\.png$/, ".jpg")] || [], frame) : "";
  const who = nameOf(j.handle);
  el.innerHTML = `<div class="cx-lay-head">
      <button type="button" class="ib" data-lay="prev" aria-label="Previous slide">‹</button><span>Slide ${i + 1} of ${n}</span><button type="button" class="ib" data-lay="next" aria-label="Next slide">›</button>
      <span class="sp"></span>${file ? `<button type="button" class="pill" data-lay="other">Another of ${esc(who)}'s</button>` : ""}<button type="button" class="pill" data-lay="close">Close</button>
    </div>
    <div class="cx-lay-pair">
      <figure><div class="sl"><img alt="" src="${esc(url)}">${ours}</div><figcaption>Stanley</figcaption></figure>
      ${file ? `<figure><div class="sl"><img alt="" src="${esc(src(EXF(file, j.handle)))}">${theirs}</div><figcaption>${esc(who)}'s own</figcaption></figure>` : `<figure class="none"><p>No measured slides from ${esc(who)} yet.</p></figure>`}
    </div>
    <p class="cx-lay-nums">${layLine(layNums(lines), layNums(file ? A.fits[file].lines : []), who)}</p>`;
  /* The overlay draws itself in, as it does on the creator pages. */
  requestAnimationFrame(() => requestAnimationFrame(() => lay.j === j && el.classList.add("analysis")));
}

function layOpen() {
  const el = $("#cx");
  if (!el || !cx.j || !cx.d?.slides) return;
  let panel = $(".cx-lay", el);
  if (!panel) {
    el.insertAdjacentHTML("beforeend", `<div class="cx-lay" role="dialog" aria-label="Overlay"></div>`);
    panel = $(".cx-lay", el);
  }
  Object.assign(lay, { j: cx.j, i: (cx.ed ? cx.d.selectedSlideIndex : null) ?? cx.i ?? 0 });
  panel.classList.remove("analysis");
  panel.classList.add("on");
  layDraw();
}
function layClose() {
  lay.j = null;
  $("#cx .cx-lay")?.classList.remove("on", "analysis");
}
/* The button rides on the expanded view of any carousel with a draft (openCx adds it, closeCx takes the panel down).
   It switches the page-wide Overlay, so it reads as on or off rather than opening a panel. */
function layButton() {
  const el = $("#cx");
  if (!el || $(".cx-lay-btn", el)) return;
  el.insertAdjacentHTML("beforeend", `<button type="button" class="pill cx-lay-btn ov-t${cf.ov ? " on" : ""}" data-lay="toggle" aria-pressed="${cf.ov}">Overlay</button>`);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-lay]");
  if (!b || !b.closest("#cx")) return;
  const a = b.dataset.lay;
  // Overlay is one setting for every carousel (audit-create.js): turning it on or off here does it everywhere.
  if (a === "toggle") return setOverlayAll(!cf.ov);
  if (a === "close") return setOverlayAll(false);
  if (!lay.j || !cx.d?.slides) return;
  const n = cx.d.slides.length;
  if (a === "prev" || a === "next") lay.i = (lay.i + (a === "next" ? 1 : -1) + n) % n;
  if (a === "other") lay.k++;
  $("#cx .cx-lay")?.classList.remove("analysis");
  layDraw();
});
document.addEventListener("keydown", (e) => {
  if (!lay.j || !$("#cx .cx-lay.on")) return;
  if (e.key === "Escape") { e.stopImmediatePropagation(); setOverlayAll(false); }
}, true);
