/* /slides/internal: loads the data, draws the sidebar and the picked page, keeps the outline on the right in step, and moves between pages.
   Each page has its own address: /slides/internal/studio, /slides/internal/create, /slides/internal/@<creator>[/<view>] (analysis, library or sandbox),
   /slides/internal/sprint-1 (once /slides/internal/remix; the sprint's homepage, a tab a day), /slides/internal/updates/<date> (Sprint 1's daily updates), /slides/internal/fixes (the fix report), /slides/internal/engine, /slides/internal/changelog, /slides/internal/quality, /slides/internal/fonts, /slides/internal/recycle, /slides/internal/devices. Old /audit#… anchors
   still work (audit-legacy.js). */
const HANDLES = ["ranastudies_", "ashley.elle.co", "bakingforbusiness", "sugar.sparrow", "abigailpeugh", "chasingdain", "elly.walton", "steven", "garyvee", "trainwithcharan", "miahniycole", "akingforall"];
const REELS = ["parth_jairam.exe"];
// The creators: these first, then anyone the pipeline reports on or the manifest lists (see load), so a new creator needs no code.
const CREATORS = ["jayhoovy", ...HANDLES, ...REELS];
const VIEWS = [["analysis", "Analysis"], ["posts", "Posts"], ["library", "Resources"], ["sandbox", "Sandbox"]];
const STUDIES = [["fonts", "Fonts"], ["detext", "Recycle"], ["devices", "Device test"]];
/* The pages that aren't a creator: their tab inside the page, their address, their name. */
const PAGES = [["studio", "studio", "Studio"], ["jobs", "create", "Create"], ["creators", "creators", "Creators"], ["remix", "sprint-2", "Sprint 2"], ["sprint1", "sprint-1", "Sprint 1"], ["fixes", "fixes", "Fix report"], ["engine", "engine", "Engine"], ["changelog", "changelog", "Changelog"], ["quality", "quality", "Quality"], ["fonts", "fonts", "Fonts"], ["detext", "recycle", "Recycle"], ["devices", "devices", "Device test"]];
const BASE = "/slides/internal";
/* Old names for a page's address, kept so their links still land: /slides/internal/recycling, /slides/internal/jobs,
   /slides/internal/remix open /slides/internal/sprint-2 (this week; it was called Sprint 1 until Dec 24, and /slides/internal/sprint-1 is now
   last week's page). */
const ALIAS = { recycling: "recycle", jobs: "create", detext: "recycle", remix: "sprint-2" };
const pathOf = (tab, view = "analysis") => {
  if (tab === "updates") return `${BASE}/updates${view && view !== "analysis" ? `/${encodeURIComponent(view)}` : ""}`;
  const p = PAGES.find(([t]) => t === tab);
  return p ? `${BASE}/${p[1]}` : `${BASE}/@${encodeURIComponent(tab)}${view && view !== "analysis" ? `/${view}` : ""}`;
};
const route = () => {
  const [a, b] = location.pathname.slice(BASE.length).split("/").filter(Boolean).map(decodeURIComponent);
  /* /trained was the Posts tab's first address. */
  const v = b === "trained" ? "posts" : b;
  /* A day's updates: the view is its date. */
  if (a === "updates") return { tab: "updates", view: /^\d{4}-\d{2}-\d{2}$/.test(b || "") ? b : "analysis" };
  if (a?.startsWith("@")) return { tab: a.slice(1), view: VIEWS.some(([id]) => id === v) ? v : "analysis" };
  const p = PAGES.find(([, path]) => path === (ALIAS[a] || a));
  return { tab: p ? p[0] : "jobs", view: "analysis" };
};
/* Bring the address bar in line with the page: an old #anchor becomes its path, and /slides/internal and the aliases name their page. */
function canonical() {
  const old = location.hash && legacyPath(location.hash, (h) => CREATORS.includes(h));
  if (old) return history.replaceState(null, "", old);
  if (location.pathname.slice(BASE.length).startsWith("/@")) {
    if (/\/trained\/?$/.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/\/trained\/?$/, "/posts") + location.hash);
    return;
  }
  const r = route();
  const want = pathOf(r.tab, r.view);
  if (want !== location.pathname) history.replaceState(null, "", want + location.hash);
}
canonical();
/* ?acct=<handle> opens a creator's page on one of their accounts (the server sends a merged account's old address here). */
const ACCT_Q = new URLSearchParams(location.search).get("acct");
if (ACCT_Q !== null) history.replaceState(null, "", location.pathname + location.hash);
/* Names from creators' private data (accountsOf), remembered so the sidebar doesn't show a handle first on the next visit. */
const NAMES_KEY = "carousel:names";
const savedNames = () => { try { return JSON.parse(localStorage.getItem(NAMES_KEY)) || {}; } catch { return {}; } };
const state = { ...route(), names: savedNames(), inProgress: {}, links: {}, acct: {}, series: {}, ser: {}, overlay: true, libs: {}, deep: {}, studies: {}, layouts: {}, images: {}, imagesMd: {}, faces: {}, grades: {}, jobEdits: {}, queue: [], avatars: { jayhoovy: true }, looks: {} };
if (ACCT_Q && /^[\w.]{1,40}$/.test(ACCT_Q) && state.tab) state.acct[state.tab] = ACCT_Q;

