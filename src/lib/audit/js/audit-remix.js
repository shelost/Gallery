/* /carousel/remix: the carousels ovid-next remade from a creator's own reels, beside the reel itself.
   Each card has the reel (Instagram's embed, its plays and the day it went up), what was said in it, the
   carousel's words slide by slide, and the carousel, drawn by the same renderer as Create. Grouped by creator,
   the groups and the cards in each ordered by plays, so the reels that did best come first.
   Nothing of theirs is in this repo: the list is /gens, the reel and its transcript are the run's own
   source.json and the words are its carousel.json, all read at runtime behind the password.
   Each reel shows its newest carousel that passed, else its newest, with the engine's five checks on it (its quality.json: voice,
   coherence, layout, look, photos) and, where one failed, what it found. Reels kept off the page are listed
   in the audit's own remix/page.json ({ "hide": [reel codes] }), not here; until that file is read, or if it
   can't be, no card shows (Heewon, Dec 20).
   Above the carousel, the reel's own moments: 5 to 10 stills from its video at its hook, its cuts and its payoff,
   each with when it comes, so the two sequences read against each other (Heewon, Dec 20). They are the audit's
   <handle>/reels/<code>/moments.json and its jpgs, made off the page by scripts/audit-reel-moments.mjs. */

const rx = { src: {}, asked: {}, who: "", q: {}, qAsked: {}, rules: undefined, mo: {}, moAsked: {}, noDraft: {} };
const rxKey = (j) => `${j.handle}/${j.id}`;
const rxCode = (url) => String(url || "").match(/instagram\.com\/(?:reels?|p)\/([\w-]{5,40})/)?.[1] || "";
const rxReels = () => (state.gens?.jobs || []).filter((j) => (!j.status || j.status === "done") && j.remix?.kind === "reel" && REEL_URL.test(String(j.remix.url || "")));
const rxPlays = (j) => (Number.isFinite(j.remix?.plays) ? j.remix.plays : rx.src[rxKey(j)]?.plays ?? -1);

/* When a post went up, read from its shortcode: the media id's top bits are milliseconds since Instagram's epoch. */
const IG_ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function postedAt(code) {
  if (!/^[\w-]{11}$/.test(code)) return null;
  let id = 0n;
  for (const ch of code) id = id * 64n + BigInt(IG_ABC.indexOf(ch));
  const ms = Number(id >> 23n) + 1314220021721;
  return ms > 1.3e12 && ms < Date.now() + 864e5 ? new Date(ms) : null;
}
/* The quality gate's record for one run: undefined while it loads, null for a run made before the gate. */
const RX_CHECKS = [["voice", "Voice"], ["coherence", "Coherence"], ["layout", "Layout"], ["look", "Look"], ["photos", "Photos"]];
const rxQ = (j) => rx.q[rxKey(j)];
/* The ovid's quality.json, as the page reads it: five checks, each with what it found. */
function rxQuality(q) {
  if (!q || typeof q !== "object" || !q.checks || typeof q.checks !== "object") return null;
  const checks = {};
  for (const [k] of RX_CHECKS) {
    const c = q.checks[k];
    checks[k] = { passed: c?.passed === true, problems: Array.isArray(c?.problems) ? c.problems.map(String) : [] };
  }
  /* A remix saved before runs measured contrast isn't failed for it: its card says so instead. */
  return { passed: q.passed === true && RX_CHECKS.every(([k]) => checks[k].passed), checks, unmeasured: q.contrast === "not measured" };
}
/* Every remix's record, a few at a time; the page draws again once they're in. */
async function rxLoadQuality() {
  if (rx.rules === undefined && !rx.rulesAsked) {
    rx.rulesAsked = true;
    const r = await getJson("remix/page.json").catch(() => null);
    rx.rules = r && Array.isArray(r.hide) ? { hide: new Set(r.hide.map(String)) } : null;
    if (state.tab === "remix") draw(false, true);
  }
  const todo = rxReels().filter((j) => !(rxKey(j) in rx.qAsked));
  if (!todo.length) return;
  for (const j of todo) rx.qAsked[rxKey(j)] = true;
  const next = todo.slice();
  const one = async () => {
    for (let j; (j = next.shift()); ) {
      const q = await getJson(`${j.handle}/gens/${j.id}/quality.json`).catch(() => null);
      rx.q[rxKey(j)] = rxQuality(q);
    }
  };
  await Promise.all(Array.from({ length: 6 }, one));
  if (state.tab === "remix") draw(false, true);
}

