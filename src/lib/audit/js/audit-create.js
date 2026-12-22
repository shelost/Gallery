/* Create: filters over the finished carousels (creator, engine version, series, status), and one Overlay for every carousel
   on the page and in the full-screen view. Both are remembered on this device.
   With Overlay on, each carousel with a draft gets the measured overlay the creator pages draw (text blocks by role,
   type size, line height, the subject band, the frame their words sit in), measured by the editor's own renderer
   from the draft as its row comes into view; the full-screen view opens on the side-by-side overlay
   (audit-layout.js). Turning it off anywhere turns it off everywhere. */

const CF_KEY = "carousel:create-filters", OV_KEY = "carousel:overlay";
const cf = (() => {
  const saved = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  let f = {};
  try { f = JSON.parse(saved(CF_KEY) || "{}") || {}; } catch {}
  return { who: f.who || "", ver: f.ver || "", ser: f.ser || "", st: f.st || "", ov: saved(OV_KEY) === "1" };
})();
const cfSave = () => { try { localStorage.setItem(CF_KEY, JSON.stringify({ who: cf.who, ver: cf.ver, ser: cf.ser, st: cf.st })); localStorage.setItem(OV_KEY, cf.ov ? "1" : "0"); } catch {} };

/* ---------- Filters ---------- */
const CF_STATUS = [["", "Any status"], ["graded", "Graded"], ["ungraded", "Not graded"], ["notes", "With notes"], ["live", "Editable"], ["pictures", "Pictures only"]];
const cfStatus = {
  graded: (j) => !!state.grades?.[gradeKey(j)]?.grade,
  ungraded: (j) => !state.grades?.[gradeKey(j)]?.grade,
  notes: (j) => !!j.feedback?.length,
  live: (j) => !!j.carousel,
  pictures: (j) => !j.carousel,
};
const cfVer = (j) => versionAt(madeAt(j));
/* The series a carousel was written in, as "<handle>/<series id>" (series ids are each creator's own). A run
   records it as an id or as {id, name}; runs from before series were recorded have none. */