/* Anyone the pipeline has reported on, or the manifest lists, joins the creators. */
function addCreators(progress, manifest) {
  const more = [...(manifest?.accounts || []).map((a) => a.handle), ...Object.keys(progress || {})];
  for (const h of more) if (typeof h === "string" && /^[\w.]{1,40}$/.test(h) && !CREATORS.includes(h) && !isPending(h)) CREATORS.push(h);
}

/* Creators whose profile isn't built yet (the private store's _creators.json, judged by the server against their data,
   through /audit/creators): listed under the creators, marked "Profile in progress", each with a page that says so.
   They are kept out of CREATORS, so nothing of theirs is fetched, drawn or offered in a creator picker, and the server
   refuses to start a carousel for them. A picture only when the store has one; otherwise their initials. Listed
   creators whose data says they're built (`ready`) join the creators like anyone else, named as the server says. */
const isPending = (h) => Object.hasOwn(state.inProgress, h);
const pendingList = () => Object.keys(state.inProgress);
function setPending(d) {
  state.inProgress = {};
  for (const c of d?.ready || []) {
    if (c.name) state.names[c.handle] = (state.listedNames ??= {})[c.handle] = c.name;
    if (!CREATORS.includes(c.handle)) CREATORS.push(c.handle);
  }
  for (const c of d?.inProgress || []) {
    state.inProgress[c.handle] = c;
    if (c.name) state.names[c.handle] = (state.listedNames ??= {})[c.handle] = c.name;
    state.avatars[c.handle] = c.avatar === true;
    const i = CREATORS.indexOf(c.handle);
    if (i >= 0) CREATORS.splice(i, 1);
  }
}
/* The sidebar's creators: the first creator, then those in progress (the newest, so they sit near the top rather
   than under everyone), then everyone else in their order. Each as [handle, inProgress]. */
const navCreators = (creators, pending) => [...creators.slice(0, 1).map((h) => [h, false]), ...pending.map((h) => [h, true]), ...creators.slice(1).map((h) => [h, false])];
const PENDING_NOTE = "Profile in progress";
function pendingView(h) {
  const { posts: n, slides: k } = state.inProgress[h] || {};
  const slides = Number.isInteger(k) && k > 0 ? `, ${k.toLocaleString("en-US")} slides in all` : "";
  const saved = !Number.isInteger(n) ? "" : n > 0 ? ` ${n.toLocaleString("en-US")} of their posts ${n === 1 ? "is" : "are"} collected so far${slides}.` : " None of their posts are collected yet.";
  return `<section class="pend">
    <div class="pend-av">${avatarImg(h, 72)}</div>
    <h1>${esc(nameOf(h))}</h1>
    <p class="pend-tag">${PENDING_NOTE}</p>
    <p class="pend-p">Their style profile isn't built yet, so there's nothing to show here and no carousels can be made for them.${saved}</p>
  </section>`;
}

/* /slides/internal/creators: everyone, as cards, in the sidebar's order. Each card opens the creator's page; a
   creator whose profile isn't built yet says so. Names and photos are the ones the page already has. */
