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
/* Over the list, one quiet row: how many carousels are shown, then Filters and List / Grid at its right end. Filters
   opens one panel with a select per filter (each option with how many carousels it holds), Overlay, and Clear all.
   The panel stays open across the redraw a filter causes (cfOpen), so several can be set in a row. */
let cfOpen = false;
const CF_ICON = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 6h8M15 6h1.5M3.5 14h2M9 14h7.5"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="14" r="2"/></svg>`;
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
  const sel = (id, label, cur, opts) => `<label class="cf-f"><span>${label}</span><select class="cf-s${cur ? " on" : ""}" data-cf="${id}">${opts.map(([v, l, n]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(l)}${n != null ? ` (${n})` : ""}</option>`).join("")}</select></label>`;
  const on = [cf.who, cf.ver, cf.ser, cf.st].filter(Boolean).length;
  return `<div class="cf" id="cf">
    <span class="cf-sum">${shown.toLocaleString()} ${shown === 1 ? "carousel" : "carousels"}${on ? ` of ${all.length.toLocaleString()}` : ""}</span>
    <span class="sp"></span>
    <div class="cf-dd">
      <button type="button" class="cf-btn${on ? " on" : ""}" id="cf-btn" aria-expanded="${cfOpen}" aria-controls="cf-pop">${CF_ICON}<span>Filters</span>${on ? `<b class="cf-c">${on}</b>` : ""}</button>
      <div class="cf-pop${cfOpen ? " open" : ""}" id="cf-pop" role="group" aria-label="Filters and view settings">
        ${sel("who", "Creator", cf.who, [["", "All creators"], ...who.map((h) => [h, nameOf(h), count((j) => j.handle === h)])])}
        ${sel("ver", "Engine version", cf.ver, [["", "All versions"], ...vers.map((v) => [v, `v${v}${clName(v) ? ` ${clName(v)}` : ""}`, count((j) => cfVer(j) === v)])])}
        ${sers.size || cf.ser ? sel("ser", "Series", cf.ser, [["", "Any series"], ...[...sers].sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, serLabel(k), n])]) : ""}
        ${sel("st", "Status", cf.st, sts.map(([v, l]) => [v, l, v ? count(cfStatus[v]) : null]))}
        <label class="switch cf-ov" title="Overlay on every carousel here and in the full-screen view"><input type="checkbox" id="cf-ov"${cf.ov ? " checked" : ""}>Overlay</label>
        <div class="cf-foot"><span class="cf-n">${shown.toLocaleString()} of ${all.length.toLocaleString()}</span><button type="button" class="cf-x" data-cf-clear${on ? "" : " disabled"}>Clear all</button></div>
      </div>
    </div>
    <span class="lv-sw" role="group" aria-label="Layout">${LV.map(([id, label, path]) => `<button type="button" class="lv-b${(id === "grid") === lvGrid ? " on" : ""}" data-lv="${id}" aria-pressed="${(id === "grid") === lvGrid}" aria-label="${label}" title="${label}"><svg viewBox="0 0 20 20" aria-hidden="true">${path}</svg></button>`).join("")}</span>
  </div>`;
}
const pickerOpen = (el) => { try { return el.matches("select:open"); } catch { return false; } };
function cfToggle(open, { focus = false } = {}) {
  cfOpen = open;
  const btn = $("#cf-btn"), pop = $("#cf-pop");
  if (!btn || !pop) return;
  btn.setAttribute("aria-expanded", String(open));
  pop.classList.toggle("open", open);
  if (open && focus) $("select, input", pop)?.focus({ preventScroll: true });
  if (!open && focus) btn.focus({ preventScroll: true });
}
/* After a filter redraws the list, the panel is drawn open again; the control that was used keeps the focus. */
function cfRefocus(sel) {
  if (cfOpen) $(sel)?.focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("#cf-btn");
  if (b) return cfToggle(!cfOpen, { focus: !cfOpen && e.detail === 0 });
  if (cfOpen && !e.target.closest?.(".cf-dd")) cfToggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cfOpen && !pickerOpen(e.target)) { e.preventDefault(); cfToggle(false, { focus: true }); }
});
/* Tabbing out of the panel closes it, so it never covers the feed behind the focus. */
document.addEventListener("focusout", (e) => {
  if (!cfOpen || !e.target.closest?.(".cf-dd") || !e.relatedTarget) return;
  if (!e.relatedTarget.closest?.(".cf-dd")) cfToggle(false);
});
/* The list redraws on its own as carousels finish. A control in this row that had the focus is drawn anew, so the
   focus goes back to its new copy instead of falling to the page. A click elsewhere forgets it. */
let cfFocus = "";
const cfKey = (el) => (el.id === "cf-btn" ? "#cf-btn" : el.id === "cf-ov" ? "#cf-ov" : el.dataset?.cf ? `#cf-pop [data-cf="${el.dataset.cf}"]` : el.matches?.("[data-cf-clear]") ? "#cf-pop [data-cf-clear]" : el.dataset?.lv ? `.lv-sw [data-lv="${el.dataset.lv}"]` : "");
document.addEventListener("focusin", (e) => (cfFocus = e.target.closest?.("#cf") ? cfKey(e.target) : ""));
document.addEventListener("pointerdown", (e) => { if (!e.target.closest?.("#cf button, #cf select, #cf input, #cf label")) cfFocus = ""; }, true);
/* ---------- List or grid ----------
   List: each carousel as a strip of its slides with what was asked beside it. Grid: each carousel as its cover, many
   to a row. Remembered on this device. Switching is one layout move (FLIP): the covers in view glide from where
   they were to where they go, the rest of each strip and the words fade in once the covers have landed, and the
   carousel at the top of the window stays there. A second click mid-way turns around from where things are. */