/* The reel's moments, as the page reads its moments.json: only its own stills, in order, ten at most; null when there are none. */
const rxMoKey = (j) => `${j.handle}/${rxCode(j.remix.url)}`;
function rxMomentsOf(m, j) {
  const dir = `${j.handle}/reels/${rxCode(j.remix.url)}/`;
  const list = (Array.isArray(m?.moments) ? m.moments : [])
    .filter((x) => Number.isFinite(x?.t) && typeof x.src === "string" && x.src.startsWith(dir) && /^[\w.-]+\.jpe?g$/.test(x.src.slice(dir.length)))
    .sort((a, b) => a.t - b.t).slice(0, 10);
  return list.length ? { list, duration: Number.isFinite(m.duration) ? m.duration : null } : null;
}
const rxClock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
/* The reel as a row of its moments, each with its time under it. */
function rxMoments(j) {
  const m = rx.mo[rxMoKey(j)];
  const label = (more = "") => `<p class="rx-rl">The reel${more}</p>`;
  if (m === undefined) return `${label()}<div class="rx-mo-row" aria-busy="true">${`<figure class="rx-fr"><div class="rx-fi"></div><figcaption>&nbsp;</figcaption></figure>`.repeat(6)}</div>`;
  if (!m) return `${label()}<p class="rx-wait">No moments saved from this reel yet.</p>`;
  const more = `<span>${m.list.length} moments${m.duration ? ` · ${rxClock(m.duration)}` : ""}</span>`;
  return `${label(more)}<div class="rx-mo-row">${m.list.map((x) => `<figure class="rx-fr"><div class="rx-fi"><img src="${esc(src(x.src))}" alt="The reel at ${rxClock(x.t)}" data-z></div><figcaption>${rxClock(x.t)}</figcaption></figure>`).join("")}</div>`;
}

