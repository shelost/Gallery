/* /audit: loads the data, draws the sidebar and the picked tab, keeps the table of contents in step, and moves between tabs. */
const HANDLES = ["ranastudies_", "bakingforbusiness", "sugar.sparrow", "abigailpeugh", "chasingdain", "elly.walton", "steven", "garyvee"];
const REELS = ["parth_jairam.exe"];
const state = { tab: location.hash.slice(1) || "jayhoovy", overlay: false, libs: {}, deep: {}, studies: {}, layouts: {}, images: {}, imagesMd: {}, faces: {}, grades: {}, avatars: { jayhoovy: true } };

async function load() {
  const [j, m, r, an, gens, clean, ...c] = await Promise.all([getJson("jayhoovy/data.json"), getJson("manifest.json"), getJson("stanley-read/data.json"), getJson("jayhoovy/analysis.json"), getJson("_gens/state.json"), getJson("clean/index.json"), ...HANDLES.map((h) => getJson(`${h}/collected.json`))]);
  Object.assign(state, { john: j, manifest: m, read: r, gens, clean: clean || {}, collected: c.filter(Boolean) });
  state.deep.jayhoovy = an;
  try { draw(true); } catch (e) { console.error(e); }
  // The rest arrives behind the first paint.
  const later = [
    getJson("comparison/data.json").then((d) => (state.comparison = d)),
    getJson("browsers/data.json").then((d) => (state.devices = d)),
    getJson("parth_jairam.exe/data.json").then((d) => (state.reels = d)),
    ...["jayhoovy", ...HANDLES, ...REELS].map((h) => getJson(`${h}/library/library.json`).then((l) => (state.libs[h] = l))),
    // Accounts studied as deeply as John: their analysis, and their avatar if it was saved.
    ...[...HANDLES, ...REELS].map((h) => getJson(`${h}/analysis.json`).then((a) => a?.posts && (state.deep[h] = a))),
    // The close reading of each creator: what the numbers can't say about their voice, structure and placement.
    ...["jayhoovy", ...HANDLES, ...REELS].map((h) => Promise.all([get(`${h}/study/style.md`), getJson(`${h}/study/format.json`)]).then(([md, format]) => md && (state.studies[h] = { md, format }))),
    // The layout measured on theirs and Assembly's slides, the photo study, and where the faces are on each slide.
    ...["jayhoovy", ...HANDLES, ...REELS].flatMap((h) => [
      getJson(`${h}/layout.json`).then((l) => l && (state.layouts[h] = l)),
      getJson(`${h}/study/images.json`).then((l) => Array.isArray(l) && (state.images[h] = l)),
      get(`${h}/study/images.md`).then((t) => t && (state.imagesMd[h] = t)),
      getJson(`${h}/faces.json`).then((f) => f && (state.faces[h] = f)),
    ]),
    gradesLoad(),
    fetch("/audit/progress", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null).then((p) => p && (state.progress = p)),
    ...[...HANDLES, ...REELS].map((h) => fetch(src(`${h}/examples/avatar.png`), { method: "HEAD" }).then((r) => (state.avatars[h] = r.ok), () => {})),
  ];
  await Promise.all(later);
  draw(true, true);
}

function accounts() {
  const done = state.manifest?.accounts || [];
  return [...new Set([...HANDLES, ...done.map((a) => a.handle)])].map((h) => {
    const m = done.find((a) => a.handle === h) || {}, c = state.collected.find((a) => a.handle === h) || {};
    return { ...c, ...m, handle: h, posts: m.posts?.length ? m.posts : c.posts, comparisons: m.comparisons?.length ? m.comparisons : c.comparisons, studied: !!m.handle };
  });
}

function tabs() {
  return [
    ["Creators", [["jayhoovy", "John Hu", `<img class="av" src="${esc(src(AVATAR.john))}" alt="">`], ...[...accounts().map((a) => a.handle), ...REELS].map((h) => [h, `@${h}`, state.avatars[h] ? `<img class="av" src="${esc(src(`${h}/examples/avatar.png`))}" alt="">` : ""])]],
    ["Studies", [["comparison", "Comparison"], ["fonts", "Fonts"], ["devices", "Device test"], ["detext", "Text removal"]]],
  ];
}
function drawNav() {
  const nav = $("#nav");
  nav.innerHTML = `<i class="pill-bg"></i>` + tabs().map(([g, list]) => `<p class="grp">${g}</p>${list.map(([id, label, av]) => `<a href="#${esc(id)}" class="${id === state.tab ? "on" : ""}">${av || `<span class="av" style="background:${g === "Studies" ? "#c9c9cf" : "#16161a"}">${g === "Studies" ? "" : esc(initials(label))}</span>`}${esc(label)}</a>`).join("")}`).join("");
  movePill(true);
}
/* The grey pill under the current tab slides to the next one. */
function movePill(instant) {
  const on = $("#nav a.on"), pill = $("#nav .pill-bg");
  if (!on || !pill) return;
  gsap.to(pill, { top: on.offsetTop, height: on.offsetHeight, opacity: 1, duration: instant ? 0 : T(0.45), ease: "expo.out" });
}

