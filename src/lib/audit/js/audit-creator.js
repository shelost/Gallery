/* A creator's four pages.
   Analysis: the summary, set in the creator's own type, then the measurements and their carousels.
   Posts: their real Instagram grid, then every post the engine studied, as that grid (audit-trained.js).
   Library: their fonts, colours and profile, then every photo Assembly can use, each downloadable.
   Sandbox: Assembly's carousels for them, newest first, a prompt to ask for more, and their real carousels below as the oldest. */
function creatorView(h, d) {
  cur = { h };
  const A = AN();
  if (state.view === "library") return libraryPage(h, A);
  if (state.view === "sandbox") return sandboxPage(h, A);
  if (state.view === "posts") return trainedPage(h, A);
  return analysisPage(h, A, d);
}
function afterCreator() {
  if (state.view === "analysis") { afterDeep(); summaryIn(); cloudMount(cur.h); }
  if ($("#lay-part")) segMove($("#lay-part"), true);
  if ($("#lib-f")) segMove($("#lib-f"), true);
  if ($("#acct-f")) segMove($("#acct-f"), true);
  if ($("#ser-f")) segMove($("#ser-f"), true);
  if ($(".heat-g") && !afterCreator.seen?.has(cur.h)) {
    (afterCreator.seen ??= new Set()).add(cur.h);
    heatIn();
  }
  if (state.view === "sandbox") sandboxAfter();
  if (state.view === "posts") tpAfter();
}

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const roleList = (A) => Object.entries(A.roles || {}).sort((a, b) => b[1].n - a[1].n);
/* Their palette: the text and box colours their roles use, most used first. */
function palette(A) {
  const out = new Map();
  for (const [k, r] of roleList(A)) {
    if (r.box?.color && !out.has(r.box.color.toUpperCase())) out.set(r.box.color.toUpperCase(), `${roleName(k).replace(/ in a box| on the photo| on a plain page/, "")} box`);
    if (r.color && !out.has(r.color.toUpperCase())) out.set(r.color.toUpperCase(), `${roleName(k).replace(/ in a box| on the photo| on a plain page/, "")} text`);
  }
  return [...out];
}
/* A role's type as inline CSS at a fixed size, for specimens off the slide. */
function typeCss(r, px, pad) {
  const c = roleCss(r);
  return [`font-family:${c["font-family"]}`, `font-weight:${c["font-weight"]}`, `font-size:${px}px`, `letter-spacing:${c["letter-spacing"]}`, `line-height:${c["line-height"] || 1.3}`, `color:${c.color || "#111"}`,
    r.box ? `background:${r.box.color};padding:${pad || r.cssPad || `${r.box.padY}em ${r.box.padX}em`};border-radius:${r.box.radius}em;box-decoration-break:clone;-webkit-box-decoration-break:clone` : "",
    r.shadow > 0 ? "text-shadow:0 1px 8px rgba(0,0,0,.45)" : ""].filter(Boolean).join(";");
}
const familyOf = (A) => {
  const [, bb] = topRole(A.roles || {}, "body") || [], [, hb] = topRole(A.roles || {}, "heading") || [];
  return { bb, hb, body: famOf(bb || hb), head: famOf(hb || bb) };
};

/* The header the three pages share: who, and how much the study read. */
function trained(h, A) {
  const S = johnStats(A), lib = state.libs?.[h] || {}, reels = isReels(A);
  const photos = (lib.converted || []).length;
  return `<p class="trained">Trained on <b>${plural(S.posts, reels ? "reel" : "carousel")}</b>, <b>${plural(S.slides, reels ? "frame" : "slide")}</b> and <b>${plural(S.lines, "line")}</b> of text${photos ? `, with <b>${plural(photos, "photo")}</b> cleaned of words for Assembly to use` : ""}.</p>`;
}
/* The analysis page's top: the few numbers worth a glance, and the pipeline in one line (its timeline is further down). */
function heroStats(h, A) {
  const S = johnStats(A), reels = isReels(A), photos = (state.libs?.[h]?.converted || []).length;
  const n = (v, label) => `<div><b>${v.toLocaleString("en-US")}</b><span>${label}</span></div>`;
  return `<div class="p-stats">${n(S.posts, reels ? "reels" : "carousels")}${n(S.slides, reels ? "frames" : "slides")}${n(S.lines, "lines read")}${photos ? n(photos, "clean photos") : ""}${progChip(h)}</div>`;
}
function hero(h, size = 72) {
  const me = P(h), accts = accountsOf(h);
  const sub = accts.length > 1
    ? `${me.bio ? `<p class="hero-sub">${esc(me.bio)}</p>` : ""}<div class="accts">${accts.map(acctChip).join("")}</div>`
    : `<p class="hero-sub"><a href="https://www.instagram.com/${esc(h)}/" target="_blank" rel="noreferrer">@${esc(h)}</a>${me.bio ? ` · ${esc(me.bio)}` : ""}</p>`;
  return `<header class="hero">${state.avatars?.[h] ? `<img class="av" style="width:${size}px;height:${size}px" src="${esc(src(EXF("avatar.png", h)))}" alt="">` : avTxt(nameOf(h), size)}
    <div><h1>${esc(nameOf(h))}</h1>${sub}</div></header>`;
}