const LV_KEY = "carousel:create-layout";
const LV = [
  ["list", "List", `<rect x="3" y="4" width="14" height="5" rx="1.5"/><rect x="3" y="11" width="14" height="5" rx="1.5"/>`],
  ["grid", "Grid", `<rect x="3" y="3" width="5.5" height="6" rx="1.3"/><rect x="11.5" y="3" width="5.5" height="6" rx="1.3"/><rect x="3" y="11" width="5.5" height="6" rx="1.3"/><rect x="11.5" y="11" width="5.5" height="6" rx="1.3"/>`],
];
let lvGrid = (() => { try { return localStorage.getItem(LV_KEY) === "grid"; } catch { return false; } })();
let lvTl = null;
function setLayout(grid) {
  const sec = $("#view .sbx.jobs");
  if (grid === lvGrid || !sec) return;
  lvGrid = grid;
  try { localStorage.setItem(LV_KEY, grid ? "grid" : "list"); } catch {}
  for (const b of $$("[data-lv]", sec)) { const on = (b.dataset.lv === "grid") === grid; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
  const rows = $$(":scope > .mj-row[data-job]", sec);
  /* What stays still: the switch itself while it is on screen (it is under the pointer), else the first carousel. */
  const sw = $(".lv-sw", sec), swr = sw?.getBoundingClientRect();
  const anchor = swr && swr.bottom > 0 && swr.top < innerHeight ? sw : rows.find((r) => r.getBoundingClientRect().bottom > 96);
  const covers = rows.filter(near).map((r) => $(".mj-s .sl", r)).filter(Boolean);
  const state0 = RM ? null : Flip.getState([...covers, ...$$(".mj-day", sec).filter(near)]);
  lvTl?.kill();
  const top0 = anchor?.getBoundingClientRect().top;
  sec.classList.toggle("lv-grid", grid);
  lvCovers();
  if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - top0);
  if (!state0) return;
  /* While the covers travel, each strip lets them out of its clip and holds the rest of its slides back. */
  sec.classList.add("lv-moving");
  lvTl = Flip.from(state0, {
    duration: MOTION.layout, ease: MOTION.ease, absolute: false, simple: true, prune: true,
    onComplete: () => {
      sec.classList.remove("lv-moving");
      if (!grid) gsap.fromTo($$(":scope > .mj-row[data-job]", sec).filter(near).flatMap((r) => $$(".mj-m, .mj-s .sl:not(:first-child)", r)), { opacity: 0 }, { opacity: 1, duration: MOTION.base, ease: "power1.out", clearProps: "opacity" });
    },
    onInterrupt: () => sec.classList.remove("lv-moving"),
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("#cf [data-lv]");
  if (b) setLayout(b.dataset.lv === "grid");
});
/* In Grid a carousel is only its cover, so the cover is the control: it takes the focus and opens on Enter or Space,
   as a click does. Rows that arrive later (a run finishing) get the same as they are added. */
const COVER_ATTRS = ["tabindex", "role", "aria-label"];
function lvCovers() {
  const sec = $("#view .sbx.jobs");
  if (!sec) return;
  for (const r of $$(":scope > .mj-row[data-job]", sec)) {
    const c = $(".mj-s .sl", r);
    if (!c || c.hasAttribute("tabindex") === lvGrid) continue;
    if (!lvGrid) { for (const a of COVER_ATTRS) c.removeAttribute(a); continue; }
    c.tabIndex = 0;
    c.setAttribute("role", "button");
    c.setAttribute("aria-label", `Open: ${($(".mj-p", r)?.textContent || "carousel").trim().slice(0, 120)}`);
  }
}
let lvWatch = 0;
new MutationObserver(() => {
  if (cfFocus && (!document.activeElement || document.activeElement === document.body)) $(cfFocus)?.focus({ preventScroll: true });
  if (lvGrid && !lvWatch) lvWatch = requestAnimationFrame(() => { lvWatch = 0; lvCovers(); });
}).observe($("#view") || document.body, { childList: true, subtree: true });
document.addEventListener("keydown", (e) => {
  if ((e.key !== "Enter" && e.key !== " ") || !e.target.matches?.(".lv-grid > .mj-row .mj-s .sl[role=button]")) return;
  e.preventDefault();
  e.target.click();
});

const cfNone = () => `<div class="cf-none"><p>No carousels match these filters.</p><button type="button" class="btn" data-cf-clear>Clear filters</button></div>`;
document.addEventListener("change", (e) => {
  const s = e.target.closest?.("#cf [data-cf]");
  if (s) {
    cf[s.dataset.cf] = s.value;
    // A series belongs to one creator: picking someone else lets it go.
    if (s.dataset.cf === "who" && cf.ser && cf.who && !cf.ser.startsWith(`${cf.who}/`)) cf.ser = "";
    cfSave();
    jobsRedraw();
    return cfRefocus(`#cf-pop [data-cf="${s.dataset.cf}"]`);
  }
  if (e.target.id === "cf-ov") setOverlayAll(e.target.checked);
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-cf-clear]")) return;
  Object.assign(cf, { who: "", ver: "", ser: "", st: "" });
  cfSave();
  jobsRedraw();
  cfRefocus("#cf-pop select");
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
   Every request not back yet has its own row at the top of the list (pendingRows in audit-sandbox.js), and a chip in
   the bar over the page, beside its name: whose it is (their picture, ringed by how far along it is), what was
   asked, and the step it is on. The chip is a summary of its row: it takes the page there. The bar never changes
   height, so the page under it never moves when one starts or finishes. A chip arrives where it lands (the others
   make room), and one that finishes leaves the row at once, fading where it was while the others close the gap. */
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
  b.innerHTML = thumbify(`<span class="run-av">${avatarImg(q.handle)}<svg class="run-ring" viewBox="0 0 34 34" aria-hidden="true"><circle class="run-tr" cx="17" cy="17" r="15.5"/><circle class="run-pr" cx="17" cy="17" r="15.5" pathLength="100"/></svg></span><span class="run-t"><span class="run-p"></span><span class="run-s"></span></span>`);
  return b;
}
function runFill(b, q) {
  if (!b) return;
  b.dataset.st = q.status;
  b.setAttribute("aria-label", `${nameOf(q.handle)}: ${cap1(q.prompt)}. ${runStage(q)}. Show it in the list`);
  b.title = cap1(q.prompt);
  const p = $(".run-p", b), s = $(".run-s", b), words = short(q.prompt, 34), stage = runStage(q);
  if (p.textContent !== words) p.textContent = words;
  if (s.textContent !== stage) s.textContent = stage;
  b.style.setProperty("--p", (runPart(q) * 100).toFixed(1));
}

/* Brought up to date on every tick of the queue: chips arrive, leave, and say what they are doing now. */
function runsTick() {
  const bar = $("#bar");
  if (!bar) return;
  let box = $("#runs");
  if (!box) {
    $(".bar-l", bar).insertAdjacentHTML("afterend", `<div id="runs" role="group" aria-label="Being made"></div>`);
    box = $("#runs");
  }
  /* The cloud's status sits at the bar's right end, in its own column: the chips stop before it, and it moves
     with nothing but the bar (not with the page, not over the sidebar sheet). */
  if (state.tab !== "jobs") $("#bar-st")?.remove(); // a creator's own sandbox draws its own status line
  else if (!$("#bar-st")) {
    box.insertAdjacentHTML("afterend", `<div id="bar-st"><span class="mj-runner" id="mj-runner" role="status"></span></div>`);
    $("#mj-runner").innerHTML = runnerLine();
  }
  const on = state.tab === "jobs";
  const list = on ? runList() : [];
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
}
/* Says whether the row runs past its edge, and which way, for its fade. */
function runEdge(box) {
  const over = box.scrollWidth > box.clientWidth + 1;
  box.classList.toggle("over", over);
  box.classList.toggle("end", over && box.scrollLeft + box.clientWidth >= box.scrollWidth - 1);
}
document.addEventListener("scroll", (e) => e.target.id === "runs" && runEdge(e.target), true);
addEventListener("resize", () => { const box = $("#runs"); if (box) runEdge(box); });

/* A chip takes the page to its row: scrolled to the middle of the screen, and lit for a moment so the eye finds
   it (the light fades; nothing moves). A row the filters hide says so, and offers to clear them. */
function runGo(id, cleared) {
  const row = $(`#mj-pending [data-q="${CSS.escape(id)}"]`);
  if (!row) {
    const q = state.queue.find((x) => x.id === id);
    if (cleared || !q || !$("#mj-pending") || feedMatch(q, cf, (x) => versionAt(Date.parse(x.at) || 0))) return;
    return toast("The filters hide this one", "Show it", () => {
      Object.assign(cf, { who: "", ver: "", ser: "", st: "" });
      cfSave();
      jobsRedraw();
      requestAnimationFrame(() => runGo(id, true));
    });
  }
  row.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
  row.classList.remove("lit");
  void row.offsetWidth; // the light starts again if it was still fading
  row.classList.add("lit");
  row.addEventListener("animationend", () => row.classList.remove("lit"), { once: true });
  // Keyboard focus goes with the eye, so Tab carries on from the row.
  row.tabIndex = -1;
  row.focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const chip = e.target.closest?.("#runs .run:not(.out)");
  if (chip) runGo(chip.dataset.run);
});