function render() {
  const t = state.tab, accts = accounts();
  if (t === "jayhoovy") return john(state.john);
  if (state.deep[t]) return deepView(t, accts.find((x) => x.handle === t));
  if (t === "comparison") return comparisonView(state.comparison);
  if (t === "fonts") return fontsView(state.john, accts);
  if (t === "devices") return deviceView(state.devices);
  if (t === "detext") return detextView();
  if (REELS.includes(t)) return reelsView(state.reels);
  const a = accts.find((x) => x.handle === t);
  return a ? account(a) : `<h1>@${esc(t)}</h1><p class="empty">Nothing collected yet.</p>`;
}

let drawing = null;
/* Swap the tab: the old view drifts up and out, the new one rises in, section by section. */
function draw(first, quiet) {
  const ids = tabs().flatMap(([, l]) => l.map(([id]) => id));
  if (!ids.includes(state.tab)) state.tab = ids[0];
  const v = $("#view");
  const y = scrollY;
  const swap = () => {
    v.innerHTML = render();
    after();
    if (quiet) { scrollTo(0, y); return; }
    scrollTo(0, 0);
    if (first || RM) return gsap.set(v, { opacity: 1, y: 0 });
    gsap.set(v, { opacity: 1, y: 0 });
    gsap.from(v.children, { opacity: 0, y: 14, duration: 0.6, ease: "expo.out", stagger: { each: 0.03, from: "start" }, clearProps: "opacity,transform" });
  };
  drawNav();
  if (first || quiet) return swap();
  drawing?.kill();
  drawing = gsap.to(v, { opacity: 0, y: -8, duration: T(0.16), ease: "power2.in", onComplete: swap });
}
function after() {
  const v = $("#view");
  if (state.tab === "jayhoovy" || state.deep[state.tab]) afterDeep();
  if (state.tab === "fonts") fontsAfter(v);
  if (state.tab === "devices") fillShots();
  if (state.tab === "detext") detextAfter();
  buildToc();
  reveal(v);
}

/* Table of contents from the headings on the page; the marker follows the section in view. */
let tocObs;
function buildToc() {
  const heads = $$("#view [data-toc], #view [data-toc-title]");
  heads.forEach((h, i) => { if (!h.id) h.id = `s-${i}`; });
  $("#toc").innerHTML = heads.map((h) => `<li class="${h.hasAttribute("data-l2") || h.dataset.tocTitle ? "l2" : ""}"><a href="#${esc(state.tab)}" data-to="${esc(h.id)}">${esc(h.dataset.tocTitle || h.textContent.trim())}</a></li>`).join("");
  $(".toc-wrap").style.display = heads.length ? "" : "none";
  tocObs?.disconnect();
  const seen = new Map();
  tocObs = new IntersectionObserver((es) => {
    for (const e of es) seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null);
    let cur = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.35).pop() || heads[0];
    tocActive(cur?.id);
  }, { rootMargin: "0px 0px -60% 0px" });
  heads.forEach((h) => tocObs.observe(h));
  tocActive(heads[0]?.id, true);
}
function tocActive(id, instant) {
  const items = $$("#toc li");
  items.forEach((li) => li.classList.toggle("on", $("a", li).dataset.to === id));
  const on = $("#toc li.on"), mark = $("#toc-mark");
  if (!on) return gsap.set(mark, { opacity: 0 });
  gsap.to(mark, { y: on.offsetTop, height: on.offsetHeight, opacity: 1, duration: instant ? 0 : T(0.35), ease: "expo.out" });
}
addEventListener("scroll", () => {
  const heads = $$("#view [data-toc], #view [data-toc-title]");
  const cur = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.3).pop() || heads[0];
  if (cur) tocActive(cur.id);
}, { passive: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest("#toc a");
  if (!a) return;
  e.preventDefault();
  gsap.to(window, { scrollTo: { y: `#${CSS.escape(a.dataset.to)}`, offsetY: 18 }, duration: T(0.8), ease: "expo.inOut" });
});

addEventListener("hashchange", () => {
  const t = location.hash.slice(1);
  if (!t || t === state.tab) return;
  state.tab = t;
  draw();
});
load();