const cfSerId = (j) => (typeof j.series === "string" ? j.series : j.series?.id) || "";
const cfSer = (j) => (cfSerId(j) ? `${j.handle}/${cfSerId(j)}` : "");
const cfSerName = (j) => j.series?.name || state.series?.[j.handle]?.find((s) => s.id === cfSerId(j))?.name || cfSerId(j);
const cfOn = () => !!(cf.who || cf.ver || cf.ser || cf.st);
function cfMatch(j) {
  return (!cf.who || j.handle === cf.who) && (!cf.ver || cfVer(j) === cf.ver) && (!cf.ser || cfSer(j) === cf.ser) && (!cf.st || !cfStatus[cf.st] || cfStatus[cf.st](j));
}
/* The bar over the list: a quiet select per filter, each option with how many carousels it holds, then Overlay. */
function cfBar(all, shown) {
  const count = (pred) => all.filter(pred).length;
  const who = [...new Set(all.map((j) => j.handle))].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const vers = clReleases().map((r) => r.version).filter((v) => all.some((j) => cfVer(j) === v));
  /* Series show once runs record them, for the creator picked (else everyone's, each with whose it is). */
  const sers = new Map();
  for (const j of all) if (cfSer(j) && (!cf.who || j.handle === cf.who)) sers.set(cfSer(j), (sers.get(cfSer(j)) || 0) + 1);
  const serLabel = (k) => { const j = all.find((x) => cfSer(x) === k); return cf.who ? cfSerName(j) : `${cfSerName(j)} · ${nameOf(j.handle)}`; };
  /* A status nobody's carousels have yet (no grades so far, say) isn't offered, unless it is the one picked. */
  const sts = CF_STATUS.filter(([v]) => !v || v === cf.st || count(cfStatus[v]));
  const sel = (id, label, cur, opts) => `<select class="cf-s${cur ? " on" : ""}" data-cf="${id}" aria-label="${label}">${opts.map(([v, l, n]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(l)}${n != null ? ` (${n})` : ""}</option>`).join("")}</select>`;
  return `<div class="cf" id="cf">
    ${sel("who", "Creator", cf.who, [["", "All creators"], ...who.map((h) => [h, nameOf(h), count((j) => j.handle === h)])])}
    ${sel("ver", "Engine version", cf.ver, [["", "All versions"], ...vers.map((v) => [v, `v${v}${clName(v) ? ` ${clName(v)}` : ""}`, count((j) => cfVer(j) === v)])])}
    ${sers.size || cf.ser ? sel("ser", "Series", cf.ser, [["", "Any series"], ...[...sers].sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, serLabel(k), n])]) : ""}
    ${sel("st", "Status", cf.st, sts.map(([v, l]) => [v, l, v ? count(cfStatus[v]) : null]))}
    ${cfOn() ? `<span class="cf-n">${shown} of ${all.length}</span><button type="button" class="cf-x" data-cf-clear>Clear</button>` : ""}
    <span class="sp"></span>
    <label class="switch cf-ov" title="Overlay on every carousel here and in the full-screen view"><input type="checkbox" id="cf-ov"${cf.ov ? " checked" : ""}>Overlay</label>
  </div>`;
}
const cfNone = () => `<div class="cf-none"><p>No carousels match these filters.</p><button type="button" class="btn" data-cf-clear>Clear filters</button></div>`;
document.addEventListener("change", (e) => {
  const s = e.target.closest?.("#cf [data-cf]");
  if (s) {
    cf[s.dataset.cf] = s.value;
    // A series belongs to one creator: picking someone else lets it go.
    if (s.dataset.cf === "who" && cf.ser && cf.who && !cf.ser.startsWith(`${cf.who}/`)) cf.ser = "";
    cfSave();
    return jobsRedraw();
  }
  if (e.target.id === "cf-ov") setOverlayAll(e.target.checked);
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-cf-clear]")) return;
  Object.assign(cf, { who: "", ver: "", ser: "", st: "" });
  cfSave();
  jobsRedraw();
});

/* A select's styled menu (audit-create.css) opens below it, or above when it doesn't fit below and does above, as
   the browser places it; it is told which just before it opens, so it grows out of the edge it is anchored to. */
function selectSide(e) {
  const s = e.target.closest?.(".cf-s, .mj-ser");
  if (!s || (e.type === "keydown" && !["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key))) return;
  const r = s.getBoundingClientRect(), h = Math.min(380, innerHeight * 0.6, s.options.length * 30 + 8) + 6;
  s.classList.toggle("up", innerHeight - r.bottom < h && r.top >= h);
}
document.addEventListener("pointerdown", selectSide, true);
document.addEventListener("keydown", selectSide, true);

/* ---------- One Overlay for every carousel ---------- */
/* Each draft's overlays, one per slide, measured once (an edited draft is a new object, so it is measured again).
   Measuring a slide takes the main thread like drawing one, so they wait their turn with the drawing. */
const ovMade = new WeakMap();
/* Its own turn-taking: the list's slide drawing became a queue of its own (audit-sandbox.js renderQ), and the
   shared chain this used was removed with it, so every measure threw and Overlay drew nothing. */
let ovChain = Promise.resolve();
function ovOf(j, d) {
  if (!ovMade.has(d)) ovMade.set(d, (async () => {
    const layout = await layoutOf(j);
    const frame = state.deep?.[j.handle]?.placement?.frame || layout?.frame || null;
    const subjects = layout?.subjects || d.cloud?.subjects || [];
    const r = await RENDER();
    const h = Math.round(LAY_W * r.aspect(d)), out = [];
    for (let i = 0; i < d.slides.length; i++) {
      const job = ovChain.then(idle).then(() => r.textLines(d, i, subjects));
      ovChain = job.catch(() => {});
      const { lines, subject } = await job;
      const band = subject ? [{ x: 0.03, y: subject[0], w: 0.94, h: subject[1] - subject[0], label: "SUBJECT" }] : [];
      out.push(overlaySvg({ w: LAY_W, h, lines }, band, frame));
    }
    return out;
  })().catch(() => null));
  return ovMade.get(d);
}
/* Lays a row's overlays over its slides. Drawn for the first time, they draw themselves in; laid again after the
   list redraws, they are simply there. fresh: measure again (the draft was edited). */
async function ovRow(row) {
  const j = jobOf(row.dataset.h, row.dataset.job);
  if (!j?.carousel || row.dataset.ov === "busy") return;
  row.dataset.ov = "busy";
  const d = await draftOf(j);
  const known = d?.slides && ovMade.has(d);
  const svgs = d?.slides ? await ovOf(j, d) : null;
  const rail = $(".rail", row);
  if (!svgs || !rail?.isConnected || !cf.ov) return delete row.dataset.ov;
  // A cloud run has no pictures of its own: its slides are drawn from the draft, so make sure they are there to lay over.
  if ($$("figure", rail).length < d.slides.length) fillRail(rail, d, false);
  if (known) rail.classList.add("analysis");
  $$("figure", rail).forEach((fig, i) => {
    $$(".ov, .scan", fig).forEach((x) => x.remove());
    if (svgs[i]) fig.insertAdjacentHTML("beforeend", known ? svgs[i].replace(/<i class="scan"[^>]*><\/i>/, "") : svgs[i]);
  });
  row.dataset.ov = "1";
  if (!known) requestAnimationFrame(() => requestAnimationFrame(() => cf.ov && rail.classList.add("analysis")));
}
/* Rows get their overlays as they come near the screen, while Overlay is on. */
const ovSeen = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    ovSeen.unobserve(e.target);
    if (cf.ov) ovRow(e.target);
  }
}, { rootMargin: "300px" });
const ovRows = () => $$("#view .sbx.jobs .mj-row[data-job]");
function ovWatch() {
  if (cf.ov) for (const r of ovRows()) if (!r.dataset.ov) ovSeen.observe(r);
}
/* Turns Overlay on or off for the list and the full-screen view at once, and remembers it. */
function setOverlayAll(on) {
  cf.ov = on;
  cfSave();
  $("#view .sbx.jobs")?.classList.toggle("ov-on", on);
  const sw = $("#cf-ov");
  if (sw) sw.checked = on;
  for (const b of $$('#cx [data-lay="toggle"]')) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
  /* Off, the overlays draw themselves out; on again, those already measured draw back in and the rest follow as they come into view. */
  for (const rail of $$("#view .sbx.jobs .mj-row[data-ov='1'] .rail")) {
    rail.classList.remove("analysis");
    if (on) requestAnimationFrame(() => requestAnimationFrame(() => cf.ov && rail.classList.add("analysis")));
  }
  ovWatch();
  if ($("#cx.on") && cx.j && cx.d?.slides) on ? layOpen() : layClose();
}