/* ---------- Connected accounts ----------
   A creator can draw on more than their own handle: other accounts, whole or only some of their posts. The list lives
   with their private data (<h>/accounts.json: [{ handle, scope: "account" | "post", url, name? }]), never in this code;
   each post they bring carries its sourceAccount. Their own handle comes first, and is assumed when the list leaves it out. */
const IG = (h) => `https://www.instagram.com/${encodeURIComponent(h)}/`;
const isHandle = (h) => typeof h === "string" && /^[\w.]{1,40}$/.test(h);
function accountsOf(h) {
  const byHandle = new Map([[h, { handle: h, whole: true, posts: [] }]]);
  for (const a of state.links?.[h] || []) {
    if (!isHandle(a?.handle)) continue;
    const x = byHandle.get(a.handle) || { handle: a.handle, whole: false, posts: [] };
    if (a.scope === "post") { if (/^https:\/\/(www\.)?instagram\.com\//.test(a.url || "")) x.posts.push(a.url); }
    else x.whole = true;
    byHandle.set(a.handle, x);
  }
  return [...byHandle.values()].filter((x) => x.whole || x.posts.length);
}
const acctChip = (a) => {
  const href = a.whole || a.posts.length > 1 ? IG(a.handle) : a.posts[0];
  return `<a class="acct" href="${esc(href)}" target="_blank" rel="noreferrer">@${esc(a.handle)}<small>${a.whole ? "whole account" : plural(a.posts.length, "post")}</small></a>`;
};
const acctOf = (h, p) => (isHandle(p.sourceAccount) ? p.sourceAccount : h);
/* Their posts, newest first, from the account picked above them (all of them unless one is). */
const postsFor = (h, A) => sortedPosts(A).filter(([id, p]) => (!state.acct[h] || acctOf(h, p) === state.acct[h]) && (!state.ser[h] || serOf(h, id) === state.ser[h]));
/* The picker over their posts: All, then each account with posts here. Only when more than one has any. */
function acctSeg(h, A) {
  const n = {};
  for (const [, p] of sortedPosts(A)) n[acctOf(h, p)] = (n[acctOf(h, p)] || 0) + 1;
  const accts = accountsOf(h).map((a) => a.handle).filter((x) => n[x]);
  for (const x of Object.keys(n)) if (!accts.includes(x)) accts.push(x);
  if (accts.length < 2) return "";
  const on = accts.includes(state.acct[h]) ? state.acct[h] : "";
  const total = Object.values(n).reduce((a, b) => a + b, 0);
  return `<div class="seg seg-sm" id="acct-f" role="group" aria-label="Account">${[["", "All", total], ...accts.map((x) => [x, `@${x}`, n[x]])].map(([id, l, c]) => `<button type="button" class="${id === on ? "on" : ""}" data-acct="${esc(id)}" aria-pressed="${id === on}">${esc(l)} <small>${c}</small></button>`).join("")}</div>`;
}

/* When their posts come from more than one account (a creator with a second or third Instagram), each account is
   its own series: how many posts, of what kind, how long and how often, read off the posts alone (no model). */
const postAccounts = (h, A) => [...new Set(sortedPosts(A).map(([, p]) => acctOf(h, p)))];
function acctBreakdown(h, A) {
  const accts = postAccounts(h, A);
  if (accts.length < 2) return "";
  const all = sortedPosts(A);
  const reelP = (p) => /reel|clip|video/i.test(p.kind || "");
  const med = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const month = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const rows = accts.map((x) => {
    const ps = all.filter(([, p]) => acctOf(h, p) === x).map(([, p]) => p);
    const reels = ps.filter(reelP), cars = ps.filter((p) => !reelP(p) && p.slides.length > 1), singles = ps.length - cars.length - reels.length;
    const ts = ps.map((p) => Date.parse(p.date)).filter(Number.isFinite).sort((a, b) => a - b);
    const months = ts.length > 1 ? (ts[ts.length - 1] - ts[0]) / 2.63e9 : 0;
    const words = ps.map((p) => (p.caption || "").trim().split(/\s+/).filter(Boolean).length);
    const tags = ps.filter((p) => /#\w/.test(p.caption || "")).length;
    const slides = med(cars.map((p) => p.slides.length));
    return `<tr><td><a href="${esc(IG(x))}" target="_blank" rel="noreferrer">@${esc(x)}</a></td><td>${ps.length}</td><td>${cars.length}</td><td>${reels.length}</td><td>${singles}</td>
      <td>${slides ?? "—"}</td><td>${ts.length ? `${esc(month(ts[0]))} – ${esc(month(ts[ts.length - 1]))}` : "—"}</td><td>${months >= 1 ? (ps.length / months).toFixed(1) : "—"}</td>
      <td>${med(words) ?? "—"}</td><td>${ps.length ? Math.round((100 * tags) / ps.length) : 0}%</td></tr>`;
  }).join("");
  return `<section class="blk"><h2 id="acct-h" data-toc>Accounts</h2><p class="note">Each of their accounts as its own series, from its posts here.</p>
    <div class="qr-tw"><table class="t"><thead><tr><th>Account</th><th>Posts</th><th>Carousels</th><th>Reels</th><th>Single</th><th>Slides (median)</th><th>Posted</th><th>Posts a month</th><th>Caption words (median)</th><th>With hashtags</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

/* ---------- Series ----------
   The kinds of carousel a creator makes (<h>/series.json, from daydream's scripts/ovid-series.ts): each a name, what it is,
   its carousels and a cover for each. "other" holds what fits no series of three or more. */
const OTHER_SERIES = "other";
/* Their series with carousels, Other last. */
const seriesOf = (h) => (state.series?.[h] || [])
  .filter((s) => s && typeof s.id === "string" && Array.isArray(s.carouselIds) && s.carouselIds.length)
  .sort((a, b) => (a.id === OTHER_SERIES) - (b.id === OTHER_SERIES));
function serOf(h, id) {
  const at = (state.serAt ??= {});
  if (!at[h] || at[h].list !== state.series?.[h]) at[h] = { list: state.series?.[h], of: new Map(seriesOf(h).flatMap((s) => s.carouselIds.map((c) => [c, s.id]))) };
  return at[h].of.get(id) || OTHER_SERIES;
}
const serName = (s) => (s.id === OTHER_SERIES ? "Other" : s.name);
/* The picker over their posts by series: All, each series, Other. Only when their posts fall in more than one. */
function serSeg(h, A) {
  const n = {};
  for (const [id] of sortedPosts(A)) n[serOf(h, id)] = (n[serOf(h, id)] || 0) + 1;
  const list = seriesOf(h).filter((s) => n[s.id]);
  if (list.length < 2) return "";
  const on = list.some((s) => s.id === state.ser[h]) ? state.ser[h] : "";
  const total = Object.values(n).reduce((a, b) => a + b, 0);
  return `<div class="seg seg-sm" id="ser-f" role="group" aria-label="Series">${[["", "All", total], ...list.map((s) => [s.id, serName(s), n[s.id]])].map(([id, l, c]) => `<button type="button" class="${id === on ? "on" : ""}" data-ser="${esc(id)}" aria-pressed="${id === on}">${esc(l)} <small>${c}</small></button>`).join("")}</div>`;
}
/* Each series as a card: its name, how many carousels, what it is, and three of its covers. A card picks that series below. */
function seriesSection(h, A) {
  const list = seriesOf(h);
  if (!list.length || (list.length === 1 && list[0].id === OTHER_SERIES)) return "";
  const card = (s) => {
    const covers = s.carouselIds.filter((id) => A?.posts?.[id]).slice(0, 3)
      .map((id) => s.covers?.[id] || A.posts[id].slides?.[0]).filter(Boolean);
    return `<button type="button" class="ser-c" data-ser-card="${esc(s.id)}">
      <span class="ser-n">${esc(serName(s))}<small>${plural(s.carouselIds.length, "carousel")}</small></span>
      <span class="ser-d">${esc(String(s.description || "").split(/(?<=\.)\s/)[0])}</span>
      <span class="ser-i">${covers.map((f) => `<img loading="lazy" src="${esc(src(EXF(f, h)))}" alt="">`).join("")}</span></button>`;
  };
  return `<section class="blk"><h2 id="series-h" data-toc>Series</h2><div class="sers">${list.map(card).join("")}</div></section>`;
}
/* Redraws only their posts and the count under a picker; the page stays where it is. */
function redrawPosts() {
  const tmp = document.createElement("div");
  tmp.innerHTML = thumbify(render());
  for (const sel of ["#ex", "#ig-old", "#posts .count", "#tp-g", "#tp-h .count", "#tp-n"]) {
    const now = $(sel), next = $(sel, tmp);
    if (now && next) now.replaceWith(next);
  }
  for (const img of $$("#ex img[data-full], #ig-old img[data-full]")) if (img.complete && img.naturalWidth) img.classList.add("in");
  if (state.view === "posts") tpAfter();
}
/* Picking in a picker glides its highlight over and redraws the list. */
function pick(b, attr) {
  for (const x of $$(`[${attr}]`, b.parentElement)) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }
  segMove(b.parentElement);
  b.scrollIntoView({ block: "nearest", inline: "nearest", behavior: RM ? "auto" : "smooth" });
  redrawPosts();
}
document.addEventListener("click", (e) => {
  const acct = e.target.closest("#acct-f [data-acct]");
  if (acct && !acct.classList.contains("on")) { state.acct[cur.h] = acct.dataset.acct; pick(acct, "data-acct"); return; }
  const ser = e.target.closest("#ser-f [data-ser]");
  if (ser && !ser.classList.contains("on")) { state.ser[cur.h] = ser.dataset.ser; pick(ser, "data-ser"); return; }
  /* A series card picks that series in the list and goes down to it. */
  const card = e.target.closest("[data-ser-card]");
  const to = card && $(`#ser-f [data-ser="${CSS.escape(card.dataset.serCard)}"]`);
  if (to) {
    if (!to.classList.contains("on")) { state.ser[cur.h] = to.dataset.ser; pick(to, "data-ser"); }
    $("#posts")?.scrollIntoView({ block: "start", behavior: RM ? "auto" : "smooth" });
  }
});

/* ---------- Analysis ---------- */
function analysisPage(h, A, d) {
  if (!state.uses?.[h]) getJson(`${h}/uses.json`).then((u) => { if (u) { (state.uses ??= {})[h] = u; if (cur.h === h && state.view === "analysis" && $("#uses")) $("#uses").outerHTML = usesBento(h); } });
  if (!(h in (state.coverage ??= {}))) getJson(`${h}/coverage.json`).then((c) => { state.coverage[h] = c; if (cur.h === h && state.view === "analysis" && $("#cov")) $("#cov").outerHTML = coverageView(h); });
  voiceLoad(h);
  return `<div class="p-top">${hero(h)}${heroStats(h, A)}</div>
    <section class="blk"><h2 id="cloud-h" data-toc>Word cloud</h2>${cloudView(h)}</section>
    <section class="blk"><h2 id="little-h" data-toc>The little things</h2>${littleView(h)}</section>
    <section class="blk"><h2 id="style" data-toc>Style</h2>${terse(styles(A, d))}</section>
    <section class="blk"><h2 id="voice-h" data-toc>Voice</h2>${voiceView(h)}</section>
    ${seriesSection(h, A)}
    ${acctBreakdown(h, A)}
    <section class="blk"><h2 id="uses-h" data-toc>What Assembly uses</h2>${usesBento(h)}</section>
    <section class="blk"><h2 id="cov-h" data-toc>Coverage</h2>${coverageView(h)}</section>
    ${state.progress?.[h]?.steps ? `<section class="blk"><h2 id="prog-h" data-toc>Pipeline</h2><div class="prog" id="prog">${progressView(h)}</div></section>` : ""}
    ${stanSection(h)}
    ${postsSection(h, A, true)}
    <details class="more blk"><summary>More<small>Layouts and notes</small></summary>
      ${quiet(`${study(h)}${layoutView(h)}${notesView(h)}`)}</details>`;
}
/* The long reading sits folded under the summary, out of the outline. */
const quiet = (html) => html.replace(/ data-toc(?:-title="[^"]*")?/g, "");
/* The measurements without their explanations: numbers and pictures, no captions or sub-lines. */
const terse = (html) => html
  .replace(/<p class="note">[\s\S]*?<\/p>/g, "")
  .replace(/(<p class="k">[^<]*)<span>[^<]*<\/span>/g, "$1")
  .replace(/<p>(?:(?!<\/p>)[\s\S])*<\/p>/g, "")
  .replace(/<h3 id="style"[^>]*>[\s\S]*?<\/h3>/, "");

/* What the generator reads for them (generate.ts): the shape of a post, its notes, and the photos it may use with where words fit on each. */
const ROOM = [["above and below", "Above and below"], ["top", "Top"], ["bottom", "Bottom"], ["anywhere", "Anywhere"], ["faces fill it", "No room"]];
function usesBento(h) {
  const u = state.uses?.[h], A = AN(), spec = specSlide(A), f = u?.format || state.studies?.[h]?.format;
  state.spec = spec;
  const rg = (x) => (x ? (x[0] === x[1] ? `${x[0]}` : `${x[0]}–${x[1]}`) : "—");
  const ph = u?.photos, room = ph ? ROOM.filter(([k]) => ph.room[k]) : [];
  return `<div class="sb uses" id="uses">
    ${spec ? `<div class="sb-t sb-slide"><div class="slide" id="jspec" style="background-image:url('${esc(src(spec.bg))}');justify-content:${spec.blocks ? justifyOf(spec.blocks) : "flex-start"};gap:4cqw;padding:8% 6%"></div></div>` : ""}
    ${f ? `<div class="sb-t sb-fmt"><p class="k">A post</p><dl>
      <dt>Slides</dt><dd>${rg(f.slides)}</dd>
      <dt>Hook</dt><dd>${rg(f.cover?.hookWords)} words</dd>
      ${f.headline ? `<dt>Headlines</dt><dd>${rg(f.headline.words)} words${f.headline.numbered ? ", numbered" : ""}</dd>` : ""}
      <dt>Points</dt><dd>${rg(f.points?.count)} × ${rg(f.points?.words)} words, ${f.points?.boxed ? "boxed" : "plain"}</dd>
      ${f.place ? `<dt>Words</dt><dd>${esc(f.place === "around" ? "around the faces" : f.place)}</dd>` : ""}
      <dt>Close</dt><dd>${rg(f.close?.lines)} lines${f.close?.ask ? `, “${esc(f.close.ask)}”` : ""}</dd></dl></div>` : ""}
    ${ph ? `<div class="sb-t sb-ph"><p class="k">Photos</p><div class="big">${ph.usable}<small>of ${ph.total}</small></div>
      <div class="stack">${room.map(([k]) => `<i class="r-${k.replace(/\W+/g, "-")}" style="flex:${ph.room[k]}"></i>`).join("")}</div>
      <div class="keys">${room.map(([k, l]) => `<span><i class="r-${k.replace(/\W+/g, "-")}"></i>${l} ${ph.room[k]}</span>`).join("")}</div></div>` : ""}
    ${f?.notes?.length ? `<div class="sb-t sb-notes"><p class="k">Rules</p><ol>${f.notes.map((n) => `<li>${esc(n.split(/(?<=[.:])\s/)[0])}</li>`).join("")}</ol></div>` : ""}
    <div class="sb-t sb-col">${palette(A).slice(0, 4).map(([c, label]) => `<div><i style="background:${esc(c)}"></i><b>${esc(c)}</b><small>${esc(label)}</small></div>`).join("")}</div>
  </div>`;
}
/* How much the audit holds on them (coverage.json): a grade, what it counted, what's thin, and every source, each confirmed as them. */
function coverageView(h) {
  const c = state.coverage?.[h];
  if (c === undefined) return `<div id="cov"><p class="empty">Loading…</p></div>`;
  if (!c) return `<div id="cov"><p class="empty">Not graded yet.</p></div>`;
  const n = c.counts || {}, ok = (c.sources || []).filter((s) => s.confirmedBy), left = (c.sources || []).filter((s) => !s.confirmedBy);
  const row = (s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.title || s.url)}</a>${s.publisher ? ` <small>${esc(s.publisher)}</small>` : ""}<span>${esc(s.confirmedBy || "not confirmed as them, left out")}</span></li>`;
  return `<div id="cov" class="cov">
    <div class="cov-g"><b class="g-${esc(c.grade)}">${esc(c.grade)}</b><span>${c.score} of 100<small>${esc(dateOf(c.gradedAt))}</small></span></div>
    <dl class="cov-n">
      <dt>Carousels</dt><dd>${n.carousels ?? 0}<small>${plural(n.slides ?? 0, "slide")}</small></dd>
      <dt>Photos</dt><dd>${n.usablePhotos ?? 0}<small>usable, ${n.cleaned ?? 0} cleaned</small></dd>
      <dt>Their words</dt><dd>${(n.captions ?? 0) + (n.portfolioCarousels ?? 0)}<small>${plural(n.captions ?? 0, "caption")}, ${n.portfolioCarousels ?? 0} carousels read</small></dd>
      <dt>Research</dt><dd>${n.confirmedFacts ?? 0}<small>facts from ${plural(ok.length, "confirmed source")}</small></dd>
    </dl>
    ${c.gaps?.length ? `<ul class="cov-gaps">${c.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}
    <details class="doc"><summary>Sources <small class="count">${ok.length}${left.length ? ` + ${left.length} left out` : ""}</small></summary>
      <ul class="cov-src">${ok.map(row).join("")}${left.map(row).join("")}</ul></details>
    <p class="note">${esc(c.rubric || "")}</p>
  </div>`;
}
/* Their Stan Store (stanstore.json): the link and what it sells, or plainly that none could be confirmed as theirs. */
function stanSection(h) {
  if (!(h in (state.stan ??= {}))) {
    state.stan[h] = undefined;
    getJson(`${h}/stanstore.json`).then((s) => { state.stan[h] = s; for (const el of $$("#stan")) if (el.dataset.h === h) el.outerHTML = stanView(h); });
  }
  return `<section class="blk"><h2 id="stan-h" data-toc>Stan Store</h2>${stanView(h)}</section>`;
}
function stanView(h) {
  const s = state.stan?.[h], at = `id="stan" data-h="${esc(h)}"`;
  if (s === undefined) return `<div ${at}><p class="empty">Loading…</p></div>`;
  if (!s) return `<div ${at}><p class="empty">Not checked yet.</p></div>`;
  if (!s.found) return `<div ${at} class="stan"><p class="stan-none">No Stan Store could be confirmed.</p></div>`;
  const money = (n) => (n ? new Intl.NumberFormat("en-US", { style: "currency", currency: s.currency || "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n) : "Free");
  return `<div ${at} class="stan">
    <p class="stan-a"><a href="${esc(s.url)}" target="_blank" rel="noreferrer" title="${esc(s.confirmedBy)}">${esc(s.url.replace(/^https?:\/\//, ""))} ↗</a></p>
    ${s.headline ? `<p class="stan-h">${esc(s.headline)}</p>` : ""}
    ${s.products?.length ? `<ul class="stan-p">${s.products.map((p) => `<li><span>${esc(p.title)}</span><b>${p.sale != null ? `${money(p.sale)}<s>${money(p.price)}</s>` : money(p.price)}</b></li>`).join("")}</ul>` : ""}
    ${s.links?.length ? `<p class="stan-l">${plural(s.links.length, "link")} · ${s.links.map(esc).join(" · ")}</p>` : ""}
  </div>`;
}
/* Their carousels in the sandbox's layout: slides across, the hook and facts beside them. measured: with the overlay switch. */
function postsSection(h, A, measured) {
  const posts = postsFor(h, A), reels = isReels(A), what = reels ? "Reels" : "Carousels";
  const legend = Object.entries(ROLE).filter(([k]) => A.roles?.[k]).map(([, r]) => `<span><i style="background:${r.c}"></i>${r.name}</span>`).join("") + `<span><i style="background:#bbb"></i>Centre line</span><span><i class="face-k"></i>Face</span>`;
  return `<section class="wide"><div class="wide-h"><h3 id="posts" data-toc>${what} on Instagram <small class="count">${posts.length}</small></h3>
      ${acctSeg(h, A)}
      ${serSeg(h, A)}
      ${measured ? `<div class="bar-row"><label class="switch"><input type="checkbox" ${state.overlay ? "checked" : ""} onchange="setOverlay(this.checked)">Overlay</label><div class="legend">${legend}</div></div>` : ""}</div>
    <div id="ex" class="mj ${state.overlay && measured ? "analysis" : ""}">${posts.map(([id, p]) => postRow(h, A, id, p, measured)).join("")}</div></section>`;
}
function postRow(h, A, id, p, measured) {
  const tall = /reel|clip|video/i.test(p.kind || "") ? "tall" : "";
  return `<article class="mj-row real" data-group>
    <div class="mj-s rail">${p.slides.map((f, i) => slide(EXF(f, h), i + 1, measured ? overlay(f) : "", tall)).join("")}</div>
    <aside class="mj-m"><p class="mj-p">${esc(hookOf(A, p))}</p>
      <div class="chips">${acctOf(h, p) !== h ? `<span class="chip">@${esc(acctOf(h, p))}</span>` : ""}<span class="chip">${esc(dateOf(p.date))}</span><span class="chip">${plural(p.slides.length, tall ? "frame" : "slide")}</span><span class="chip src">Posted</span></div>
      <div class="mj-a"><a class="btn" href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noreferrer">Instagram ↗</a>${p.caption ? modalBtn("Caption", "Caption", `<p style="white-space:pre-line">${esc(p.caption)}</p>`) : ""}</div></aside>
  </article>`;
}

/* ---------- Library ---------- */
function libraryPage(h, A) {
  const covers = sortedPosts(A).map(([, p]) => p.slides[0]).slice(0, 10);
  return `<section class="wide banner" aria-hidden="true">${covers.map((f) => `<img src="${esc(src(EXF(f, h)))}" alt="">`).join("")}</section>
    ${hero(h, 104)}${trained(h, A)}
    <section class="blk"><h2 id="brand" data-toc>Brand</h2>${brand(h, A)}</section>
    ${photoLibrary(h)}`;
}
function brand(h, A) {
  const R = A.roles || {}, { bb, hb, body, head } = familyOf(A);
  const fams = [...new Set([head, body])];
  const sample = (k, r) => `<div class="ts"><small>${esc(roleName(k))} · ${r.sizePx[1].toFixed(0)}px${r.lineHeight ? ` / ${r.lineHeight[1].toFixed(2)}` : ""} · ${r.track[1].toFixed(3)}em</small><div class="ts-s ${r.box ? "" : "on-photo"}"><span style="${esc(typeCss(r, 17))}">${esc(sampleLines(A, k).join(" "))}</span></div></div>`;
  return `<div class="sb brand">
    ${fams.map((fam) => `<div class="sb-t spec-f"><div class="aa" style="font-family:'${esc(fam)}',${generic(fam)};font-weight:${(fam === head ? hb : bb) ? roleCss(fam === head ? hb || bb : bb)["font-weight"] : 500}">Aa</div>
      <b>${esc(fam)}</b><p style="font-family:'${esc(fam)}',${generic(fam)}">ABCDEFGHIJKLM<br>abcdefghijklm<br>0123456789</p><small>${fam === head && hb ? "Headings" : ""}${fam === head && hb && fam === body ? " and body" : fam === body ? "Body" : ""}</small></div>`).join("")}
    <div class="sb-t sb-col wide-col">${palette(A).map(([c, label]) => `<div><i style="background:${esc(c)}"></i><b>${esc(c)}</b><small>${esc(label)}</small></div>`).join("")}</div>
    <div class="sb-t styles-t"><p class="k">Text styles</p>${roleList(A).slice(0, 3).map(([k, r]) => sample(k, r)).join("")}</div>
    ${state.avatars?.[h] ? `<div class="sb-t avatar-t"><img src="${esc(src(EXF("avatar.png", h)))}" alt="" data-z><a class="btn" href="${esc(src(EXF("avatar.png", h)))}" download="${esc(h)}-profile.jpg">Download</a><small>Profile photo</small></div>` : ""}
  </div>`;
}
const LIB_F = [["all", "All"], ["original", "Original"], ["clean", "Text removed"], ["uploads", "Uploads"]];
function photoLibrary(h) {
  const lib = state.libs?.[h] || {};
  const orig = lib.originals || [], conv = lib.converted || [], ups = lib.source === "sandbox" ? lib.photos || [] : [];
  if (!orig.length && !conv.length && !ups.length) return `<section class="blk"><h2 id="photos" data-toc>Photo library</h2><p class="empty">No library built for this account.</p></section>`;
  const f = state.libFilter || "all";
  const items = [
    ...(f === "all" || f === "uploads" ? ups.map((p) => [p, `<span class="tag">Upload</span>`]) : []),
    ...(f === "all" || f === "clean" ? conv.map((p) => [p, `<span class="tag ok">Text removed</span>${p.nearFace ? `<span class="tag warn">Near a face</span>` : ""}`]) : []),
    ...(f === "all" || f === "original" ? orig.map((p) => [p, p.words ? `<span class="tag">Words on it</span>` : `<span class="tag">Original</span>`]) : []),
  ];
  const counts = { all: ups.length + conv.length + orig.length, original: orig.length, clean: conv.length, uploads: ups.length };
  return `<section class="wide"><div class="wide-h"><h2 id="photos" data-toc>Photo library</h2>
      <p class="note">${plural(conv.length, "photo")} with the words taken off by Nano Banana, ${orig.length} originals from the posts${ups.length ? `, ${plural(ups.length, "upload")} in the account` : ""}. Marked where words sat near a face, since the model may redraw it.</p>
      <div class="seg seg-sm" id="lib-f">${LIB_F.filter(([id]) => counts[id] || id === "all").map(([id, l]) => `<button type="button" class="${id === f ? "on" : ""}" onclick="state.libFilter='${id}';libRedraw()">${l} <small>${counts[id]}</small></button>`).join("")}</div></div>
    <div class="lib-grid big" id="lib-g" data-group>${items.map(([p, tags]) => `<figure title="${esc(p.name || "")}">${slide(p.src)}<figcaption>${tags}</figcaption></figure>`).join("")}</div></section>`;
}
function libRedraw() {
  const tmp = document.createElement("div");
  tmp.innerHTML = thumbify(photoLibrary(cur.h));
  $("#lib-f").replaceWith($("#lib-f", tmp));
  $("#lib-g").replaceWith($("#lib-g", tmp));
  segMove($("#lib-f"));
}

/* ---------- Sandbox ---------- */
const DAY = (iso) => {
  if (!iso) return "Earlier";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso), t = new Date();
  const days = Math.round((new Date(t.toDateString()) - new Date(d.toDateString())) / 864e5);
  return days === 0 ? "Today" : days === 1 ? "Yesterday" : d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
};
const jobsOf = (h) => (state.gens?.jobs || []).filter((j) => j.handle === h && (!j.status || j.status === "done"));
function sandboxPage(h, A) {
  const jobs = jobsOf(h);
  const seen = ((state.seenJobs ??= {})[h] ??= new Set(jobs.map((j) => j.id)));
  const groups = [];
  for (const j of jobs) {
    const day = DAY(j.createdAt);
    (groups.at(-1)?.[0] === day ? groups.at(-1)[1] : groups[groups.push([day, []]) - 1][1]).push(j);
  }
  const graded = jobs.filter((j) => state.grades?.[gradeKey(j)]?.grade);
  const avg = graded.length ? (graded.reduce((n, j) => n + state.grades[gradeKey(j)].grade, 0) / graded.length).toFixed(1) : null;
  return `<section class="wide sbx">
    <form class="mj-bar" id="mj-form" autocomplete="off">
      <div class="mj-grow"><textarea id="mj-in" name="prompt" rows="1" maxlength="600" placeholder="What should ${esc(shortName(h))} post about?" aria-label="Prompt"></textarea></div>
      <div class="mj-foot">${avatarImg(h)}<span class="mj-for">${esc(nameOf(h))}</span>${seriesPick(h)}<span class="sp"></span><kbd>↵</kbd>
      <button type="submit" class="mj-go" aria-label="Generate"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    </form>
    <div class="mj-under">${ideasHtml(h)}<span class="mj-runner" id="mj-runner">${runnerLine()}</span></div>
    <p class="mj-sum">${plural(jobs.length, "carousel")}${avg ? ` · ${avg} average grade` : ""}</p>
    <div id="mj-pending">${pendingRows(h)}</div>
    ${groups.map(([day, js]) => `<h3 class="mj-day" data-toc data-toc-title="${esc(day)}">${esc(day)}</h3>${js.map((j) => genRow(j, !seen.has(j.id))).join("")}`).join("")}
    <h3 class="mj-day" id="older" data-toc>Earlier, on Instagram</h3>
    ${acctSeg(h, A)}
    ${serSeg(h, A)}
    <div class="mj" id="ig-old">${postsFor(h, A).map(([id, p]) => postRow(h, A, id, p, false)).join("")}</div>
  </section>`;
}
function runnerLine() {
  const r = state.runner;
  /* The cloud writes several at once and is always on; the line says so, and what carousels have cost.
     Requests sent to the Mac sandbox wait for it, not the cloud: while there are any, the line says that too. */
  if (r?.engine === "cloud") {
    const run = state.queue.filter((q) => q.engine === "cloud" && q.status === "running").length;
    return `<i class="dot"></i>${run ? `Cloud writing ${run} at once` : "Cloud ready"}${spendLine()}${macLine()}`;
  }
  if (!r) return `<i class="dot off"></i>Sandbox offline${spendLine()}`;
  const fresh = Date.now() - Date.parse(r.at) < 9e4;
  return `<i class="dot ${fresh ? "" : "off"}"></i>${fresh ? (r.busy ? "Sandbox writing" : "Sandbox ready") : `Sandbox last seen ${ago(r.at)}`}${spendLine()}`;
}
/* What carousels have cost, from each model call's own price (/audit/spend): today and all time, the Mac and the
   cloud apart on hover, with what isn't counted, so the sum never reads as complete when it isn't. Asked for when
   the line is first drawn, then every minute while the page is in view and its live poll is awake (audit-deep.js):
   the cloud's part is the job board's, which the server shares with the poll (cloud-board.js). */
const usd = (n) => `$${Number(n || 0).toFixed(2)}`;
let spendTimer = 0;
async function loadSpend() {
  if (state.spend && (document.visibilityState !== "visible" || (!liveTimer && !liveIn))) return;
  const s = await fetch("/audit/spend", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null);
  if (!s) return;
  state.spend = s;
  const el = $("#mj-runner");
  if (el && !$(".dot.warn", el)) el.innerHTML = runnerLine();
}
function spendLine() {
  /* Create shows no cost; a creator's Sandbox page still does. */
  if (state.tab === "jobs") return "";
  if (!spendTimer) (spendTimer = setInterval(loadSpend, 60000)), loadSpend();
  const s = state.spend;
  if (!s?.mac && !s?.cloud) return "";
  const part = (name, p) => p && `${name}: ${usd(p.today)} today · ${usd(p.all)} all time`;
  const hover = [part("Mac", s.mac), part("Cloud", s.cloud), "Days are UTC", s.notCounted?.length && `Not counted: ${s.notCounted.join("; ")}`].filter(Boolean).join("\n");
  const sum = (k) => (s.mac?.[k] || 0) + (s.cloud?.[k] || 0);
  return ` · <span class="mj-spend" title="${esc(hover)}">${usd(sum("today"))} today · ${usd(sum("all"))} all time</span>`;
}
function sandboxAfter() {
  sandboxRowsAfter();
  const fresh = $$(".mj-row.fresh");
  for (const r of fresh) state.seenJobs[cur.h].add(r.dataset.job);
  if (fresh.length) gsap.from(fresh, { opacity: 0, y: -14, duration: T(0.7), ease: "expo.out", stagger: T(0.06), onComplete: () => fresh.forEach((r) => r.classList.remove("fresh")) });
  ideasFor(cur.h);
}
/* Up to three of a creator's own prompt ideas (study/prompts.json) under the prompt: on their Sandbox page the ones
   not made yet, and on Create for the creator picked (the Studio's examples, from the creator's own study) those
   first, then ones already made, so there are always some to start from. They arrive behind the first paint and
   come in under the prompt once they do, if that creator is still the one shown. */
function ideasHtml(h, fill = state.tab === "jobs") {
  const all = state.prompts?.[h] || [], made = (p) => jobsOf(h).some((j) => j.prompt === p);
  const fresh = all.filter((p) => !made(p));
  return (fill ? [...fresh, ...all.filter(made)] : fresh).slice(0, 3)
    .map((p) => `<button type="button" class="idea" data-idea="${esc(p)}">${esc(cap1(p))}</button>`).join("");
}
const ideasShown = () => (state.tab === "jobs" ? $("#mj-h")?.value : isCreator(state.tab) && state.view === "sandbox" ? state.tab : null);
function ideasFor(h) {
  if (!h) return;
  const show = () => {
    const under = $(".mj-under");
    if (!under || ideasShown() !== h) return;
    for (const b of $$(".idea", under)) b.remove();
    under.insertAdjacentHTML("afterbegin", ideasHtml(h));
  };
  if (state.prompts?.[h]) return show();
  getJson(`${h}/study/prompts.json`).then((p) => {
    if (!Array.isArray(p)) return;
    (state.prompts ??= {})[h] = p;
    show();
  }, () => {});
}
document.addEventListener("click", (e) => {
  const idea = e.target.closest("[data-idea]");
  if (!idea) return;
  const i = $("#mj-in");
  i.value = idea.dataset.idea;
  grow(i);
  i.focus();
});
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "mj-form") return;
  e.preventDefault();
  const i = $("#mj-in"), prompt = i.value.trim();
  if (!prompt) return i.focus();
  const go = $(".mj-go");
  go.disabled = true;
  const r = await ask($("#mj-h")?.value || cur.h, prompt, $("#mj-ser")?.value || "");
  go.disabled = false;
  if (!r) return gsap.fromTo("#mj-form", { x: -6 }, { x: 0, duration: T(0.4), ease: "elastic.out(1, .3)" });
  i.value = "";
  grow(i);
});
