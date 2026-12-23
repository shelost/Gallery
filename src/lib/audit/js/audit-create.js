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

/* ---------- What is being made, in the page's top bar ----------
   Every request not back yet is a chip in the bar over the page, beside its name: whose it is (their picture,
   ringed by how far along it is), what was asked, and the step it is on. The bar never changes height, so the
   page under it never moves when one starts or finishes. A chip opens that request's live view (the carousel
   filling in slide by slide, and its steps) in a panel under the bar; a request that didn't finish keeps its
   chip for an hour, its panel offering Try again. A chip arrives where it lands (the others make room), and one
   that finishes leaves the row at once, fading where it was while the others close the gap. */
const RUN_RANK = { running: 0, waiting: 1, queued: 2, failed: 3 };
function runList() {
  return state.queue
    .filter((q) => q.status in RUN_RANK && !staleFail(q))
    .sort((a, b) => RUN_RANK[a.status] - RUN_RANK[b.status] || (a.status === "queued" ? takeOrder(a, b) : (a.at || "").localeCompare(b.at || "")));
}
/* What a chip says under its prompt: the step it is on, and for how long. */
function runStage(q) {
  if (q.status === "failed") return "Couldn't finish";
  if (q.status === "waiting") return `Waiting for their study · ${clock(elapsed(q))}`;
  if (q.status === "queued") return `Queued · ${clock(elapsed(q))}`;
  return `${stageOf(q)} · ${clock(elapsed(q))}`;
}
/* How far round its ring is, from what the run reports: a little while it plans, then the slides written out of
   the slides planned (writing is most of a run), then most of the way once it is checking. */
function runPart(q) {
  if (q.status === "failed") return 1;
  if (q.status !== "running") return 0;
  if (q.stages?.write != null) return 0.92;
  const n = q.slides || 0;
  if (!n) return Math.min(0.12, (elapsed(q) / Math.max(1, typical().plan)) * 0.12);
  return 0.12 + 0.78 * (n / Math.max(q.plan?.slides || PH, n + 1));
}
function runChip(q) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "run";
  b.dataset.run = q.id;
  b.setAttribute("aria-controls", "run-pop");
  b.innerHTML = thumbify(`<span class="run-av">${avatarImg(q.handle)}<svg class="run-ring" viewBox="0 0 34 34" aria-hidden="true"><circle class="run-tr" cx="17" cy="17" r="15.5"/><circle class="run-pr" cx="17" cy="17" r="15.5" pathLength="100"/></svg></span><span class="run-t"><span class="run-p"></span><span class="run-s"></span></span>`);
  return b;
}
function runFill(b, q) {
  if (!b) return;
  b.dataset.st = q.status;
  b.setAttribute("aria-expanded", String(runSel === q.id));
  b.setAttribute("aria-label", `${nameOf(q.handle)}: ${cap1(q.prompt)}. ${runStage(q)}`);
  b.title = cap1(q.prompt);
  const p = $(".run-p", b), s = $(".run-s", b), words = short(q.prompt, 34), stage = runStage(q);
  if (p.textContent !== words) p.textContent = words;
  if (s.textContent !== stage) s.textContent = stage;
  b.style.setProperty("--p", (runPart(q) * 100).toFixed(1));
}
/* The panel a chip opens: Create's rows for what is being made, only the open one shown (pendingRows marks it). */
const runPop = () => `<div class="run-pop${runSel ? " on" : ""}" id="run-pop" role="region" aria-label="Live view"><div id="mj-pending">${pendingRows(null)}</div></div>`;

