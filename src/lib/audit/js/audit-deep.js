/* A creator's tab in five sections: Analysis, Summary, Generated, Library, Notes. */
const SECTIONS = [["analysis", "Analysis"], ["summary", "Summary"], ["generated", "Generated"], ["library", "Library"], ["notes", "Notes"]];

/* The section bar: sticks under the top while the page scrolls, its pill on the section in view. */
function sectionNav() {
  return `<nav class="secs" id="secs">${SECTIONS.map(([id, label]) => `<a href="#${esc(state.tab)}" data-sec="${id}">${label}</a>`).join("")}<i class="secs-pill"></i></nav>`;
}
function secHead(id, label, sub = "") {
  return `<header class="sec-h" id="sec-${id}"><h2 data-toc>${label}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</header>`;
}
function secsTrack() {
  const nav = $("#secs");
  if (!nav) return;
  const heads = SECTIONS.map(([id]) => $(`#sec-${id}`)).filter(Boolean);
  const pick = () => {
    const at = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.4).pop() || heads[0];
    const a = at && $(`[data-sec="${at.id.slice(4)}"]`, nav);
    if (!a || a.classList.contains("on")) return;
    $$("a", nav).forEach((x) => x.classList.toggle("on", x === a));
    gsap.to($(".secs-pill", nav), { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: T(0.4), ease: "expo.out" });
  };
  removeEventListener("scroll", secsTrack.on || (() => {}));
  secsTrack.on = pick;
  addEventListener("scroll", pick, { passive: true });
  pick();
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("#secs a");
  if (a) {
    e.preventDefault();
    gsap.to(window, { scrollTo: { y: `#sec-${a.dataset.sec}`, offsetY: 64 }, duration: T(0.8), ease: "expo.inOut" });
    return;
  }
  const fit = e.target.closest("[data-fit]");
  if (fit && AN()) {
    modal("Fit it yourself", fitterHtml(AN()), fit, "wide");
    fitPick(FIT().file);
  }
  const g = e.target.closest("[data-grade]");
  if (g) gradeSet(g.dataset.key, +g.dataset.grade);
});

