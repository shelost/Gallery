/* ---------- Posts: every post the engine studied for a creator, as an Instagram profile grid ----------
   At the top, a screenshot of their real Instagram grid when one is kept (<h>/profile-grid*.png), to set it against.
   The set is the creator's analysis (<h>/analysis.json `posts`): the carousels and reels whose slides and frames
   were read and measured, the same set "Trained on N carousels" counts. Their pictures come from the private
   store (<h>/examples/), through /audit/files like every other picture here; nothing about them lives in this code.
   A post can be kept off this tab without leaving the training set: <h>/trained/page.json { hide: [shortcode] }
   (named for the tab's first name),
   private like the rest. The grid waits for that list, so a hidden post never shows, even for a moment.
   Newest first: the analysis doesn't know which posts are pinned. A tile opens the post as Instagram opens it
   (below: its post viewer for a carousel, its reel viewer for a reel).
   "Mix in remixes" puts Assembly's carousels remade from their reels among them, to judge whether they blend in:
   the run each Remix card shows, its cover drawn by the renderer, spread evenly through the grid, marked only by
   a small dot on hover. One opens in the carousel editor, as on Remix. */
const TP_ICON = {
  // lucide "copy" and "clapperboard", drawn in their own stroke style.
  carousel: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  reel: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
};
const tpReel = (p) => /reel|clip|video/i.test(p.kind || "");
const tpKind = (p) => (tpReel(p) ? "reel" : p.slides.length > 1 ? "carousel" : "");

