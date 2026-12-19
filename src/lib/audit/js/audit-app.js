/* /audit: loads the data, draws the top bar and the picked page, keeps the outline on the right in step, and moves between pages.
   The address is #<creator>/<view> (analysis, library or sandbox), or #<study> for the studies. */
const HANDLES = ["ranastudies_", "bakingforbusiness", "sugar.sparrow", "abigailpeugh", "chasingdain", "elly.walton", "steven", "garyvee"];
const REELS = ["parth_jairam.exe"];
const CREATORS = ["jayhoovy", ...HANDLES, ...REELS];
const VIEWS = [["analysis", "Analysis"], ["library", "Resources"], ["sandbox", "Sandbox"]];
const STUDIES = [["comparison", "Comparison"], ["fonts", "Fonts"], ["devices", "Device test"], ["detext", "Text removal"]];
const route = () => {
  const [t, v] = decodeURIComponent(location.hash.slice(1)).split("/");
  return { tab: t || "jayhoovy", view: VIEWS.some(([id]) => id === v) ? v : "analysis" };
};
const state = { ...route(), overlay: true, libs: {}, deep: {}, studies: {}, layouts: {}, images: {}, imagesMd: {}, faces: {}, grades: {}, jobEdits: {}, queue: [], avatars: { jayhoovy: true } };

async function load() {
  // Carousels on Jobs and the Sandbox are drawn by the renderer: fetch it while the data comes in, not after.
  if (state.tab === "jobs" || state.view === "sandbox") RENDER().catch(() => {});
  // The page's own edits to jobs (removed, feedback) come with the first paint, so a removed job never flashes in.
  const [j, m, an, gens, clean, , , ...c] = await Promise.all([getJson("jayhoovy/data.json"), getJson("manifest.json"), getJson("jayhoovy/analysis.json"), getJson("_gens/state.json"), getJson("clean/index.json"), loadJobEdits(), clLoad(), ...HANDLES.map((h) => getJson(`${h}/collected.json`))]);
  Object.assign(state, { john: j, manifest: m, gens, clean: clean || {}, collected: c.filter(Boolean) });
  applyJobEdits();
  state.deep.jayhoovy = an;
  try { draw(true); } catch (e) { console.error(e); }
  // The rest arrives behind the first paint.
  await Promise.all([
    getJson("comparison/data.json").then((d) => (state.comparison = d)),
    getJson("browsers/data.json").then((d) => (state.devices = d)),
    getJson("parth_jairam.exe/data.json").then((d) => (state.reels = d)),
    ...CREATORS.flatMap((h) => [
      getJson(`${h}/library/library.json`).then((l) => (state.libs[h] = l)),
      h === "jayhoovy" ? null : getJson(`${h}/analysis.json`).then((a) => a?.posts && (state.deep[h] = a)),
      // The close reading of each creator, the layout measured on theirs and Assembly's slides, the photo study and the faces.
      Promise.all([get(`${h}/study/style.md`), getJson(`${h}/study/format.json`)]).then(([md, format]) => md && (state.studies[h] = { md, format })),
      getJson(`${h}/layout.json`).then((l) => l && (state.layouts[h] = l)),
      getJson(`${h}/study/images.json`).then((l) => Array.isArray(l) && (state.images[h] = l)),
      get(`${h}/study/images.md`).then((t) => t && (state.imagesMd[h] = t)),
      getJson(`${h}/faces.json`).then((f) => f && (state.faces[h] = f)),
      h === "jayhoovy" ? null : fetch(src(`${h}/examples/avatar.png`), { method: "HEAD" }).then((r) => (state.avatars[h] = r.ok), () => {}),
    ]),
    gradesLoad(),
    livePoll(true),
  ]);
  draw(true, true);
}

const isCreator = (t) => CREATORS.includes(t);
const avatarImg = (h) => (state.avatars[h] ? `<img class="av" src="${esc(src(`${h}/examples/avatar.png`))}" alt="">` : avTxt(nameOf(h), 22));