/* Brought up to date on every tick of the queue: chips arrive, leave, and say what they are doing now. */
function runsTick() {
  const bar = $("#bar");
  if (!bar) return;
  let box = $("#runs");
  if (!box) {
    $(".bar-l", bar).insertAdjacentHTML("afterend", `<div id="runs" role="group" aria-label="Being made"></div>`);
    box = $("#runs");
  }
  const on = state.tab === "jobs";
  const list = on ? runList() : [];
  // The open one gone (it finished, or was put away), its panel closes.
  if (runSel && !list.some((q) => q.id === runSel)) runShow(null);
  const animate = on && !RM && box.getClientRects().length > 0;
  const chips = $$(".run:not(.out)", box);
  const have = new Map(chips.map((el) => [el.dataset.run, el]));
  const same = chips.length === list.length && list.every((q, i) => chips[i].dataset.run === q.id);
  if (!same) {
    const was = new Map(chips.map((el) => [el, el.getBoundingClientRect().left]));
    const at = box.getBoundingClientRect();
    for (const el of chips) {
      if (list.some((q) => q.id === el.dataset.run)) continue;
      if (!animate) { el.remove(); continue; }
      // Out of the row at once, so the others close the gap while it fades where it was.
      const r = el.getBoundingClientRect();
      el.classList.add("out");
      Object.assign(el.style, { left: `${r.left - at.left + box.scrollLeft}px`, top: `${r.top - at.top}px`, width: `${r.width}px` });
      gsap.to(el, { opacity: 0, scale: 0.94, duration: 0.16, ease: "power2.in", onComplete: () => el.remove() });
    }
    const fresh = [];
    for (const q of list) {
      let el = have.get(q.id);
      if (!el) { el = runChip(q); fresh.push(el); }
      box.append(el);
    }
    if (animate) {
      for (const [el, x] of was) {
        if (!el.isConnected || el.classList.contains("out")) continue;
        const dx = x - el.getBoundingClientRect().left;
        if (Math.abs(dx) > 0.5) gsap.fromTo(el, { x: dx }, { x: 0, duration: 0.26, ease: "expo.out", overwrite: "auto", clearProps: "transform" });
      }
      fresh.forEach((el) => gsap.fromTo(el, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.24, ease: "expo.out", clearProps: "opacity,transform" }));
    }
  }
  for (const q of list) runFill($(`.run[data-run="${CSS.escape(q.id)}"]:not(.out)`, box), q);
  runEdge(box);
  if (runSel) runPlace();
}
/* Says whether the row runs past its edge, and which way, for its fade. */
function runEdge(box) {
  const over = box.scrollWidth > box.clientWidth + 1;
  box.classList.toggle("over", over);
  box.classList.toggle("end", over && box.scrollLeft + box.clientWidth >= box.scrollWidth - 1);
}
document.addEventListener("scroll", (e) => e.target.id === "runs" && runEdge(e.target), true);

/* Opens one request's live view under the bar (null closes it). Opening, the panel drops in from its chip in
   180ms; closing, it lifts away faster; from one chip to another, it moves under the new one, its content
   already swapped. */
function runShow(id) {
  const was = runSel;
  runSel = id;
  for (const b of $$("#runs .run")) b.setAttribute("aria-expanded", String(b.dataset.run === id));
  const pop = $("#run-pop");
  if (!pop) return;
  for (const r of $$("#mj-pending > .mj-row", pop)) r.classList.toggle("sel", r.dataset.q === id);
  gsap.killTweensOf(pop);
  if (!id) {
    if (!pop.classList.contains("on")) return;
    if (RM) return pop.classList.remove("on");
    return gsap.to(pop, { opacity: 0, y: -4, scale: 0.985, duration: 0.12, ease: "power2.in", onComplete: () => { pop.classList.remove("on"); gsap.set(pop, { clearProps: "opacity,transform" }); } });
  }
  pop.classList.add("on");
  const from = runPlace();
  // A rail written while it was hidden shows its newest slide now it is seen.
  const fig = $("#mj-pending > .sel .rail figure.at", pop);
  if (fig) { const rail = fig.parentElement; rail.scrollLeft = Math.max(0, fig.offsetLeft + fig.offsetWidth - rail.clientWidth + 8); }
  if (was) return gsap.set(pop, { clearProps: "opacity,transform" });
  if (RM) return gsap.fromTo(pop, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: "none", clearProps: "opacity" });
  gsap.fromTo(pop, { opacity: 0, y: -6, scale: 0.985, transformOrigin: `${from}px 0px` }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: "expo.out", clearProps: "opacity,transform" });
}
/* The panel sits under the bar, as wide as the page allows, under its chip where it can. Returns where the chip
   is across it, for the panel to grow out of. */
function runPlace() {
  const pop = $("#run-pop"), bar = $("#bar"), chip = runSel && $(`#runs .run[data-run="${CSS.escape(runSel)}"]:not(.out)`);
  if (!pop || !bar) return 24;
  // Within the page's column (the bar's width less a margin on a phone).
  const b = bar.getBoundingClientRect(), sec = innerWidth > 860 && $("#view .sbx.jobs")?.getBoundingClientRect();
  const lo = sec ? sec.left : b.left + 10, hi = sec ? sec.right : b.right - 10;
  const w = Math.min(1080, hi - lo);
  const c = chip?.getBoundingClientRect();
  const left = Math.max(lo, Math.min(c ? c.left - 8 : lo, hi - w));
  Object.assign(pop.style, { top: `${b.bottom + 6}px`, left: `${left}px`, width: `${w}px` });
  return c ? Math.max(0, c.left + c.width / 2 - left) : 24;
}
addEventListener("resize", () => {
  const box = $("#runs");
  if (box) runEdge(box);
  if (runSel) runPlace();
});
document.addEventListener("click", (e) => {
  const chip = e.target.closest?.("#runs .run:not(.out)");
  if (chip) return runShow(runSel === chip.dataset.run ? null : chip.dataset.run);
  // A click anywhere but the panel closes it (the viewer, and the dialogs it opens, are their own).
  if (runSel && !e.target.closest?.("#run-pop, #cx, #modal, #lb, #toast")) runShow(null);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !runSel || $("#cx.on")) return;
  const chip = $(`#runs .run[data-run="${CSS.escape(runSel)}"]`);
  runShow(null);
  chip?.focus({ preventScroll: true });
});