const dayOf = (d) => (d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

/* Each line of the carousel against the reel: how much of it is the reel's own words, said in their order.
   A word counts only inside a run of RUN words that appears as is in what was said, shown or captioned (a
   shorter line, only when all of it does). Counting word pairs scored slogans stitched from two-word fragments
   of the reel as the creator's own words. Mostly theirs reads as "from the reel"; little of it, "rewritten". */
const RUN = 4;
const rxWords = (s) => String(s || "").toLowerCase().replace(/[’']/g, "").match(/[\p{L}\p{N}$£€%]+/gu) || [];
function rxPairs(src) {
  /* Every run of 1 to RUN words, by length. */
  const runs = Array.from({ length: RUN + 1 }, () => new Set());
  for (const part of [src?.transcript, src?.screen, src?.caption]) {
    const w = rxWords(part);
    for (let k = 1; k <= RUN; k++) for (let i = 0; i + k <= w.length; i++) runs[k].add(w.slice(i, i + k).join(" "));
  }
  return { runs };
}
function rxShare(text, ref) {
  const w = rxWords(text);
  if (!w.length) return { n: 0, hit: 0 };
  if (w.length < RUN) return { n: w.length, hit: ref.runs[w.length].has(w.join(" ")) ? w.length : 0 };
  const hit = new Array(w.length).fill(false);
  for (let i = 0; i + RUN <= w.length; i++) if (ref.runs[RUN].has(w.slice(i, i + RUN).join(" "))) for (let j = i; j < i + RUN; j++) hit[j] = true;
  return { n: w.length, hit: hit.filter(Boolean).length };
}
const rxKind = (s) => (!s.n ? "" : s.hit / s.n >= 0.7 ? "own" : s.hit / s.n >= 0.35 ? "near" : "new");

/* The carousel's words, slide by slide: the cover, each slide, the close. */
const rxLines = (sl) => (sl?.textItems || []).map((t) => String(t.text || "").trim()).filter(Boolean);
function rxScript(j) {
  const d = drafts[rxKey(j)], src = rx.src[rxKey(j)];
  if (!d?.slides) return { html: `<p class="rx-wait">${rx.noDraft[rxKey(j)] ? "This carousel didn't load. Open it to try again." : "Loading…"}</p>`, share: null };
  const ref = src ? rxPairs(src) : null;
  let n = 0, hit = 0;
  const last = d.slides.length - 1;
  const items = d.slides.map((sl, i) => {
    const label = i === 0 ? "Cover" : i === last ? "Close" : String(i + 1);
    const lines = rxLines(sl).map((t) => {
      const s = ref ? rxShare(t, ref) : { n: 0, hit: 0 };
      n += s.n;
      hit += s.hit;
      const k = rxKind(s);
      return `<p class="rx-l ${k}"${k ? ` title="${k === "own" ? "Their words from the reel" : k === "near" ? "Partly their words from the reel" : "Rewritten"}"` : ""}>${esc(t)}</p>`;
    }).join("");
    return `<li data-rx="slide" data-i="${i}"><span class="rx-n">${label}</span><div>${lines || `<p class="rx-l none">No words</p>`}</div></li>`;
  }).join("");
  return { html: `<ol class="rx-sc">${items}</ol>`, share: ref && n ? hit / n : null };
}

/* What was said in the reel, the words on its screen, and its caption, each closed past a few lines. */
function rxSaid(j) {
  const src = rx.src[rxKey(j)];
  if (src === undefined) return `<p class="rx-wait">Loading…</p>`;
  if (!src) return `<p class="rx-wait">The reel's words weren't kept with this run.</p>`;
  const part = (label, text, cls = "") => (text ? `<div class="rx-tx-w${cls}"><h4>${label}</h4><p class="rx-tx">${esc(text)}</p><button type="button" class="rx-more" data-rx="more" hidden>Show all</button></div>` : "");
  return part("What they say", src.transcript) + part("On screen", src.screen) + part("Caption", src.caption, " cap") || `<p class="rx-wait">No words in this reel.</p>`;
}

/* The five checks on a card, and on one that didn't pass, what each failed check found. */
function rxChecks(j) {
  const q = rxQ(j);
  if (q === undefined) return "";
  if (!q) return `<div class="rx-q"><span class="rx-c none">Not checked: made before the quality checks</span></div>`;
  const chips = RX_CHECKS.map(([k, label]) => `<span class="rx-c ${q.checks[k].passed ? "ok" : "no"}" title="${esc(q.checks[k].passed ? `${label}: passed` : `${label}: didn't pass`)}">${label}</span>`).join("");
  const found = q.passed ? "" : RX_CHECKS.filter(([k]) => !q.checks[k].passed).map(([k, label]) => `<li><b>${label}</b><ul>${(q.checks[k].problems.length ? q.checks[k].problems : ["No reason was given"]).map((p) => `<li>${esc(p)}</li>`).join("")}</ul></li>`).join("");
  const unmeasured = q.unmeasured ? `<span class="rx-c none" title="Made before runs measured how well the words read on their photos">Contrast not measured</span>` : "";
  return `<div class="rx-q">${chips}${unmeasured}</div>${found ? `<ul class="rx-qp">${found}</ul>` : ""}`;
}

function rxCard(j) {
  const url = j.remix.url, code = rxCode(url), when = postedAt(code), plays = rxPlays(j);
  const d = drafts[rxKey(j)], cover = d?.slides ? rxLines(d.slides[0])[0] : "";
  const sc = rxScript(j);
  const n = d?.slides?.length || PH;
  const slides = Array.from({ length: n }, (_, i) => `<figure class="sl lv ph" data-i="${i}"><img alt="" decoding="async"><span class="n">${i + 1}</span></figure>`).join("");
  const meta = [
    plays >= 0 ? `<b>${shortCount(plays)}</b> plays` : "",
    when ? `Posted ${esc(dayOf(when))}` : "",
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open reel ↗</a>`,
  ].filter(Boolean).join(`<i class="rx-dot"></i>`);
  return `<article class="mj-row rx" data-job="${esc(j.id)}" data-h="${esc(j.handle)}" id="rx-${esc(fid(rxKey(j)))}">
    <div class="rx-reel">${code ? `<iframe src="https://www.instagram.com/reel/${esc(code)}/embed/" title="The reel on Instagram" loading="lazy" scrolling="no" allowtransparency="true" allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : ""}</div>
    <header class="rx-h"><h3 class="rx-t">${rxKey(j) in drafts ? esc(cover || cap1(rx.src[rxKey(j)]?.caption?.split("\n")[0] || "") || "Carousel") : ""}</h3>
      <p class="rx-m">${meta}</p>${rxChecks(j)}</header>
    <div class="rx-mo" data-group>${rxMoments(j)}</div>
    <div class="rx-carw"><p class="rx-rl">The carousel${d?.slides ? `<span>${d.slides.length} slides</span>` : ""}</p><div class="mj-s rail rx-car" data-act="open">${slides}</div></div>
    <div class="rx-cols">
      <section class="rx-col"><h4 class="rx-k">The reel</h4><div class="rx-said">${rxSaid(j)}</div></section>
      <section class="rx-col"><h4 class="rx-k">The carousel<span class="rx-own">${sc.share == null ? "" : `${Math.round(sc.share * 100)}% their words`}</span></h4><div class="rx-script">${sc.html}</div></section>
    </div>
  </article>`;
}

const RX_FIRST = "jayhoovy";
/* One card per reel: its newest carousel that passed the five checks, else its newest, unless page.json keeps the reel off the page. */
function rxPick(all) {
  const byReel = new Map();
  for (const j of all.slice().sort((a, b) => madeAt(b) - madeAt(a))) {
    if (rx.rules.hide.has(rxCode(j.remix.url))) continue;
    const had = byReel.get(j.remix.url);
    if (!had || (rxQ(j)?.passed === true && rxQ(had)?.passed !== true)) byReel.set(j.remix.url, j);
  }
  return [...byReel.values()];
}

function remixView() {
  const all = rxReels();
  if (!all.length) return `<h1>Remix</h1><p class="empty">${state.loaded || state.gens ? "No carousels have been remade from a reel yet." : "Loading…"}</p>`;
  const top = `<div class="rx-top"><h1>Remix</h1><p class="sub">Each creator's best reels, remade as carousels in their style. The reel and what was said in it, beside the carousel and its words.</p></div>`;
  if (rx.rules === undefined) return `<section class="wide rx-page">${top}<p class="empty">Loading…</p></section>`;
  if (!rx.rules) return `<section class="wide rx-page">${top}<p class="empty">Couldn't load which reels to show. Try again in a moment.</p></section>`;
  /* Every run's record first: which one a reel shows depends on which passed. */
  if (all.some((j) => !rx.rules.hide.has(rxCode(j.remix.url)) && rxQ(j) === undefined)) return `<section class="wide rx-page">${top}<p class="empty">Checking each carousel…</p></section>`;
  const shown = rxPick(all);
  const by = new Map();
  for (const j of shown) (by.get(j.handle) || by.set(j.handle, []).get(j.handle)).push(j);
  /* John's first (Heewon, Dec 20), then the rest by their best reel's plays. */
  const groups = [...by].map(([h, js]) => [h, js.sort((a, b) => rxPlays(b) - rxPlays(a))]).sort((a, b) => (b[0] === RX_FIRST) - (a[0] === RX_FIRST) || rxPlays(b[1][0]) - rxPlays(a[1][0]));
  if (rx.who && !by.has(rx.who)) rx.who = "";
  const reels = shown.length;
  const pill = (h, label, count) => `<button type="button" class="rx-p${rx.who === h ? " on" : ""}" data-rx="who" data-who="${esc(h)}" aria-pressed="${rx.who === h}">${label}<span>${count}</span></button>`;
  const none = `<p class="empty">No carousels to show yet.</p>`;
  return `<section class="wide rx-page">
    ${top}
    <div class="rx-bar"><div class="rx-f" role="group" aria-label="Creator">${pill("", "All", reels)}${groups.map(([h, js]) => pill(h, `${avatarImg(h)}${esc(nameOf(h))}`, js.length)).join("")}</div>
      <p class="rx-key"><span class="rx-l own">From the reel</span><span class="rx-l near">Partly</span><span class="rx-l new">Rewritten</span></p></div>
    ${groups.length ? "" : none}
    ${groups.map(([h, js]) => `<div class="rx-g" data-who="${esc(h)}"${rx.who && rx.who !== h ? " hidden" : ""}>
      <h2 class="rx-gh" data-toc data-toc-title="${esc(nameOf(h))}"><a href="${esc(pathOf(h))}">${avatarImg(h)}<span>${esc(nameOf(h))}</span></a><small>${js.length} ${js.length === 1 ? "reel" : "reels"}</small></h2>
      ${js.map(rxCard).join("")}</div>`).join("")}
  </section>`;
}

/* Fills a card once its reel and its draft are in: the slides, the script and the words. */
async function rxFill(card) {
  const j = jobOf(card.dataset.h, card.dataset.job);
  if (!j) return;
  const k = rxKey(j), mk = rxMoKey(j);
  /* The reel's moments, beside everything else: a small file, and its stills load as the row is drawn. */
  (rx.moAsked[mk] ??= getJson(`${j.handle}/reels/${rxCode(j.remix.url)}/moments.json`).catch(() => null).then((m) => (rx.mo[mk] = rxMomentsOf(m, j))))
    .then(() => { if (card.isConnected) $(".rx-mo", card).innerHTML = thumbify(rxMoments(j)); });
  /* The reel's words come first (a small file); the script and the slides once the draft is placed. */
  const src = await (rx.asked[k] ??= getJson(`${j.handle}/gens/${j.id}/source.json`).catch(() => null).then((s) => (rx.src[k] = s && typeof s === "object" ? s : null)));
  if (!card.isConnected) return;
  $(".rx-said", card).innerHTML = rxSaid(j);
  rxClamp(card);
  const d = await draftOf(j).catch(() => null);
  if (!d) rx.noDraft[k] = true;
  if (!card.isConnected) return;
  if (d?.slides) {
    fillRail($(".rx-car", card), d, false);
    $(".rx-carw .rx-rl", card).innerHTML = `The carousel<span>${d.slides.length} slides</span>`;
  }
  const sc = rxScript(j);
  $(".rx-script", card).innerHTML = sc.html;
  $(".rx-own", card).textContent = sc.share == null ? "" : `${Math.round(sc.share * 100)}% their words`;
  const cover = d?.slides ? rxLines(d.slides[0])[0] : "";
  $(".rx-t", card).textContent = cover || cap1(src?.caption?.split("\n")[0] || "") || "Carousel";
}
/* "Show all" only where the words run past their lines. */
function rxClamp(card) {
  for (const p of $$(".rx-tx", card)) {
    const b = p.nextElementSibling;
    if (b && !p.classList.contains("open")) b.hidden = p.scrollHeight <= p.clientHeight + 2;
  }
}
const rxSeen = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { rxSeen.unobserve(e.target); rxFill(e.target); }
}, { rootMargin: "600px" });
function remixAfter() {
  rxLoadQuality();
  for (const card of $$("#view .rx[data-job]")) rxSeen.observe(card);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rx]");
  if (!b) return;
  if (b.dataset.rx === "more") {
    const p = b.previousElementSibling, open = !p.classList.contains("open");
    p.classList.toggle("open", open);
    b.textContent = open ? "Show less" : "Show all";
    if (!open && p.getBoundingClientRect().top < 0) p.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" });
    return;
  }
  /* A script slide opens the carousel at that slide, growing out of it in the row. */
  if (b.dataset.rx === "slide") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j || e.target.closest("a")) return;
    cx.from = $(`.rx-car .sl[data-i="${b.dataset.i}"]`, card) || $(".rx-car .sl", card);
    return openCx(j, Number(b.dataset.i));
  }
  if (b.dataset.rx === "who") {
    rx.who = b.dataset.who;
    for (const p of $$(".rx-p")) { const on = p.dataset.who === rx.who; p.classList.toggle("on", on); p.setAttribute("aria-pressed", on); }
    for (const g of $$(".rx-g")) g.hidden = !!rx.who && g.dataset.who !== rx.who;
    buildOutline();
  }
});
/* A script slide lights its slide in the carousel. */
let rxLit = null;
document.addEventListener("pointerover", (e) => {
  if (state.tab !== "remix") return;
  const li = e.target.closest?.(".rx-sc li");
  const f = li ? $(`.rx-car .sl[data-i="${li.dataset.i}"]`, li.closest(".rx")) : null;
  if (f === rxLit) return;
  rxLit?.classList.remove("hl");
  (rxLit = f)?.classList.add("hl");
});
/* Instagram's embed says how tall it wants to be (as its own embed.js listens for); the frame takes that height. */
addEventListener("message", (e) => {
  if (e.origin !== "https://www.instagram.com" || typeof e.data !== "string") return;
  let m;
  try { m = JSON.parse(e.data); } catch { return; }
  const h = Number(m?.details?.height);
  if (m?.type !== "MEASURE" || !(h > 200 && h < 2000)) return;
  const f = $$(".rx-reel iframe").find((x) => x.contentWindow === e.source);
  if (f) f.style.height = `${Math.round(h)}px`;
});
addEventListener("resize", () => { if (state.tab === "remix") for (const c of $$("#view .rx")) rxClamp(c); }, { passive: true });