function creatorsView() {
  const all = navCreators(CREATORS, pendingList());
  const n = all.filter(([, p]) => p).length;
  const card = ([h, p]) => `<a class="crs-c${p ? " np" : ""}" href="${esc(pathOf(h))}">${avatarImg(h, 64)}<span class="crs-n">${esc(nameOf(h))}</span><span class="crs-s">${p ? PENDING_NOTE : `@${esc(h)}`}</span></a>`;
  return `<section class="crs">
    <p class="crs-sum">${all.length} creators${n ? `, ${n} in progress` : ""}</p>
    <div class="crs-g">${all.map(card).join("")}</div>
  </section>`;
}

async function load() {
  // Carousels on Jobs and the Sandbox are drawn by the editor's renderer (DRAW), their words first placed by the older
  // copy (RENDER): fetch both while the data comes in, not after.
  if (state.tab === "jobs" || state.tab === "remix" || state.tab === "quality" || state.view === "sandbox") {
    RENDER().catch(() => {});
    DRAW();
  }
  // The page's own edits to jobs (removed, feedback) come with the first paint, so a removed job never flashes in.
  // The queue comes behind the first paint; Create shows it in the page's top bar, which takes no room of its own.
  const live = livePoll(true);
  namesFor(CREATORS);
  /* Sprint 1's daily updates name rows in the sidebar, and are the whole of their own page. */
  spUpdatesLoad().then(() => painted && (state.tab === "updates" || state.tab === "sprint1" || (state.tab === "remix" && rx.sub !== "send") ? draw(false, true) : drawBar()));
  const [j, m, an, gens, clean, progress, pending, , , ...c] = await Promise.all([getJson("jayhoovy/data.json"), getJson("manifest.json"), getJson("jayhoovy/analysis.json"), getJson("_gens/state.json"), getJson("clean/index.json"), fetch("/audit/progress", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null), fetch("/audit/creators", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null), () => null), loadJobEdits(), clLoad(), ...HANDLES.map((h) => getJson(`${h}/collected.json`))]);
  Object.assign(state, { john: j, manifest: m, gens, clean: clean || {}, collected: c.filter(Boolean) });
  if (progress) state.progress = progress;
  setPending(pending);
  addCreators(progress, m);
  namesFor(CREATORS);
  applyJobEdits();
  state.deep.jayhoovy = an;
  try { draw(true); } catch (e) { console.error(e); }
  painted = true;
  // The rest arrives behind the first paint.
  await Promise.all([
    getJson("comparison/data.json").then((d) => (state.comparison = d)),
    getJson("browsers/data.json").then((d) => (state.devices = d)),
    getJson("parth_jairam.exe/data.json").then((d) => (state.reels = d)),
    ...CREATORS.flatMap((h) => [
      getJson(`${h}/library/library.json`).then(async (l) => (state.libs[h] = l || engineLibrary(h, await getJson(`${h}/library.json`)))),
      getJson(`${h}/series.json`).then((s) => Array.isArray(s) && (state.series[h] = s)),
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
    live,
  ]);
  await Promise.all(naming.values());
  state.loaded = true;
  draw(true, true);
}

/* A creator's photo library as the page draws it: library/library.json, which the Mac pipeline writes. For a creator
   whose library only the engine built (<h>/library.json: [{ src, kind, description, texts, nearFace }]), that one,
   so their page counts and shows the photos instead of saying there are none. Null when neither has any. */
function engineLibrary(h, list) {
  if (!Array.isArray(list) || !list.some((p) => typeof p?.src === "string")) return null;
  const ok = list.filter((p) => typeof p?.src === "string" && p.src.startsWith(`${h}/`));
  const named = (p) => ({ ...p, name: typeof p.description === "string" ? p.description : "" });
  return { handle: h, source: "engine", converted: ok.filter((p) => p.kind === "converted").map(named), originals: ok.filter((p) => p.kind !== "converted").map((p) => ({ ...named(p), words: Array.isArray(p.texts) && p.texts.length > 0 })) };
}

/* A creator's name is the one on their own entry in accounts.json; failing that, the name on a Stan Store
   confirmed as theirs (stanstore.json). Asked for as soon as a creator is known, apart from the rest of the
   data, so the sidebar, the picker, the composer and the page title name them from the first paint, or
   straight after it, instead of once every library has come in. */
let painted = false;
const naming = new Map();
function namesFor(hs) {
  for (const h of hs) {
    if (naming.has(h)) continue;
    naming.set(h, (async () => {
      const a = await getJson(`${h}/accounts.json`);
      if (Array.isArray(a)) state.links[h] = a;
      if (!P(h).name && !ownName(h)) (state.stan ??= {})[h] ??= await getJson(`${h}/stanstore.json`);
      if (keepName(h) && painted) draw(false, true);
    })().catch(() => {}));
  }
}
const ownName = (h) => state.links[h]?.find((a) => a?.handle === h)?.name;
function keepName(h) {
  if (isPending(h)) return false;
  const store = state.stan?.[h]?.found ? state.stan[h].name : null;
  const name = [ownName(h), store, state.listedNames?.[h]].find((n) => typeof n === "string" && n.trim())?.trim();
  if ((state.names[h] || null) === (name || null)) return false;
  if (name) state.names[h] = name;
  else delete state.names[h];
  try { localStorage.setItem(NAMES_KEY, JSON.stringify(state.names)); } catch {}
  return true;
}

const isCreator = (t) => CREATORS.includes(t);
const avatarImg = (h, size = 22) => (state.avatars[h] ? `<img class="av" src="${esc(src(`${h}/examples/avatar.png`))}" alt="">` : avTxt(nameOf(h), size));
const pageName = (t) => (t === "updates" ? (state.view !== "analysis" ? spUpName(state.view) : "Updates") : isCreator(t) ? nameOf(t) : PAGES.find(([id]) => id === t)?.[2] || nameOf(t));

/* The bar over the page: its name, and a creator's three pages. */
function drawBar() {
  const t = state.tab, creator = isCreator(t);
  $("#who").innerHTML = thumbify(`${creator || isPending(t) ? avatarImg(t) : ""}<span>${esc(pageName(t))}</span>`);
  document.title = `${pageName(t)} · Slides internal`;
  const views = $("#views");
  const pages = creator && (state.deep[t] || !state.loaded);
  views.hidden = !pages;
  if (pages) {
    views.innerHTML = VIEWS.map(([id, l]) => `<a href="${esc(pathOf(t, id))}" class="${id === state.view ? "on" : ""}">${l}</a>`).join("");
    segMove(views, !drawBar.seen);
    drawBar.seen = true;
  }
  drawNav();
  liveBadge();
}

/* The sidebar, as in Midjourney: Create, the creators, then the engine and the studies. */
const ICONS = {
  studio: `<path d="M3.5 16.5 12 8M10.5 4.5l.6-1.5.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6zM15 9.5l.45-1.05.45 1.05 1.05.45-1.05.45-.45 1.05-.45-1.05-1.05-.45z"/>`,
  create: `<path d="M10 3.5v13M3.5 10h13"/>`,
  creators: `<circle cx="7.5" cy="7" r="2.75"/><path d="M2.75 16c.4-2.6 2.3-4.25 4.75-4.25s4.35 1.65 4.75 4.25M13 4.6a2.6 2.6 0 0 1 0 4.8M14.6 11.9c1.45.6 2.4 2.1 2.65 4.1"/>`,
  remix: `<rect x="3" y="3.5" width="7" height="13" rx="1.8"/><path d="m5.6 7.6 2.4 2.4-2.4 2.4M13 5.5h3.5v9H13"/>`,
  engine: `<rect x="5" y="5" width="10" height="10" rx="2"/><path d="M8 2.5V5M12 2.5V5M8 15v2.5M12 15v2.5M2.5 8H5M2.5 12H5M15 8h2.5M15 12h2.5"/>`,
  changelog: `<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 1.5"/>`,
  quality: `<path d="M4 16V9.5M8.7 16V5M13.3 16v-4.5M18 16H2"/>`,
  fonts: `<path d="M3 16 7.5 4h1L13 16M4.6 12h6.8M14 10.5c.6-.7 1.4-1 2.2-1 1.2 0 1.8.7 1.8 1.9V16M18 13.2c-2.4 0-4 .5-4 1.5 0 .8.6 1.3 1.6 1.3 1.4 0 2.4-1 2.4-2.8"/>`,
  detext: `<path d="M7 5.5 9 2.5l2 3M5.5 13 2.5 13l1.5-3M14.5 13h3l-1.5-3M6.3 6.8 3.9 11M13.7 6.8l2.4 4.2M7.5 15.5h5"/>`,
  fixes: `<path d="M4 10.5 8 14.5 16 5.5"/>`,
  updates: `<rect x="3.5" y="4" width="13" height="12.5" rx="2"/><path d="M3.5 8h13M7 2.5v3M13 2.5v3"/>`,
  devices: `<rect x="2.5" y="4" width="15" height="10" rx="1.6"/><path d="M7 17h6M10 14v3"/>`,
};
const icon = (k) => `<svg class="ni" viewBox="0 0 20 20" aria-hidden="true">${ICONS[k]}</svg>`;
/* Which sidebar menus are open (by hand or because they hold the page), and which held the page last time. */
const navGroups = { open: {}, here: {} };
function drawNav() {
  const t = state.tab;
  const row = (tab, label, iconKey, extra = "") => `<a href="${esc(pathOf(tab))}" class="nv${tab === t ? " on" : ""}"${tab === t ? ` aria-current="page"` : ""} data-tab="${esc(tab)}">${icon(iconKey)}<span class="nl">${esc(label)}</span>${extra}</a>`;
  const creator = (h) => `<a href="${esc(pathOf(h))}" class="nv nc${h === t ? " on" : ""}"${h === t ? ` aria-current="page"` : ""} data-h="${esc(h)}">${avatarImg(h, 20)}<span class="nl">${esc(nameOf(h))}</span><i class="dot"></i></a>`;
  /* A creator whose profile isn't built yet: their name, and under it that it's in progress. */
  const pending = (h) => `<a href="${esc(pathOf(h))}" class="nv nc np${h === t ? " on" : ""}"${h === t ? ` aria-current="page"` : ""} data-pending="${esc(h)}">${avatarImg(h, 20)}<span class="nl"><span class="np-n">${esc(nameOf(h))}</span><span class="np-s">${PENDING_NOTE}</span></span></a>`;
  /* Studio isn't listed: Create is the page for making carousels. Its address still opens it. */
  /* The top section: Create (the main page, filled), then Creators and Sprints as menus that open in place, then
     Engine and Changelog. A menu holding the page you are on opens by itself; otherwise it stays as you left it. */
  const sprintTabs = ["remix", "sprint1", "updates"];
  const inCreators = t === "creators" || CREATORS.includes(t) || pendingList().includes(t);
  const inSprints = sprintTabs.includes(t);
  for (const [g, inside] of [["creators", inCreators], ["sprints", inSprints]]) {
    if (inside && navGroups.here[g] !== true) navGroups.open[g] = true;
    navGroups.here[g] = inside;
  }
  const group = (g, label, iconKey, href, rows) => {
    const open = !!navGroups.open[g], here = g === "creators" ? inCreators : inSprints, pageOn = g === "creators" && t === "creators";
    const chev = `<svg class="ng-c" viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 5 5 5-5 5"/></svg>`;
    /* With an address, the name opens it and the arrow opens the menu; without one, the whole row is the toggle. */
    const head = href
      ? `<div class="ng-h${here ? " here" : ""}"><a href="${esc(href)}" class="nv ng-n${pageOn ? " on" : ""}"${pageOn ? ` aria-current="page"` : ""} data-g="${g}">${icon(iconKey)}<span class="nl">${esc(label)}</span></a><button type="button" class="ng-t" data-g="${g}" aria-expanded="${open}" aria-controls="ng-${g}" aria-label="${open ? "Hide" : "Show"} ${esc(label.toLowerCase())}">${chev}</button></div>`
      : `<div class="ng-h${here ? " here" : ""}"><button type="button" class="nv ng-n ng-t ng-whole" data-g="${g}" aria-expanded="${open}" aria-controls="ng-${g}">${icon(iconKey)}<span class="nl">${esc(label)}</span>${chev}</button></div>`;
    return `<div class="ng${open ? " open" : ""}" data-g="${g}">${head}<div class="ng-b" id="ng-${g}" role="group" aria-label="${esc(label)}"${open ? "" : " inert"}><div class="ng-in">${rows}</div></div></div>`;
  };
  const sprintRow = (tab, label, on) => `<a href="${esc(pathOf(tab))}" class="nv ns${on ? " on" : ""}"${on ? ` aria-current="page"` : ""} data-tab="${esc(tab)}"><span class="nl">${esc(label)}</span></a>`;
  const sprints = sprintRow("remix", "Sprint 2", t === "remix" || t === "updates") + sprintRow("sprint1", "Sprint 1", t === "sprint1");
  const creators = navCreators(CREATORS, pendingList()).map(([h, p]) => (p ? pending(h) : creator(h))).join("");
  const html = `${row("jobs", "Create", "create", `<span id="live" class="nb"></span>`).replace('class="nv', 'class="nv nv-main')}
    ${group("creators", "Creators", "creators", pathOf("creators"), creators)}
    ${group("sprints", "Sprints", "remix", pathOf("remix"), sprints)}
    ${row("engine", "Engine", "engine")}${row("changelog", "Changelog", "changelog")}${row("fixes", "Fix report", "fixes")}
    <p class="nh">More</p>${row("quality", "Quality", "quality")}${STUDIES.map(([id, l]) => row(id, l, id)).join("")}`;
  const list = $("#nav-list");
  if (list.dataset.html !== html) {
    /* The highlight leaves the page with the old rows; put back, it restarts from where it was drawn, mid-glide
       or not, instead of from its last target. */
    const hl = $("#nav-hl"), cs = hl && getComputedStyle(hl), at = cs && { t: cs.transform, h: cs.height };
    list.innerHTML = thumbify(html);
    list.dataset.html = html;
    if (hl) {
      list.prepend(hl);
      if (at.t && at.t !== "none") { hl.style.transition = "none"; hl.style.transform = at.t; hl.style.height = at.h; getComputedStyle(hl).transform; hl.style.transition = ""; }
    }
  }
  navHighlight();
}
/* The current item's soft highlight is one shape that glides from the row you were on to the row you are on, on
   transform alone. It is the same node across redraws, so the glide starts from where it is, even mid-way. */
function navHighlight() {
  const list = $("#nav-list");
  let on = $(".nv.on", list);
  /* Create wears its own fill, so the shape steps aside; a page inside a closed menu is marked on the menu's name. */
  if (on?.classList.contains("nv-main")) on = null;
  /* The menu's name sits in its own positioned head, so the head is what's measured. */
  const shut = on?.closest(".ng:not(.open)");
  if (shut) on = $(".ng-h", shut);
  else if (on?.classList.contains("ng-n")) on = on.closest(".ng-h");
  let hl = $("#nav-hl");
  if (!hl) { hl = document.createElement("i"); hl.id = "nav-hl"; hl.setAttribute("aria-hidden", "true"); list.prepend(hl); }
  if (!on) return list.classList.remove("hl");
  const first = !list.classList.contains("hl");
  if (first) hl.style.transition = "none";
  getComputedStyle(hl).transform; // the glide starts from where the shape is drawn now
  hl.style.transform = `translateY(${on.offsetTop}px)`;
  hl.style.height = `${on.offsetHeight}px`;
  if (first) { getComputedStyle(hl).transform; hl.style.transition = ""; list.classList.add("hl"); }
}

/* A sidebar menu opens and closes in place (its height eases open on the shared layout timing); the highlight
   follows the rows that move under it, frame by frame, while it does. */
function navGroup(g, open) {
  const box = $(`#nav-list .ng[data-g="${g}"]`);
  if (!box) return;
  navGroups.open[g] = open ?? !navGroups.open[g];
  const on = navGroups.open[g];
  box.classList.toggle("open", on);
  $(".ng-b", box).inert = !on;
  for (const b of $$(`.ng-t[data-g="${g}"]`, box)) {
    b.setAttribute("aria-expanded", String(on));
    if (!b.classList.contains("ng-whole")) b.setAttribute("aria-label", `${on ? "Hide" : "Show"} ${g}`);
  }
  const hl = $("#nav-hl"), end = performance.now() + (RM ? 0 : MOTION.layout * 1000 + 60);
  if (hl) hl.style.transition = "none";
  const follow = () => {
    navHighlight();
    if (performance.now() < end) return requestAnimationFrame(follow);
    if (hl) { getComputedStyle(hl).transform; hl.style.transition = ""; }
  };
  follow();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest?.("#nav-list .ng-t");
  if (t) navGroup(t.dataset.g);
});