/* The top bar: who is open, and their three pages. */
function drawBar() {
  const t = state.tab, creator = isCreator(t);
  const label = creator ? nameOf(t) : t === "jobs" ? "Jobs" : t === "engine" ? "Engine" : t === "changelog" ? "Changelog" : STUDIES.find(([id]) => id === t)?.[1] || t;
  $("#who").innerHTML = thumbify(`${creator ? avatarImg(t) : `<span class="av av-study"></span>`}<span>${esc(label)}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`);
  const views = $("#views");
  views.hidden = !creator;
  if (creator) {
    views.innerHTML = VIEWS.map(([id, l]) => `<a href="#${esc(t)}/${id}" class="${id === state.view ? "on" : ""}">${l}</a>`).join("");
    segMove(views, !drawBar.seen);
    drawBar.seen = true;
  }
  liveBadge();
}

/* The creator picker: a card that grows out of the name. */
function pickerHtml() {
  const card = (h) => {
    const A = state.deep[h], n = A ? Object.keys(A.posts).length : 0;
    return `<a href="#${esc(h)}/${state.view}" class="pk ${h === state.tab ? "on" : ""}" data-h="${esc(h)}">${avatarImg(h)}<span><b>${esc(nameOf(h))}</b><small>@${esc(h)}${n ? ` · ${n} posts` : ""}</small></span><i class="dot"></i></a>`;
  };
  return `<p class="pk-h">Creators</p><div class="pk-g">${CREATORS.map(card).join("")}</div>
    <p class="pk-h">Sandbox</p><div class="pk-s"><a href="#jobs" class="${state.tab === "jobs" ? "on" : ""}">Jobs, every creator</a></div>
    <p class="pk-h">Engine</p><div class="pk-s"><a href="#engine" class="${state.tab === "engine" ? "on" : ""}">How the engine works</a><a href="#changelog" class="${state.tab === "changelog" ? "on" : ""}">Changelog</a></div>
    <p class="pk-h">Studies</p><div class="pk-s">${STUDIES.map(([id, l]) => `<a href="#${id}" class="${id === state.tab ? "on" : ""}">${l}</a>`).join("")}</div>`;
}
function pickerOpen() {
  const p = $("#picker");
  if (p.classList.contains("on")) return pickerClose();
  p.innerHTML = thumbify(pickerHtml());
  liveBadge();
  p.classList.add("on");
  gsap.fromTo(p, { opacity: 0, scale: 0.96, y: -6 }, { opacity: 1, scale: 1, y: 0, duration: T(0.28), ease: "expo.out" });
}
function pickerClose() {
  const p = $("#picker");
  if (!p.classList.contains("on")) return;
  gsap.to(p, { opacity: 0, scale: 0.98, y: -4, duration: T(0.14), ease: "power2.in", onComplete: () => p.classList.remove("on") });
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#who")) return pickerOpen();
  if (e.target.closest("#picker a") || !e.target.closest("#picker")) pickerClose();
});
addEventListener("keydown", (e) => e.key === "Escape" && pickerClose());

function render() {
  const t = state.tab, accts = accounts();
  if (isCreator(t) && state.deep[t]) return creatorView(t, accts.find((x) => x.handle === t));
  if (t === "jobs") return jobsView();
  if (t === "engine") return engineView();
  if (t === "changelog") return changelogView();
  if (t === "comparison") return comparisonView(state.comparison);
  if (t === "fonts") return fontsView(state.john, accts);
  if (t === "devices") return deviceView(state.devices);
  if (t === "detext") return detextView();
  if (REELS.includes(t)) return reelsView(state.reels);
  const a = accts.find((x) => x.handle === t);
  return a ? account(a) : `<h1>${esc(nameOf(t))}</h1><p class="empty">Loading…</p>`;
}
function accounts() {
  const done = state.manifest?.accounts || [];
  return [...new Set([...HANDLES, ...done.map((a) => a.handle)])].map((h) => {
    const m = done.find((a) => a.handle === h) || {}, c = state.collected.find((a) => a.handle === h) || {};
    return { ...c, ...m, handle: h, posts: m.posts?.length ? m.posts : c.posts, comparisons: m.comparisons?.length ? m.comparisons : c.comparisons, studied: !!m.handle };
  });
}

