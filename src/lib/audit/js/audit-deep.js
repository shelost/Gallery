/* Pieces of a creator's pages: where the words go, grades, the notes, and the live progress and sandbox queue. */
document.addEventListener("click", (e) => {
  const fit = e.target.closest("[data-fit]");
  if (fit && AN()) {
    modal("Fit it yourself", fitterHtml(AN()), fit, "wide");
    fitPick(FIT().file);
  }
  const g = e.target.closest("[data-grade]");
  if (g) gradeSet(g.dataset.key, +g.dataset.grade);
});

/* Where the words go: the same measures on the creator's slides and on Assembly's, side by side. */
const LAYOUT_ROWS = [
  ["Words a slide", "wordsPerSlide", ""],
  ["Blocks a slide", "blocksPerSlide", ""],
  ["Lines a block", "linesPerBlock", ""],
  ["Words a line", "wordsPerLine", ""],
  ["Heading size", "headingPx", "px"],
  ["Body size", "bodyPx", "px"],
  ["Block width", "blockWidth", "%"],
  ["Left margin", "marginLeft", "px"],
  ["Right margin", "marginRight", "px"],
  ["Top margin", "marginTop", "px"],
  ["Bottom margin", "marginBottom", "px"],
  ["Gap between blocks", "blockGap", "px"],
];
function layoutView(h) {
  const L = state.layouts?.[h];
  if (!L?.theirs) return "";
  const part = state.layoutPart || "middle";
  const a = L.theirs[part], b = L.ours?.[part];
  const fmt = (v, u) => (v ? `<b>${v[1]}${u}</b><small>${v[0]}–${v[2]}</small>` : "—");
  const off = (x, y) => (x && y && x[1] ? Math.abs(y[1] - x[1]) / Math.max(1, Math.abs(x[1])) : 0);
  const rows = LAYOUT_ROWS.map(([label, k, u]) => {
    const d = off(a?.[k], b?.[k]);
    return `<tr><td>${label}</td><td>${fmt(a?.[k], u)}</td><td class="${d > 0.25 ? "far" : d > 0.12 ? "near" : "ok"}">${fmt(b?.[k], u)}</td></tr>`;
  }).join("");
  const al = (x) => (x ? `${x.align.center}% centre · ${x.align.left}% left` : "—");
  const heat = (grid, label) => `<figure class="heat"><div class="heat-g" style="--c:${L.grid.cols}">${grid.flat().map((v) => `<i style="--v:${v}"></i>`).join("")}</div><figcaption>${label}</figcaption></figure>`;
  return `<section class="blk"><h3 id="layout" data-toc>Where the words go</h3>
    <p class="note">Every line read by OCR on ${L.theirs.slides} of ${esc(nameOf(h))}'s slides and ${L.ours?.slides || 0} of Assembly's, measured the same way. The small range is the middle half.</p>
    <div class="seg seg-sm" id="lay-part">${["cover", "middle", "last"].map((p) => `<button type="button" class="${p === part ? "on" : ""}" onclick="state.layoutPart='${p}';redrawLayout()">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}</div>
    <div class="lay" id="lay">
      <div class="heats">${heat(L.theirs.heat, esc(nameOf(h)))}${L.ours ? heat(L.ours.heat, "Assembly") : ""}</div>
      <table class="t lay-t"><tr><th></th><th>${esc(nameOf(h))}</th><th>Assembly</th></tr>${rows}
        <tr><td>Alignment</td><td>${al(a)}</td><td>${al(b)}</td></tr>
        <tr><td>Thirds</td><td>${a ? `${a.where.top} · ${a.where.middle} · ${a.where.bottom}%` : "—"}</td><td>${b ? `${b.where.top} · ${b.where.middle} · ${b.where.bottom}%` : "—"}</td></tr></table>
    </div></section>`;
}
function redrawLayout() {
  if (!$("#lay")) return;
  const tmp = document.createElement("div");
  tmp.innerHTML = thumbify(layoutView(cur.h));
  $("#lay-part").replaceWith($("#lay-part", tmp));
  $("#lay").replaceWith($("#lay", tmp));
  segMove($("#lay-part"), false);
  heatIn();
}
/* The heat cells fill in from the top, as a scan would. */
function heatIn() {
  for (const g of $$(".heat-g")) gsap.fromTo($$("i", g), { opacity: 0 }, { opacity: 1, duration: T(0.5), ease: "power2.out", stagger: { each: T(0.0035), from: "start" } });
}

/* Grades live beside the data; the page keeps a copy and saves each change. */
const gradeKey = (j) => `${j.handle}/${j.id}`;
async function gradesLoad() {
  state.grades = await fetch("/audit/grades", { cache: "no-store" }).then((r) => (r.ok ? r.json() : {}), () => ({}));
}
const gradeTimers = {};
function gradeSave(key) {
  clearTimeout(gradeTimers[key]);
  gradeTimers[key] = setTimeout(() => {
    const g = state.grades[key] || {};
    fetch("/audit/grades", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, grade: g.grade ?? null, note: g.note || "" }) });
  }, 500);
}
function gradeSet(key, n) {
  const g = (state.grades[key] ??= {});
  g.grade = g.grade === n ? null : n;
  for (const b of $$(`[data-grade][data-key="${CSS.escape(key)}"]`)) {
    const on = g.grade >= +b.dataset.grade;
    if (on !== b.classList.contains("on")) {
      b.classList.toggle("on", on);
      if (on) gsap.fromTo(b, { scale: 0.85 }, { scale: 1, duration: T(0.35), ease: "back.out(3)" });
    }
  }
  gradeSave(key);
}
document.addEventListener("input", (e) => {
  const t = e.target.closest(".gen-note");
  if (!t) return;
  (state.grades[t.dataset.key] ??= {}).note = t.value;
  gradeSave(t.dataset.key);
});

/* Notes: the full studies, to read rather than scan. */
function notesView(h) {
  const s = state.studies?.[h], im = state.imagesMd?.[h];
  if (!s && !im) return "";
  return `<section class="blk"><h3 id="notes" data-toc>Notes</h3>
    ${s ? `<details class="doc"><summary>The style study</summary><div class="md">${md(s.md)}</div></details>` : ""}
    ${im ? `<details class="doc"><summary>Photos and placement</summary><div class="md">${md(im)}</div></details>` : ""}</section>`;
}

/* Progress: the pipeline's steps for this creator, as the local runs report them. */
const STEPS = [["capture", "Capture"], ["read", "Read text"], ["fit", "Fit fonts"], ["detext", "Remove text"], ["layout", "Layout"], ["study", "Photo study"], ["generate", "Generate"], ["publish", "Publish"]];
const ago = (t) => {
  const s = Math.max(0, (Date.now() - Date.parse(t)) / 1000);
  return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : dateOf(t);
};
const running = (h) => Object.values(state.progress?.[h]?.steps || {}).some((s) => s.status === "running") || state.queue.some((q) => q.handle === h && (q.status === "queued" || q.status === "running"));
function progressView(h) {
  const run = state.progress?.[h];
  if (!run?.steps) return "";
  const steps = run.steps;
  const last = STEPS.reduce((n, [id], i) => (steps[id]?.status === "done" ? i : n), -1);
  const live = STEPS.find(([id]) => steps[id]?.status === "running");
  const lead = live ? `${live[1]}${steps[live[0]].note ? ` · ${esc(steps[live[0]].note)}` : ""}` : last === STEPS.length - 1 ? "Up to date" : "Idle";
  return `<div class="prog-h"><span class="prog-s ${live ? "on" : ""}">${live ? "Running" : "Pipeline"}</span><span>${lead}</span><span class="prog-t">${run.updatedAt ? `updated ${ago(run.updatedAt)}` : ""}</span></div>
    <ol class="prog-l" style="--done:${(last + 1) / STEPS.length}">${STEPS.map(([id, label]) => {
      const st = steps[id] || {};
      return `<li class="${st.status || "pending"}" title="${esc(st.note || "")}"><i></i><span>${label}</span><small>${st.status === "done" || st.status === "failed" ? ago(st.at) : st.status === "running" ? "now" : ""}</small></li>`;
    }).join("")}</ol>`;
}
/* The pipeline in one line, for the top of a creator's page: running and where, or up to date, and when. The full
   timeline (progressView) sits further down the page. */
function progChip(h) {
  const run = state.progress?.[h];
  if (!run?.steps) return `<span id="prog-chip" hidden></span>`;
  const live = STEPS.find(([id]) => run.steps[id]?.status === "running");
  const failed = STEPS.find(([id]) => run.steps[id]?.status === "failed");
  const done = STEPS.reduce((n, [id], i) => (run.steps[id]?.status === "done" ? i : n), -1) === STEPS.length - 1;
  const what = live ? `${live[1]}…` : failed ? `${failed[1]} failed` : done ? "Up to date" : "Idle";
  return `<a id="prog-chip" class="p-run${live ? " on" : failed ? " bad" : ""}" href="#prog-h"><i></i>${esc(what)}${run.updatedAt ? `<small>${esc(ago(run.updatedAt))}</small>` : ""}</a>`;
}
/* The sidebar's live marks: how many carousels are being made or wait their turn, beside Create, and a dot on each creator with something running. */
function liveBadge() {
  const n = state.queue.filter((q) => q.status === "queued" || q.status === "running").length;
  const el = $("#live");
  if (el) {
    el.classList.toggle("on", !!n);
    el.textContent = n ? String(n) : "";
    el.title = n ? `${n} carousel${n > 1 ? "s" : ""} being made` : "";
  }
  for (const a of $$("#nav .nc")) a.classList.toggle("live", running(a.dataset.h));
}

/* Polled while the page is open and in view: the pipelines' progress and the sandbox's queue.
   When a step or a queued carousel finishes, its results are fetched and the page redraws in place. */
async function livePoll(first) {
  if (!first && document.visibilityState !== "visible") return;
  liveAt = Date.now();
  let failed = false;
  const ask = (url) => fetch(url, { cache: "no-store" }).then((r) => (r.ok ? r.json() : ((failed ||= r.status >= 500), null)), () => ((failed = true), null));
  const [next, q] = await Promise.all([ask("/audit/progress"), ask("/audit/queue")]);
  liveFailed = failed || !!q?.cloudDown;
  const prev = state.progress || {}, prevQ = state.queue;
  if (next) state.progress = next;
  if (q) Object.assign(state, { queue: q.items || [], runner: q.runner || null, mac: q.mac || null, cloud: q.cloud || null, queueIn: true });
  /* The first answer can come after the first paint: Create's rows for what is being made come in with it. */
  if (first) {
    if (painted && state.tab === "jobs") sandboxPending();
    return liveNext();
  }
  liveBadge();
  if (state.tab === "jobs") return jobsPoll(prevQ);
  if (state.tab === "engine") return egLive();
  if (state.tab === "remix") return rxLive(prevQ);
  const h = cur?.h;
  if (!h || state.tab !== h) return;
  const box = $("#prog");
  if (JSON.stringify(prev[h]) !== JSON.stringify(state.progress[h])) $("#prog-chip")?.replaceWith(Object.assign(document.createElement("template"), { innerHTML: progChip(h) }).content);
  if (box && JSON.stringify(prev[h]) !== JSON.stringify(state.progress[h])) {
    box.innerHTML = progressView(h);
    gsap.from($$(".prog-l li.done i, .prog-l li.running i", box), { scale: 0.6, duration: T(0.4), ease: "back.out(3)", stagger: T(0.03) });
  }
  const finished = state.queue.filter((x) => x.handle === h && x.status === "done" && prevQ.find((y) => y.id === x.id)?.status !== "done");
  const stepDone = prev[h] && STEPS.some(([id]) => state.progress[h]?.steps?.[id]?.status === "done" && prev[h]?.steps?.[id]?.at !== state.progress[h].steps[id].at);
  if (finished.length || stepDone) return refreshHandle(h);
  if (state.view === "sandbox" && JSON.stringify(prevQ.filter((x) => x.handle === h)) !== JSON.stringify(state.queue.filter((x) => x.handle === h))) sandboxPending();
}
async function refreshHandle(h) {
  const [an, layout, images, imagesMd, faces, lib, gens, style, format] = await Promise.all([
    getJson(`${h}/analysis.json`), getJson(`${h}/layout.json`), getJson(`${h}/study/images.json`), get(`${h}/study/images.md`),
    getJson(`${h}/faces.json`), getJson(`${h}/library/library.json`), getJson("_gens/state.json"), get(`${h}/study/style.md`), getJson(`${h}/study/format.json`),
  ]);
  if (an?.posts) state.deep[h] = an;
  if (layout) state.layouts[h] = layout;
  if (Array.isArray(images)) state.images[h] = images;
  if (imagesMd) state.imagesMd[h] = imagesMd;
  if (faces) state.faces[h] = faces;
  if (lib) state.libs[h] = lib;
  if (gens) { state.gens = gens; applyJobEdits(); }
  if (style) state.studies[h] = { md: style, format };
  if (state.tab === h) draw(true, true);
}
/* How often: every 15 s while a carousel is queued or being written, every minute otherwise, every 2 minutes
   after an ask fails or the cloud's board is down. With nothing queued or running and no carousel asked for in
   the last 10 minutes it stops, until the tab is shown or focused again or a carousel is asked for.
   Each ask reads the cloud's job board, a Durable Object whose reads are budgeted per day: on Dec 21, asking every
   2-5 s read 5.1M rows by 03:49 UTC. The server shares one answer between asks too (cloud-board.js).
   The loop starts with the page's first poll (load, in audit-app.js). */
const LIVE = { busy: 15e3, idle: 60e3, failed: 120e3, quiet: 10 * 60e3 };
let liveTimer = 0, liveAt = 0, liveAskedAt = 0, liveFailed = false, liveIn = null;
/* A finished request whose row on Create still waits for its carousel to reach the list (audit-feed.js) counts too. */
const liveBusy = () => state.queue.some((q) => q.status === "queued" || q.status === "running" || (state.tab === "jobs" && feedHolding(q, inList)));
/* Whether the loop is asleep: nothing to watch, and nothing asked for lately. */
const liveQuiet = () => !liveFailed && !liveBusy() && Date.now() - liveAskedAt > LIVE.quiet;
function liveNext() {
  clearTimeout(liveTimer);
  liveTimer = liveQuiet() ? 0 : setTimeout(liveTick, liveFailed ? LIVE.failed : liveBusy() ? LIVE.busy : LIVE.idle);
}
function liveTick() {
  clearTimeout(liveTimer);
  liveTimer = 0;
  return (liveIn ??= livePoll().finally(() => ((liveIn = null), liveNext())));
}
/* The tab is shown or focused: ask now if the last answer is older than a busy tick, and wake the loop if asleep. */
function liveWake() {
  if (typeof state === "undefined" || !state.queueIn || document.visibilityState !== "visible" || liveIn) return;
  if (Date.now() - liveAt > LIVE.busy) liveTick();
}
/* A carousel was just asked for (it is already in state.queue): keep watching for the next 10 minutes. */
function liveAsked() {
  liveAskedAt = Date.now();
  if (!liveIn) liveNext();
}
document.addEventListener("visibilitychange", liveWake);
window.addEventListener("focus", liveWake);