/* Open and close the sidebar. On a computer it slides away and the page follows it; the choice is remembered.
   On a phone it is a sheet over the page. Only transform and opacity move. */
const PHONE = matchMedia("(max-width: 860px)");
PHONE.addEventListener("change", () => navHighlight());
function navToggle(open) {
  const root = document.documentElement;
  if (PHONE.matches) {
    root.classList.toggle("nav-open", open ?? !root.classList.contains("nav-open"));
    return;
  }
  const closing = open === undefined ? !root.classList.contains("nav-closed") : !open;
  /* The page and the page's name move with the sidebar (FLIP: drawn at the new place, then slid from the old).
     Where they stand is read with any slide still under way, so a second click mid-way reverses from there; the
     name is measured on its own, since the sidebar's button comes and goes beside it. The slide moves <main>, not
     #view: #view carries the page's own entrance, which would cancel a slide on the same element mid-way. */
  const v = $("main"), bar = $(".bar-l"), who = $("#who");
  const pageX = () => $("#view").firstElementChild?.getBoundingClientRect().left ?? 0, whoX = () => who.getBoundingClientRect().left;
  const p0 = pageX(), w0 = whoX();
  gsap.killTweensOf([v, bar], "x");
  gsap.set([v, bar], { x: 0 });
  root.classList.toggle("nav-closed", closing);
  try { localStorage.setItem("carousel:nav", closing ? "closed" : "open"); } catch {}
  const p1 = pageX(), w1 = whoX();
  const slide = (el, dx) => (!RM && dx ? gsap.fromTo(el, { x: dx }, { x: 0, duration: MOTION.layout, ease: MOTION.ease, clearProps: "transform" }) : gsap.set(el, { clearProps: "transform" }));
  slide(v, p0 - p1);
  slide(bar, w0 - w1);
  (closing ? $("#nav-btn") : $("#nav-x"))?.focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#nav-x, #nav-btn")) return navToggle();
  if (e.target.closest("#nav-scrim") || (PHONE.matches && e.target.closest("#nav a"))) navToggle(false);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.documentElement.classList.contains("nav-open")) navToggle(false);
  // ⌘\ (Ctrl+\ elsewhere) opens and closes the sidebar, as in Notion.
  if ((e.metaKey || e.ctrlKey) && e.key === "\\") { e.preventDefault(); navToggle(); }
});
// Transitions only once the first frame is drawn, so a remembered closed sidebar doesn't slide shut on load.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("nav-ready")));