/* Their real Instagram grid, as captured: asked for once a visit; nothing is drawn until one is there. */
const tpGrids = {};
function tpProfile(h) {
  if (!(h in tpGrids)) {
    tpGrids[h] = [];
    fetch(`/audit/profile-grid?handle=${encodeURIComponent(h)}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : []), () => []).then((g) => {
      tpGrids[h] = Array.isArray(g) ? g.filter((x) => typeof x === "string") : [];
      if (tpGrids[h].length && cur?.h === h && state.view === "posts") draw(false, true);
    });
  }
  const g = tpGrids[h];
  if (!g.length) return "";
  return `<section class="wide tp-ig-grid"><div class="wide-h"><h2 id="tp-ig" data-toc>On Instagram</h2><p class="note">Their profile grid as Instagram shows it, to set the posts below against.</p></div>
    <div class="tp-shots" data-group>${g.map((p) => `<figure><img src="${esc(src(p))}" alt="${esc(nameOf(h))}'s Instagram grid" data-z data-nothumb="1"></figure>`).join("")}</div></section>`;
}
const tpHide = {};
function tpPosts(h) {
  if (!(h in tpHide)) {
    tpHide[h] = undefined;
    getJson(`${h}/trained/page.json`).catch(() => null).then((r) => {
      tpHide[h] = new Set(Array.isArray(r?.hide) ? r.hide.map(String) : []);
      if (cur?.h === h && state.view === "posts") draw(false, true);
    });
  }
  tpVidsLoad(h);
  const hide = tpHide[h];
  const acct = state.acct[h];
  return hide ? sortedPosts(state.deep[h]).filter(([id, p]) => !hide.has(id) && (!acct || acctOf(h, p) === acct)) : null;
}
function trainedPage(h, A) {
  const posts = tpPosts(h);
  if (!posts) return `${hero(h)}<section class="wide tp"><div class="wide-h"><h2 id="tp-h" data-toc>Posts</h2></div><p class="empty">Loading…</p></section>`;
  const reels = posts.filter(([, p]) => tpReel(p)).length, cars = posts.length - reels;
  const parts = [cars && plural(cars, "carousel"), reels && plural(reels, "reel")].filter(Boolean).join(" and ");
  return `${hero(h)}${tpProfile(h)}
    <section class="wide tp"><div class="wide-h"><h2 id="tp-h" data-toc>Posts <small class="count">${posts.length}</small></h2>
      <p class="note" id="tp-n">${parts || "Nothing yet"}: every post the engine studied for ${esc(nameOf(h))}${state.acct[h] ? ` on @${esc(state.acct[h])}` : ""}, newest first.</p>
      ${acctSeg(h, A)}
      ${tpHasGens(h) ? `<div class="bar-row"><label class="switch"><input type="checkbox" id="tp-mix" ${state.tpMix ? "checked" : ""}>Mix in remixes</label></div>` : ""}</div>
      ${posts.length ? tpGrid(h, posts) : `<p class="empty">No posts studied for this account yet.</p>`}</section>`;
}
const tpHasGens = (h) => typeof rxReels === "function" && rxReels().some((j) => j.handle === h);
/* The run each of their reels' Remix cards shows (the Remix page's own pick), newest first. */
const tpGens = (h) => (tpHasGens(h) && rx.rules !== undefined ? rxPick(rxReels().filter((j) => j.handle === h)) : []).sort((a, b) => madeAt(b) - madeAt(a));
function tpGrid(h, posts) {
  const many = postAccounts(h, state.deep[h]).length > 1;
  const tiles = posts.map(([id, p], i) => tpTile(h, id, p, i, many));
  const gens = state.tpMix ? tpGens(h) : [];
  // Spread evenly: the k-th remix goes about (k + 1/2) / m of the way down the grid.
  const all = tiles.length + gens.length;
  gens.forEach((j, k) => tiles.splice(Math.min(tiles.length, Math.round(((k + 0.5) * all) / gens.length)), 0, tpGenTile(j)));
  return `<div class="tp-g" id="tp-g">${tiles.join("")}</div>`;
}
const tpGenTile = (j) => `<button type="button" class="tp-t tp-gen" data-tpg="${esc(j.id)}" aria-label="Remix of a reel"><span class="tp-ph"></span><span class="tp-k">${TP_ICON.carousel}</span><i class="tp-dot" title="Remix"></i></button>`;
/* A remix's cover is drawn once its tile comes near the screen. Its copy is the one its Remix card shows: the
   engine's own (carousel.original.json) where the cloud kept one apart, else the run's carousel. */
const tpCovers = {};
async function tpCover(j) {
  const base = `${j.handle}/gens/${j.id}`;
  const orig = await getJson(`${base}/carousel.original.json`).catch(() => null).then((c) => (c?.slides ? placed(c).catch(() => null) : null));
  const d = (rxEditedOn(j) && rx.ed[rxKey(j)]) || orig || (await draftOf(j).catch(() => null));
  if (!d?.slides?.length) throw new Error("no draft");
  return d;
}
const tpSeen = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    tpSeen.unobserve(e.target);
    const t = e.target, j = jobOf(cur.h, t.dataset.tpg);
    if (!j) continue;
    const k = rxKey(j);
    (tpCovers[k] ??= tpCover(j))
      .then((d) => slideUrl(d, 0, 540, t))
      .then((u) => {
        if (!t.isConnected) return;
        const img = new Image();
        img.alt = "";
        img.onload = () => t.classList.add("in");
        img.src = u;
        $(".tp-ph", t)?.replaceWith(img);
      })
      .catch(() => { tpCovers[k] = undefined; t.classList.add("bad"); });
  }
}, { rootMargin: "400px" });
function tpAfter() {
  for (const t of $$("#tp-g .tp-gen")) tpSeen.observe(t);
}
function tpRedraw() {
  const g = $("#tp-g"), A = state.deep[cur.h];
  if (!g || !A) return;
  const tmp = document.createElement("div");
  const posts = tpPosts(cur.h);
  if (!posts) return;
  tmp.innerHTML = thumbify(tpGrid(cur.h, posts));
  g.replaceWith(tmp.firstElementChild);
  tpAfter();
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "tp-mix") return;
  state.tpMix = e.target.checked;
  // Which run a reel shows turns on its quality record and the Remix page's hidden list: both are read first.
  if (state.tpMix) await rxLoadQuality().catch(() => {});
  tpRedraw();
});
function tpTile(h, id, p, i, many) {
  const k = tpKind(p), n = p.slides.length, a = acctOf(h, p);
  const label = `${k === "reel" ? "Reel" : k === "carousel" ? "Carousel" : "Post"}${many ? ` on @${a}` : ""}${dateOf(p.date) ? `, ${dateOf(p.date)}` : ""}, ${plural(n, k === "reel" ? "frame" : "slide")}`;
  return `<button type="button" class="tp-t" data-tp="${i}" aria-label="${esc(label)}">
    <img src="${esc(src(EXF(p.slides[0], h)))}" alt="" loading="lazy" decoding="async">${k ? `<span class="tp-k" title="${k === "reel" ? "Reel" : "Carousel"}">${TP_ICON[k]}</span>` : ""}${many ? `<span class="tp-a">@${esc(a)}</span>` : ""}</button>`;
}

/* ---------- The post, open, as Instagram opens it ----------
   A carousel (or a single picture) opens in Instagram's post viewer: on desktop the slides on the left and a
   panel beside them (the account, the caption as the first comment, the action row, the date, "Add a comment…");
   under 736px, Instagram's mobile post page (a "Post" bar, the slides full width, the dots in the action row,
   the caption under it). The slides sit on a scroll-snap track, so a trackpad or a finger swipes them natively;
   the arrows and ←/→ step them, and past either end ←/→ step to the next post.
   A reel opens in Instagram's reel viewer: a 9:16 column with the account, caption and audio over its foot and
   the action column beside it (inside it on a phone). A reel whose video is stored (<h>/reels/<code>.mp4, served
   by /audit/reel/<h>/<code>) plays as Instagram plays it: muted and looping from its first frame, a click or tap
   pauses and plays it, the speaker in its corner turns the sound on for every reel after it, and on a phone a
   swipe up or down changes reel. With reduced motion it waits for a tap. A reel with no video stored shows its
   first frame and says so.
   The hearts, comments, shares, saves and "Follow" are drawn only; nothing here acts on Instagram. */
const IG_ICON = {
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/></svg>`,
  send: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>`,
  save: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/></svg>`,
  more: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
  smile: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>`,
  music: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  up: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`,
  down: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  // lucide "volume-x", "volume-2" and "play".
  muted: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`,
  sound: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>`,
};
/* Instagram's two clocks: "18w" beside the caption, "April 26" (with the year when it isn't this one) under the actions. */
function igAgo(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  return s < 60 ? "now" : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : s < 604800 ? `${Math.floor(s / 86400)}d` : `${Math.floor(s / 604800)}w`;
}
function igDay(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const same = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", ...(same ? {} : { year: "numeric" }) });
}
const igBtn = (icon, label, cls = "") => `<button type="button" class="ig-i ${cls}" aria-label="${label}" tabindex="-1">${IG_ICON[icon]}</button>`;
const igAv = (h) => thumbify(avatarImg(h));

const tp = { h: null, posts: [], at: 0, i: 0, from: null, sound: false };
/* Which of a creator's reels have a video stored, asked once a visit when their Posts tab first draws. */
const tpVids = {};
function tpVidsLoad(h) {
  if (h in tpVids) return;
  tpVids[h] = undefined;
  fetch(`/audit/reel/${encodeURIComponent(h)}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : []), () => []).then((c) => {
    tpVids[h] = new Set(Array.isArray(c) ? c.map(String) : []);
    // A reel opened before the list came back gets its video now.
    const [id, p] = tp.posts[tp.at] || [];
    if (tp.h === h && $("#tp")?.classList.contains("is-reel") && p && tpVids[h].has(id)) tpDraw();
  });
}
const tpHasVid = (h, id) => !!tpVids[h]?.has(id);
function tpOpen(h, at, from) {
  Object.assign(tp, { h, posts: tpPosts(h) || [], at, i: 0, from });
  let el = $("#tp");
  if (!el) {
    document.body.insertAdjacentHTML("beforeend", `<div id="tp" role="dialog" aria-modal="true" aria-label="Post"></div>`);
    el = $("#tp");
  }
  tpDraw();
  el.classList.add("on");
  document.documentElement.style.overflow = "hidden";
  gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: T(0.2), ease: "power2.out" });
  gsap.fromTo("#tp .ig-card", { scale: 0.97 }, { scale: 1, duration: T(0.24), ease: "expo.out" });
  $("#tp .tp-x")?.focus({ preventScroll: true });
}
function tpDraw() {
  const [id, p] = tp.posts[tp.at] || [];
  if (!p) return;
  const el = $("#tp");
  const reel = tpKind(p) === "reel";
  el.className = `on ${reel ? "is-reel" : "is-post"}`;
  el.setAttribute("aria-label", reel ? "Reel" : "Post");
  const prev = tp.at > 0, next = tp.at < tp.posts.length - 1;
  const nav = reel
    ? `<div class="ig-pn ig-pn-v">${prev ? `<button type="button" class="ig-go tp-pp" aria-label="Previous reel">${IG_ICON.up}</button>` : ""}${next ? `<button type="button" class="ig-go tp-np" aria-label="Next reel">${IG_ICON.down}</button>` : ""}</div>`
    : `${prev ? `<button type="button" class="ig-go ig-go-l tp-pp" aria-label="Previous post">${TP_ICON.prev}</button>` : ""}${next ? `<button type="button" class="ig-go ig-go-r tp-np" aria-label="Next post">${TP_ICON.next}</button>` : ""}`;
  el.innerHTML = `<div class="tp-bg"></div><button type="button" class="tp-x" aria-label="Close">${TP_ICON.close}</button>${nav}${reel ? igReel(id, p) : igPost(id, p)}`;
  igVidStart();
  const track = $("#tp .ig-track");
  if (track) {
    track.addEventListener("scroll", igOnScroll, { passive: true });
    igSync();
  }
}

/* A carousel or a picture: Instagram's post viewer. */
function igPost(id, p) {
  const h = tp.h, acct = acctOf(h, p), n = p.slides.length;
  const dots = n > 1 ? `<div class="ig-dots" aria-hidden="true">${p.slides.map((_, j) => `<i class="${j === 0 ? "on" : ""}"></i>`).join("")}</div>` : "";
  const who = `<header class="ig-head">${igAv(h)}<span class="ig-u">${esc(acct)}</span><span class="ig-dot">•</span><span class="ig-follow">Follow</span>
    <a class="ig-i ig-more" href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noreferrer" aria-label="Open on Instagram" title="Open on Instagram">${IG_ICON.more}</a></header>`;
  const actions = `<section class="ig-acts"><span class="ig-l">${igBtn("heart", "Like")}${igBtn("comment", "Comment")}${igBtn("send", "Share")}</span>${dots.replace("ig-dots", "ig-dots ig-dots-m")}${igBtn("save", "Save", "ig-save")}</section>`;
  const cap = p.caption ? `<span class="ig-u">${esc(acct)}</span> ${esc(p.caption)}` : `<span class="ig-u">${esc(acct)}</span>`;
  return `<div class="ig-card ig-post">
    <div class="ig-bar"><button type="button" class="ig-i tp-back" aria-label="Back">${TP_ICON.prev}</button><b>Post</b><span></span></div>
    <div class="ig-head-m">${who}</div>
    <div class="ig-media">
      <div class="ig-track" tabindex="-1">${p.slides.map((f, j) => `<div class="ig-slide"><img src="${esc(src(EXF(f, h)))}" alt="${esc(`Slide ${j + 1} of ${n}`)}" ${j > 1 ? 'loading="lazy"' : ""} decoding="async" draggable="false"></div>`).join("")}</div>
      ${n > 1 ? `<button type="button" class="ig-arr ig-arr-l tp-p" aria-label="Previous slide" hidden>${TP_ICON.prev}</button><button type="button" class="ig-arr ig-arr-r tp-n" aria-label="Next slide">${TP_ICON.next}</button>` : ""}
      ${slideCount(0, n, "lg")}
      ${dots}
    </div>
    <aside class="ig-side">
      ${who}
      <div class="ig-cmts"><div class="ig-cap">${igAv(h)}<div><p>${cap}</p><time>${esc(igAgo(p.date))}</time></div></div></div>
      ${actions}
      <time class="ig-day" datetime="${esc(p.date || "")}">${esc(igDay(p.date))}</time>
      <div class="ig-add">${igBtn("smile", "Emoji")}<span>Add a comment…</span><b>Post</b></div>
    </aside>
    <div class="ig-foot-m">${actions}<p class="ig-cap-m">${cap}</p><time class="ig-day">${esc(igDay(p.date))}</time></div>
  </div>`;
}

/* A reel: Instagram's reel viewer, its first frame standing in for the video until one is stored. */
function igReel(id, p) {
  const h = tp.h, acct = acctOf(h, p);
  const cap = (p.caption || "").trim();
  const poster = esc(src(EXF(p.slides[0], h)));
  const media = tpHasVid(h, id)
    ? `<video class="ig-v" src="/audit/reel/${encodeURIComponent(h)}/${encodeURIComponent(id)}" poster="${poster}" playsinline loop muted preload="auto" disablepictureinpicture aria-label="Reel"></video>
      <span class="ig-play" aria-hidden="true">${IG_ICON.play}</span>
      <button type="button" class="ig-snd" aria-label="${tp.sound ? "Mute" : "Unmute"}" aria-pressed="${tp.sound}">${IG_ICON[tp.sound ? "sound" : "muted"]}</button>`
    : `<img src="${poster}" alt="" decoding="async" draggable="false">
      <span class="ig-novid">Video not captured yet</span>`;
  return `<div class="ig-card ig-reel">
    <div class="ig-vid${tpHasVid(h, id) ? " has-v" : ""}">
      ${media}
      <div class="ig-over">
        <div class="ig-who">${igAv(h)}<span class="ig-u">${esc(acct)}</span><span class="ig-dot">•</span><span class="ig-follow">Follow</span></div>
        ${cap ? `<button type="button" class="ig-rcap" aria-expanded="false"><span>${esc(cap)}</span></button>` : ""}
        <div class="ig-aud">${IG_ICON.music}<span>${esc(acct)} · Original audio</span></div>
      </div>
    </div>
    <div class="ig-col">
      ${igBtn("heart", "Like")}${igBtn("comment", "Comment")}${igBtn("send", "Share")}${igBtn("save", "Save")}
      <a class="ig-i" href="https://www.instagram.com/reel/${esc(id)}/" target="_blank" rel="noreferrer" aria-label="Open on Instagram" title="Open on Instagram">${IG_ICON.more}</a>
      <span class="ig-audio">${igAv(h)}</span>
    </div>
  </div>`;
}

/* The reel's video: muted and looping from the start, as Instagram starts one (with the sound on once it has been
   turned on). A browser that won't start it with sound starts it muted; with reduced motion it waits for a tap. */
function igVidStart() {
  const v = $("#tp video.ig-v");
  if (!v) return;
  v.muted = !tp.sound;
  // The play glyph shows only while it is held paused, never in the moment before it starts.
  const box = v.closest(".ig-vid"), held = (on) => box.classList.toggle("paused", on);
  v.addEventListener("play", () => held(false));
  v.addEventListener("pause", () => held(true));
  if (RM) return held(true);
  v.play().catch(() => {
    if (!v.isConnected) return;
    if (v.muted) return held(true);
    tp.sound = false;
    v.muted = true;
    igSndDraw();
    v.play().catch(() => held(true));
  });
}
function igVidToggle() {
  const v = $("#tp video.ig-v");
  if (!v) return;
  if (v.paused) v.play().catch(() => {});
  else v.pause();
}
function igSndDraw() {
  const b = $("#tp .ig-snd");
  if (!b) return;
  b.innerHTML = IG_ICON[tp.sound ? "sound" : "muted"];
  b.setAttribute("aria-label", tp.sound ? "Mute" : "Unmute");
  b.setAttribute("aria-pressed", String(tp.sound));
}
function igSnd() {
  const v = $("#tp video.ig-v");
  tp.sound = !tp.sound;
  if (v) {
    v.muted = !tp.sound;
    if (tp.sound && v.paused && !RM) v.play().catch(() => {});
  }
  igSndDraw();
}

/* On a phone a reel follows the finger up or down, and past a third of a hand's height (or a flick) the next or
   previous one comes in from that side, as Instagram's reels do; at either end it springs back. */
const igSw = { y: 0, x: 0, t: 0, dy: 0, on: false };
document.addEventListener("touchstart", (e) => {
  const r = e.target.closest("#tp.is-reel .ig-reel");
  if (!r || e.touches.length !== 1 || e.target.closest(".ig-rcap[aria-expanded='true']")) return;
  Object.assign(igSw, { y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now(), dy: 0, on: true, card: r, lock: null });
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (!igSw.on) return;
  const dy = e.touches[0].clientY - igSw.y, dx = e.touches[0].clientX - igSw.x;
  igSw.lock ??= Math.abs(dy) > 8 ? "y" : Math.abs(dx) > 8 ? "x" : null;
  if (igSw.lock !== "y") return;
  e.preventDefault();
  const end = (dy < 0 && tp.at >= tp.posts.length - 1) || (dy > 0 && tp.at <= 0);
  igSw.dy = end ? dy / 3 : dy;
  gsap.set(igSw.card, { y: igSw.dy });
}, { passive: false });
document.addEventListener("touchend", () => {
  if (!igSw.on) return;
  igSw.on = false;
  const card = igSw.card, dy = igSw.dy, h = card.offsetHeight || innerHeight;
  if (igSw.lock !== "y") return;
  // A swipe isn't a tap: the click that follows it mustn't pause the reel.
  igSw.swiped = performance.now();
  const fast = Math.abs(dy) / (performance.now() - igSw.t) > 0.5;
  const d = dy < 0 ? 1 : -1, next = tp.at + d;
  if ((Math.abs(dy) > h / 3 || (fast && Math.abs(dy) > 30)) && next >= 0 && next < tp.posts.length) {
    gsap.to(card, { y: -d * h, duration: RM ? 0 : T(0.2), ease: "power2.in", onComplete: () => {
      tpPost(d);
      const fresh = $("#tp .ig-card");
      if (fresh && !RM) gsap.fromTo(fresh, { y: d * h * 0.35, opacity: 0.4 }, { y: 0, opacity: 1, duration: T(0.28), ease: "expo.out", clearProps: "transform,opacity" });
    } });
  } else {
    gsap.to(card, { y: 0, duration: RM ? 0 : T(0.3), ease: "expo.out", clearProps: "transform" });
  }
}, { passive: true });

/* The slide in view follows the track, wherever it was moved from (arrow, key, swipe or trackpad). */
function igOnScroll() {
  cancelAnimationFrame(igOnScroll.f);
  igOnScroll.f = requestAnimationFrame(igSync);
}
function igSync() {
  const t = $("#tp .ig-track");
  if (!t) return;
  const n = t.children.length;
  tp.i = Math.max(0, Math.min(n - 1, Math.round(t.scrollLeft / (t.clientWidth || 1))));
  $$("#tp .ig-dots").forEach((d) => [...d.children].forEach((x, j) => x.classList.toggle("on", j === tp.i)));
  const count = $("#tp .ig-media .slide-n");
  if (count) count.textContent = `${tp.i + 1}/${n}`;
  const l = $("#tp .ig-arr-l"), r = $("#tp .ig-arr-r");
  if (l) l.hidden = tp.i === 0;
  if (r) r.hidden = tp.i === n - 1;
}
function tpGo(i) {
  const t = $("#tp .ig-track");
  if (!t) return;
  t.scrollTo({ left: i * t.clientWidth, behavior: RM ? "auto" : "smooth" });
  tp.i = i;
  igSync();
}
/* ←/→: the next slide, and past the last (or before the first) the next post, as Instagram's keys do. */
function tpTurn(d) {
  const n = $("#tp .ig-track")?.children.length || 1;
  const i = tp.i + d;
  if (i >= 0 && i < n) return tpGo(i);
  tpPost(d);
}
function tpPost(d) {
  const at = tp.at + d;
  if (at < 0 || at >= tp.posts.length) return;
  tp.at = at;
  tp.i = 0;
  tpDraw();
  $("#tp .tp-x")?.focus({ preventScroll: true });
}
function tpClose() {
  const el = $("#tp");
  if (!el?.classList.contains("on")) return;
  $("#tp video.ig-v")?.pause();
  gsap.to(el, { opacity: 0, duration: T(0.16), ease: "power2.in", onComplete: () => { el.className = ""; el.innerHTML = ""; document.documentElement.style.overflow = ""; } });
  tp.from?.focus?.({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const tile = e.target.closest(".tp-t[data-tp]");
  if (tile) return tpOpen(cur.h, +tile.dataset.tp, tile);
  const gen = e.target.closest(".tp-t[data-tpg]");
  const j = gen && jobOf(cur.h, gen.dataset.tpg);
  if (j) { cx.from = gen; return openCx(j, 0); }
  if (!e.target.closest("#tp")) return;
  if (e.target.closest(".tp-p")) return tpTurn(-1);
  if (e.target.closest(".tp-n")) return tpTurn(1);
  if (e.target.closest(".tp-pp")) return tpPost(-1);
  if (e.target.closest(".tp-np")) return tpPost(1);
  const rc = e.target.closest(".ig-rcap");
  if (rc) return rc.setAttribute("aria-expanded", String(rc.getAttribute("aria-expanded") !== "true"));
  if (e.target.closest(".ig-snd")) return igSnd();
  // A click or tap on the playing reel (not on its account, caption or buttons) pauses it, and again plays it.
  if (e.target.closest(".ig-vid.has-v") && !e.target.closest(".ig-who, button, a")) {
    if (performance.now() - (igSw.swiped || 0) > 400) igVidToggle();
    return;
  }
  // The dark around the post closes it; anything on the post doesn't.
  if (e.target.closest(".tp-x, .tp-back") || !e.target.closest(".ig-card")) tpClose();
});
document.addEventListener("keydown", (e) => {
  if (!$("#tp")?.classList.contains("on")) return;
  if (e.key === "Escape") { e.stopPropagation(); tpClose(); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); tpTurn(-1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); tpTurn(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); tpPost(-1); }
  else if (e.key === "ArrowDown") { e.preventDefault(); tpPost(1); }
  else if (e.key === " " && $("#tp video.ig-v")) { e.preventDefault(); igVidToggle(); }
}, true);
