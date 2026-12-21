/* ---------- Posts: every post the engine studied for a creator, as an Instagram profile grid ----------
   At the top, a screenshot of their real Instagram grid when one is kept (<h>/profile-grid*.png), to set it against.
   The set is the creator's analysis (<h>/analysis.json `posts`): the carousels and reels whose slides and frames
   were read and measured, the same set "Trained on N carousels" counts. Their pictures come from the private
   store (<h>/examples/), through /audit/files like every other picture here; nothing about them lives in this code.
   A post can be kept off this tab without leaving the training set: <h>/trained/page.json { hide: [shortcode] }
   (named for the tab's first name),
   private like the rest. The grid waits for that list, so a hidden post never shows, even for a moment.
   Newest first: the analysis doesn't know which posts are pinned. A tile opens the post: its slides (or a reel's
   frames) large, a strip of them, and the caption.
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
  const hide = tpHide[h];
  return hide ? sortedPosts(state.deep[h]).filter(([id]) => !hide.has(id)) : null;
}
function trainedPage(h, A) {
  const posts = tpPosts(h);
  if (!posts) return `${hero(h)}<section class="wide tp"><div class="wide-h"><h2 id="tp-h" data-toc>Posts</h2></div><p class="empty">Loading…</p></section>`;
  const reels = posts.filter(([, p]) => tpReel(p)).length, cars = posts.length - reels;
  const parts = [cars && plural(cars, "carousel"), reels && plural(reels, "reel")].filter(Boolean).join(" and ");
  return `${hero(h)}${tpProfile(h)}
    <section class="wide tp"><div class="wide-h"><h2 id="tp-h" data-toc>Posts <small class="count">${posts.length}</small></h2>
      <p class="note">${parts || "Nothing yet"}: every post the engine studied for ${esc(nameOf(h))}, newest first.</p>
      ${tpHasGens(h) ? `<div class="bar-row"><label class="switch"><input type="checkbox" id="tp-mix" ${state.tpMix ? "checked" : ""}>Mix in remixes</label></div>` : ""}</div>
      ${posts.length ? tpGrid(h, posts) : `<p class="empty">No posts studied for this account yet.</p>`}</section>`;
}
const tpHasGens = (h) => typeof rxReels === "function" && rxReels().some((j) => j.handle === h);
/* The run each of their reels' Remix cards shows (the Remix page's own pick), newest first. */
const tpGens = (h) => (tpHasGens(h) && rx.rules !== undefined ? rxPick(rxReels().filter((j) => j.handle === h)) : []).sort((a, b) => madeAt(b) - madeAt(a));
function tpGrid(h, posts) {
  const tiles = posts.map(([id, p], i) => tpTile(h, id, p, i));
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
function tpTile(h, id, p, i) {
  const k = tpKind(p), n = p.slides.length;
  const label = `${k === "reel" ? "Reel" : k === "carousel" ? "Carousel" : "Post"}${dateOf(p.date) ? `, ${dateOf(p.date)}` : ""}, ${plural(n, k === "reel" ? "frame" : "slide")}`;
  return `<button type="button" class="tp-t" data-tp="${i}" aria-label="${esc(label)}">
    <img src="${esc(src(EXF(p.slides[0], h)))}" alt="" loading="lazy" decoding="async">${k ? `<span class="tp-k" title="${k === "reel" ? "Reel" : "Carousel"}">${TP_ICON[k]}</span>` : ""}</button>`;
}

/* The post, open: on dark, its slide large with arrows, the others in a strip under it, and the caption beside. */
const tp = { h: null, posts: [], at: 0, i: 0, from: null };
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
  gsap.fromTo("#tp .tp-card", { scale: 0.97, y: 8 }, { scale: 1, y: 0, duration: T(0.28), ease: "expo.out" });
  $("#tp .tp-x")?.focus({ preventScroll: true });
}
function tpDraw() {
  const [id, p] = tp.posts[tp.at] || [];
  if (!p) return;
  const h = tp.h, k = tpKind(p), n = p.slides.length, acct = acctOf(h, p);
  $("#tp").innerHTML = `<div class="tp-bg"></div><div class="tp-card">
    <div class="tp-stage"><img class="tp-big" alt="" src="${esc(src(EXF(p.slides[tp.i], h)))}">
      ${n > 1 ? `<button type="button" class="tp-a tp-p" aria-label="Previous ${k === "reel" ? "frame" : "slide"}">${TP_ICON.prev}</button><button type="button" class="tp-a tp-n" aria-label="Next ${k === "reel" ? "frame" : "slide"}">${TP_ICON.next}</button><span class="tp-c">${tp.i + 1} / ${n}</span>` : ""}</div>
    <aside class="tp-side">
      <header class="tp-who">${thumbify(avatarImg(h))}<b>${esc(nameOf(h))}</b>${acct !== h ? `<span>@${esc(acct)}</span>` : ""}<button type="button" class="tp-x" aria-label="Close">${TP_ICON.close}</button></header>
      <p class="tp-m">${[k === "reel" ? "Reel" : k === "carousel" ? "Carousel" : "Post", dateOf(p.date), plural(n, k === "reel" ? "frame" : "slide")].filter(Boolean).map(esc).join(" · ")}</p>
      ${n > 1 ? `<div class="tp-s">${thumbify(p.slides.map((f, j) => `<button type="button" class="${j === tp.i ? "on" : ""}" data-tpi="${j}" aria-label="${k === "reel" ? "Frame" : "Slide"} ${j + 1}"><img src="${esc(src(EXF(f, h)))}" alt=""></button>`).join(""))}</div>` : ""}
      <div class="tp-cap">${p.caption ? esc(p.caption) : `<span class="tp-none">No caption.</span>`}</div>
      <a class="btn tp-ig" href="https://www.instagram.com/${k === "reel" ? "reel" : "p"}/${esc(id)}/" target="_blank" rel="noreferrer">Instagram ↗</a>
    </aside></div>`;
}
function tpTurn(d) {
  const n = tp.posts[tp.at]?.[1].slides.length || 0;
  if (n < 2) return;
  tpGo((tp.i + d + n) % n);
}
function tpGo(i) {
  const [, p] = tp.posts[tp.at] || [];
  if (!p || i === tp.i) return;
  tp.i = i;
  $("#tp .tp-big").src = src(EXF(p.slides[i], tp.h));
  $("#tp .tp-c").textContent = `${i + 1} / ${p.slides.length}`;
  $$("#tp .tp-s button").forEach((b, j) => b.classList.toggle("on", j === i));
  $("#tp .tp-s button.on")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function tpClose() {
  const el = $("#tp");
  if (!el?.classList.contains("on")) return;
  gsap.to(el, { opacity: 0, duration: T(0.16), ease: "power2.in", onComplete: () => { el.classList.remove("on"); el.innerHTML = ""; document.documentElement.style.overflow = ""; } });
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
  const s = e.target.closest("[data-tpi]");
  if (s) return tpGo(+s.dataset.tpi);
  // The dark around the post closes it; anything on the card doesn't.
  if (e.target.closest(".tp-x") || !e.target.closest(".tp-card")) tpClose();
});
document.addEventListener("keydown", (e) => {
  if (!$("#tp")?.classList.contains("on")) return;
  if (e.key === "Escape") { e.stopPropagation(); tpClose(); }
  else if (e.key === "ArrowLeft") tpTurn(-1);
  else if (e.key === "ArrowRight") tpTurn(1);
}, true);