/* Moving between pages without reloading: links to /slides/internal/… go through history, and Back and Forward redraw. */
function go(href, replace) {
  const url = new URL(href, location.href);
  const same = url.pathname === location.pathname;
  history[replace ? "replaceState" : "pushState"](null, "", url.pathname + url.hash);
  if (same && url.hash) return toAnchor(true);
  onRoute();
}
function onRoute() {
  const next = route();
  if (next.tab === state.tab && next.view === state.view) return toAnchor(true);
  Object.assign(state, next);
  draw();
}
/* An anchor in the address (#v0.0.2 on the changelog) is scrolled to once its page is drawn. */
function toAnchor(smooth) {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id && document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY - 72;
  smooth && !RM ? gsap.to(window, { scrollTo: { y }, duration: T(0.6), ease: "expo.inOut" }) : scrollTo(0, y);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
  const url = new URL(a.getAttribute("href"), location.href);
  if (url.origin !== location.origin || !(url.pathname === BASE || url.pathname.startsWith(`${BASE}/`))) return;
  e.preventDefault();
  go(url.href);
});
addEventListener("popstate", onRoute);
/* A leftover old anchor (#jobs, #<creator>/sandbox) clicked inside the page goes to its new address. */
addEventListener("hashchange", () => {
  const old = legacyPath(location.hash, (h) => CREATORS.includes(h));
  if (old) go(old, true);
  else toAnchor(true);
});