/* Where the words go: the same measures on their slides and on Assembly's, side by side. */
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
  return `<h3 id="layout" data-toc data-l2>Where the words go</h3>
    <p class="note">Every line read by OCR on ${L.theirs.slides} of ${pos().toLowerCase()} slides and ${L.ours?.slides || 0} of Assembly's, measured the same way. The small range is the middle half.</p>
    <div class="seg seg-sm" id="lay-part">${["cover", "middle", "last"].map((p) => `<button type="button" class="${p === part ? "on" : ""}" onclick="state.layoutPart='${p}';redrawLayout()">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}</div>
    <div class="lay" id="lay">
      <div class="heats">${heat(L.theirs.heat, pos())}${L.ours ? heat(L.ours.heat, "Assembly") : ""}</div>
      <table class="t lay-t"><tr><th></th><th>${pos()}</th><th>Assembly</th></tr>${rows}
        <tr><td>Alignment</td><td>${al(a)}</td><td>${al(b)}</td></tr>
        <tr><td>Thirds</td><td>${a ? `${a.where.top} · ${a.where.middle} · ${a.where.bottom}%` : "—"}</td><td>${b ? `${b.where.top} · ${b.where.middle} · ${b.where.bottom}%` : "—"}</td></tr></table>
    </div>`;
}
function redrawLayout() {
  const box = $("#lay")?.parentElement;
  if (!box) return;
  const at = $("#layout");
  const html = layoutView(cur.h);
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  $("#lay-part").replaceWith($("#lay-part", tmp));
  $("#lay").replaceWith($("#lay", tmp));
  segMove($("#lay-part"), false);
  heatIn();
  at?.id;
}
/* The heat cells fill in from the top, as a scan would. */
function heatIn() {
  for (const g of $$(".heat-g")) gsap.fromTo($$("i", g), { opacity: 0 }, { opacity: 1, duration: T(0.5), ease: "power2.out", stagger: { each: T(0.0035), from: "start" } });
}

/* Photos and placement: what kind of photo each slide is, and where the words sit on it. */
const SHOTS = ["close-up portrait", "medium", "wide/environment", "group", "screenshot-news", "screenshot-social", "screenshot-app", "document/certificate", "graphic", "illustration", "product/object", "video-still"];
function imagesView(h) {
  const list = state.images?.[h];
  if (!list?.length) return "";
  const n = {};
  for (const s of list) n[s.shot] = (n[s.shot] || 0) + 1;
  const kinds = Object.entries(n).sort((a, b) => b[1] - a[1]);
  const top = kinds[0][1];
  return `<h3 id="photos" data-toc data-l2>The photos</h3>
    <p class="note">Each of ${pos().toLowerCase()} ${list.length} slides read for the kind of shot and where the words sit against what is in it.</p>
    <div class="shots">${kinds.map(([k, c]) => `<div><span>${esc(k)}</span><i style="--w:${(100 * c) / top}%"></i><small>${c}</small></div>`).join("")}</div>
    <div class="lib-grid shot-grid" data-group>${list.map((s) => `<figure>${slide(EXF(s.file.replace(/^.*\//, "")))}<figcaption><span class="tag">${esc(s.shot)}</span> ${esc((s.text || []).map((t) => t.relative_to_features).filter(Boolean)[0] || s.subject || "")}</figcaption></figure>`).join("")}</div>`;
}

/* Generated: one row per carousel, its prompt and numbers on the left, the slides large on the right. */
const gradeKey = (j) => `${j.handle}/${j.id}`;
function genRow(j) {
  const g = state.grades?.[gradeKey(j)] || {};
  const k = esc(gradeKey(j));
  const chips = [`${j.slides.length} slides`, `${j.seconds}s`, j.createdAt && dateOf(j.createdAt)].filter(Boolean).map((c) => `<span class="chip">${esc(c)}</span>`).join("");
  return `<article class="gen" data-group>
    <aside class="gen-m">
      <p class="gen-p">${esc(j.prompt)}</p>
      <div class="chips">${chips}</div>
      <div class="grade" role="group" aria-label="Grade">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${g.grade >= n ? "on" : ""}" data-grade="${n}" data-key="${k}" aria-label="${n} of 5">${n}</button>`).join("")}</div>
      <textarea class="gen-note" data-key="${k}" placeholder="What's off? Be specific: slide, words, photo, placement." rows="3">${esc(g.note || "")}</textarea>
      <div class="gen-a">${j.reply ? modalBtn("Stanley's reply", "What Stanley said", `<p>${esc(j.reply)}</p>`) : ""}${j.texts?.length ? modalBtn("Text", "Slide text", `<ol>${j.texts.map((t) => `<li style="white-space:pre-line">${esc(t)}</li>`).join("")}</ol>`) : ""}</div>
    </aside>
    <div class="gen-s rail">${j.slides.map((f, i) => slide(`${j.handle}/gens/${j.id}/${f}`, i + 1)).join("")}</div>
  </article>`;
}
function generatedView(h) {
  const jobs = (state.gens?.jobs || []).filter((j) => j.handle === h && (!j.status || j.status === "done"));
  const graded = jobs.filter((j) => state.grades?.[gradeKey(j)]?.grade);
  const avg = graded.length ? (graded.reduce((n, j) => n + state.grades[gradeKey(j)].grade, 0) / graded.length).toFixed(1) : null;
  return `${secHead("generated", "Generated", `${jobs.length} carousels Assembly wrote from a prompt${avg ? ` · ${graded.length} graded, ${avg} average` : ""}. Grade each one; notes save as you type.`)}
    ${genLibrary(h)}${jobs.length ? jobs.map(genRow).join("") : `<p class="empty">None yet.</p>`}`;
}

/* Grades live beside the data; the page keeps a copy and saves each change. */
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

/* Library: the originals from their posts, then the copies with the words taken off. */
function libraryView(h) {
  const lib = state.libs?.[h];
  const orig = lib?.originals || [], conv = lib?.converted || [];
  const ups = lib?.source === "sandbox" ? lib.photos || [] : [];
  if (!orig.length && !conv.length && !ups.length) return `${secHead("library", "Library")}<p class="empty">No library built for this account.</p>`;
  const fig = (p, tags) => `<figure title="${esc(p.name || "")}">${slide(p.src)}${tags ? `<figcaption>${tags}</figcaption>` : ""}</figure>`;
  return `${secHead("library", "Library", `${orig.length} original photos from ${pos().toLowerCase()} posts, ${conv.length} with the text removed.`)}
    ${ups.length ? `<h3 id="uploads" data-toc data-l2>Uploads in the account <small class="count">${ups.length}</small></h3><div class="lib-grid" data-group>${ups.map((p) => fig(p, "")).join("")}</div>` : ""}
    <h3 id="originals" data-toc data-l2>Original <small class="count">${orig.length}</small></h3>
    <div class="lib-grid" data-group>${orig.map((p) => fig(p, p.words ? `<span class="tag">Words on it</span> ` : "")).join("")}</div>
    <h3 id="converted" data-toc data-l2>Text removed <small class="count">${conv.length}</small></h3>
    <p class="note">Nano Banana took the words off, with the library's own prompt. Marked where words sat near a face, since the model may redraw it.</p>
    <div class="lib-grid conv" data-group>${conv.map((p) => fig(p, `<span class="tag ok">Text removed</span>${p.nearFace ? ` <span class="tag warn">Near a face</span>` : ""} `)).join("")}</div>`;
}

/* Notes: the full studies, to read rather than scan. */
function notesView(h) {
  const s = state.studies?.[h], im = state.imagesMd?.[h];
  if (!s && !im) return "";
  return `${secHead("notes", "Notes")}
    ${s ? `<details class="doc"><summary>The style study</summary><div class="md">${md(s.md)}</div></details>` : ""}
    ${im ? `<details class="doc"><summary>Photos and placement</summary><div class="md">${md(im)}</div></details>` : ""}`;
}

function afterSections() {
  secsTrack();
  if ($("#lay-part")) segMove($("#lay-part"), true);
  if ($(".heat-g") && !afterSections.seen?.has(cur.h)) {
    (afterSections.seen ??= new Set()).add(cur.h);
    heatIn();
  }
}

/* Progress: the pipeline's steps for this creator, as the local runs report them, polled while the page is open.
 * When a step finishes, its results are fetched again and the tab redraws in place. */
const STEPS = [["capture", "Capture"], ["read", "Read text"], ["fit", "Fit fonts"], ["detext", "Remove text"], ["layout", "Layout"], ["study", "Photo study"], ["generate", "Generate"], ["publish", "Publish"]];
const ago = (t) => {
  const s = Math.max(0, (Date.now() - Date.parse(t)) / 1000);
  return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : dateOf(t);
};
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
async function progressPoll() {
  if (document.visibilityState !== "visible") return;
  const next = await fetch("/audit/progress", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null);
  if (!next) return;
  const prev = state.progress || {};
  state.progress = next;
  for (const a of $$("#nav a")) a.classList.toggle("live", Object.values(next[a.getAttribute("href").slice(1)]?.steps || {}).some((s) => s.status === "running"));
  const h = cur?.h;
  if (!h || state.tab !== h || JSON.stringify(prev[h]) === JSON.stringify(next[h])) return;
  const box = $("#prog");
  if (box) {
    box.innerHTML = progressView(h);
    gsap.from($$(".prog-l li.done i, .prog-l li.running i", box), { scale: 0.6, duration: T(0.4), ease: "back.out(3)", stagger: T(0.03) });
  }
  /* A step that just finished: its results come in. */
  const fresh = STEPS.some(([id]) => next[h]?.steps?.[id]?.status === "done" && prev[h]?.steps?.[id]?.at !== next[h].steps[id].at);
  if (fresh && prev[h]) await refreshHandle(h);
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
  if (gens) state.gens = gens;
  if (style) state.studies[h] = { md: style, format };
  if (state.tab === h) draw(true, true);
}
setInterval(progressPoll, 5000);
document.addEventListener("visibilitychange", progressPoll);