let drawing = null, drawn = "";
/* Swap the page: the old one drifts up and out, the new one rises in. quiet: redraw in place, keeping the scroll.
   A quiet redraw that would draw exactly what is there is skipped, so drawn slides and loaded pictures stay. */
function draw(first, quiet) {
  const v = $("#view");
  const y = scrollY;
  const swap = () => {
    const html = thumbify(render());
    if (quiet && html === drawn && v.childElementCount) return;
    drawn = html;
    const restore = quiet ? keepInputs() : null;
    v.innerHTML = html;
    v.dataset.view = isCreator(state.tab) ? state.view : ["jobs", "engine", "changelog"].includes(state.tab) ? state.tab : "study";
    after();
    if (quiet) { restore(); scrollTo(0, y); return; }
    scrollTo(0, 0);
    if (first || RM) return gsap.set(v, { opacity: 1, y: 0 });
    gsap.set(v, { opacity: 1, y: 0 });
    if (state.tab === "jobs") return jobsEnter(v);
    if (state.tab === "engine") return;
    gsap.from(v.children, { opacity: 0, y: 8, duration: 0.4, ease: "expo.out", stagger: { each: 0.02, from: "start" }, clearProps: "opacity,transform" });
  };
  drawBar();
  if (first || quiet) return swap();
  drawing?.kill();
  drawing = gsap.to(v, { opacity: 0, y: -6, duration: T(0.14), ease: "power2.in", onComplete: swap });
}
function after() {
  const v = $("#view");
  if (isCreator(state.tab) && state.deep[state.tab]) afterCreator();
  if (state.tab === "jobs") jobsAfter();
  if (state.tab === "changelog") changelogAfter();
  if (state.tab === "engine") engineAfter();
  else engineLeave();
  if (state.tab === "fonts") fontsAfter(v);
  if (state.tab === "devices") fillShots();
  if (state.tab === "detext") detextAfter();
  buildOutline();
  for (const img of $$("img[data-full]", v)) if (img.complete && img.naturalWidth) img.classList.add("in");
  reveal(v);
}

/* The outline on the right, as in Notion: a dash per heading; hover to read them, click to go. */
function buildOutline() {
  const heads = $$("#view [data-toc]");
  heads.forEach((h, i) => { if (!h.id) h.id = `s-${i}`; });
  const o = $("#outline");
  o.hidden = heads.length < 2;
  o.innerHTML = `<div class="ol-dash">${heads.map((h) => `<i class="${h.tagName === "H2" ? "l1" : "l2"}" data-to="${esc(h.id)}"></i>`).join("")}</div>
    <div class="ol-card">${heads.map((h) => `<a class="${h.tagName === "H2" ? "l1" : "l2"}" data-to="${esc(h.id)}">${esc(h.dataset.tocTitle || h.firstChild?.textContent?.trim() || h.textContent.trim())}</a>`).join("")}</div>`;
  outlineActive();
}
function outlineActive() {
  const heads = $$("#view [data-toc]");
  const cur = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.3).pop() || heads[0];
  for (const el of $$("#outline [data-to]")) el.classList.toggle("on", el.dataset.to === cur?.id);
}
/* Scrolling asks once a frame, not once per event: the headings' positions are read in one batch. */
let olFrame = 0;
addEventListener("scroll", () => { if (!olFrame) olFrame = requestAnimationFrame(() => { olFrame = 0; outlineActive(); }); }, { passive: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest("#outline [data-to]");
  if (!a) return;
  gsap.to(window, { scrollTo: { y: `#${CSS.escape(a.dataset.to)}`, offsetY: 76 }, duration: T(0.7), ease: "expo.inOut" });
});

addEventListener("hashchange", () => {
  const next = route();
  if (next.tab === state.tab && next.view === state.view) return;
  Object.assign(state, next);
  draw();
});
load();