function render() {
  const t = state.tab, accts = accounts();
  if (isPending(t)) return pendingView(t);
  if (isCreator(t) && state.deep[t]) return creatorView(t, accts.find((x) => x.handle === t));
  if (t === "jobs") return jobsView();
  /* The Studio draws itself (audit-studio.js): this is only where it goes. */
  if (t === "studio") return `<h1>Studio</h1><p class="sub">Describe a carousel and it's made from the house profile, the one visitors use.</p><div id="studio"></div>`;
  if (t === "remix") return remixView();
  if (t === "sprint1") return sprintOneView();
  if (t === "fixes") return fixesView();
  if (t === "creators") return creatorsView();
  if (t === "updates") return updatesView(state.view !== "analysis" ? state.view : null);
  if (t === "engine") return engineView();
  if (t === "changelog") return changelogView();
  if (t === "quality") return qualityView();
  if (t === "fonts") return fontsView(state.john, accts);
  if (t === "devices") return deviceView(state.devices);
  if (t === "detext") return detextView();
  if (REELS.includes(t)) return reelsView(state.reels);
  const a = accts.find((x) => x.handle === t);
  if (a) return account(a);
  // A creator the pipeline knows but hasn't analysed yet: where their run is, until it is.
  if (isCreator(t) && state.loaded) return `<h1>${esc(nameOf(t))}</h1><p class="sub">Not analysed yet.</p>${state.progress?.[t]?.steps ? `<div class="prog" id="prog">${progressView(t)}</div>` : ""}${stanSection(t)}`;
  return `<h1>${esc(nameOf(t))}</h1><p class="empty">${state.loaded ? "There is no page here." : "Loading…"}</p>`;
}
function accounts() {
  const done = state.manifest?.accounts || [];
  return [...new Set([...HANDLES, ...done.map((a) => a.handle)])].map((h) => {
    const m = done.find((a) => a.handle === h) || {}, c = state.collected.find((a) => a.handle === h) || {};
    return { ...c, ...m, handle: h, posts: m.posts?.length ? m.posts : c.posts, comparisons: m.comparisons?.length ? m.comparisons : c.comparisons, studied: !!m.handle };
  });
}

let drawing = null, drawn = "";
/* Swap the page: the old one fades out where it is, the new one rises in as one piece. quiet: redraw in place, keeping the scroll.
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
    if (state.tab !== "jobs") $("#bar-st")?.remove(); // the Create page's status goes with it
    v.dataset.view = isCreator(state.tab) ? state.view : ["jobs", "creators", "remix", "updates", "fixes", "engine", "changelog", "quality", "studio"].includes(state.tab) ? state.tab : state.tab === "sprint1" ? "remix" : state.tab === "detext" ? "recycle" : "study";
    // The page's CSS keys off body[data-view], not body:has(#view[data-view]): a :has() over the whole page made
    // every element added anywhere (the editor adds hundreds as it measures words) restyle the page.
    document.body.dataset.view = v.dataset.view;
    after();
    if (quiet) { restore(); scrollTo(0, y); return; }
    scrollTo(0, 0);
    toAnchor();
    /* No transform is left on the view: on a phone Create's composer is fixed to the screen, and a transformed
       ancestor would pin it to the page instead. */
    if (first || RM) return gsap.set(v, { opacity: 1, clearProps: "transform" });
    gsap.set(v, { opacity: 1, clearProps: "transform" });
    if (state.tab === "jobs") return jobsEnter(v);
    if (state.tab === "engine") return;
    /* One entrance for the page as a whole: moving between pages is frequent, so nothing inside it waits its turn. */
    drawing = gsap.fromTo(v, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: MOTION.base, ease: MOTION.ease, overwrite: true, clearProps: "transform" });
  };
  drawBar();
  if (first || quiet) return swap();
  drawing?.kill();
  /* The old page fades where it is (no drift), quickly, so the new one is not kept waiting. */
  drawing = gsap.to(v, { opacity: 0, duration: T(0.09), ease: "power1.out", overwrite: true, onComplete: swap });
}
function after() {
  const v = $("#view");
  if (state.tab === "studio") CarouselStudio.mount($("#studio"));
  else CarouselStudio.unmount();
  if (isCreator(state.tab) && state.deep[state.tab]) afterCreator();
  if (state.tab === "jobs") jobsAfter();
  if (state.tab === "remix") remixAfter();
  if (state.tab === "sprint1") s1After();
  if (state.tab === "changelog") changelogAfter();
  if (state.tab === "quality") qualityAfter();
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

load();
