/* /slides/internal/sprint-1 (once /slides/internal/remix), under Sprint 1's summary (audit-sprint.js): the send set. For each creator, five carousels to send them (Heewon, Dec 21): three remade
   from their own reels and two of their own (made from their profile in Create, not from a reel). Every one has to
   pass the engine's five checks (its quality.json: voice, coherence, layout, look, photos). Heewon picks each
   slot; until a slot is picked it shows the best carousel that passed, marked Suggested, and a slot nothing
   passing can fill says so rather than showing a failure. The picks are the private store's _picks.json
   (/audit/picks), never this repo, and nothing is sent from the page. Every other carousel of the creator's waits
   folded under Other candidates, to pick from.
   Each card is the carousel, big, with one line under it: its slot, its title, whether it passed, Pick, Download
   and Details. Details holds the rest in closed folds: the reel (its own video, plays, the day it went up and
   what was said in it), the checks, the carousel's words, the reel's screen words and caption, its moments and an
   edit's note.
   Nothing of theirs is in this repo: the list is /gens (or, while the cloud's job board is down, its last copy: cloud-gens.js), the reel and its transcript are the run's own
   source.json and the words are its carousel.json, all read at runtime behind the password.
   A reel's candidate is its newest carousel that passed, else its newest. Reels kept off the page are listed
   in the audit's own remix/page.json ({ "hide": [reel codes] }), not here; until that file is read, or if it
   can't be, no card shows (Heewon, Dec 20).
   In Details, the reel's own moments: 5 to 10 stills from its video at its hook, its cuts and its payoff,
   each with when it comes, so the two sequences read against each other (Heewon, Dec 20). They are the audit's
   <handle>/reels/<code>/moments.json and its jpgs, made off the page by scripts/audit-reel-moments.mjs.
   A run someone changed in the editor has two copies: the engine's own (carousel.original.json, never written
   over) and the edit (carousel.edited.json). The card shows the original, its record and checks; a small link shows
   the edit with its own record, the engine's checks run on it as drawn (quality.edited.json) (Heewon, Dec 20). */

const rx = { src: {}, asked: {}, who: "", q: {}, qAsked: {}, rules: undefined, mo: {}, moAsked: {}, noDraft: {}, orig: {}, ed: {}, qe: {}, view: {},
  picks: undefined, ratings: {}, pickErr: {}, sig: {}, cands: {}, candsAll: {}, det: new Set() };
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
  return { passed: q.passed === true && RX_CHECKS.every(([k]) => checks[k].passed), checks, unmeasured: q.contrast === "not measured", version: Number(q.version) || 0 };
}
/* Today's gate: a pass counts for the send set only from this version of the checks on. v17 is the live engine's
   (daydream-svelte #474, engine 5be31bb4): it checks originals too, and a v16 remix can fail its look check today.
   A pass on an older gate is an old pass: the run is being made again, and doesn't count until it is. */
const RX_GATE = 17;
const rxCurrent = (q) => !!q && q.version >= RX_GATE;
/* A creator's originals: the carousels made for them that weren't remade from a reel (Create and the sandbox).
   Only for the creators with a send set, the ones with remixes. */
const rxOrigs = () => {
  const hs = new Set(rxReels().map((j) => j.handle));
  return (state.gens?.jobs || []).filter((j) => (!j.status || j.status === "done") && !j.remix && j.carousel && hs.has(j.handle));
};
/* Each run's record, read by the server in lots (/audit/records: one request for fifty, read side by side and kept
   a minute there), three lots at a time; `onLot` after each lot that changed something, so the page fills in as
   they come. True when one changed. Every original is asked too, wherever it was made: originals are graded since
   daydream-svelte #474. A lot the server can't answer is asked record by record, as the page used to. */
const RX_LOT = 50;
async function rxGrade(list, onLot) {
  const lots = [];
  for (let i = 0; i < list.length; i += RX_LOT) lots.push(list.slice(i, i + RX_LOT));
  let changed = false;
  const set = (j, raw) => {
    const q = rxQuality(raw);
    if (JSON.stringify(q) === JSON.stringify(rx.q[rxKey(j)])) return false;
    rx.q[rxKey(j)] = q;
    return true;
  };
  const one = async () => {
    for (let lot; (lot = lots.shift()); ) {
      const got = await fetch("/audit/records", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ keys: lot.map(rxKey) }) })
        .then((r) => (r.ok ? r.json() : null), () => null);
      let moved = false;
      for (const j of lot) {
        const raw = got?.records ? got.records[rxKey(j)] : await getJson(`${j.handle}/gens/${j.id}/quality.json`).catch(() => null);
        if (set(j, raw)) moved = true;
      }
      if (moved) { changed = true; onLot?.(); }
    }
  };
  await Promise.all(Array.from({ length: 3 }, one));
  return changed;
}
/* The page's rules and the picks, and beside them every remix's record, then every original's. The send set is
   drawn as soon as the rules and picks are in, and fills in as each lot of records lands: a run whose record hasn't
   come yet is never shown as passing or suggested (rxOk). Remixes come first, the most played reels first, since
   those are the ones the slots suggest. A run can be graded again later (a newer gate re-checks old runs), so with
   `again` the remixes' records are read afresh (and an original's, if it had one), the old ones standing
   meanwhile, and the page draws again only if one changed. An original with no record is asked once a visit:
   asking each again would be a hundred misses a minute. */
/* Records land in lots, three at a time; the page is drawn again once for the lots that land close together, not
   once a lot: each redraw of ~600 cards held the page for about half a second, and a load brings fourteen lots. */
let rxLotT = 0;
const rxRedrawSoon = () => {
  if (!rxLotT) rxLotT = setTimeout(() => { rxLotT = 0; if (state.tab === "remix" && rx.rules) rxRedraw(); }, 400);
};
async function rxLoadQuality(again = false) {
  const lot = rxRedrawSoon;
  let rules = null;
  if (rx.rules === undefined && !rx.rulesAsked) {
    rx.rulesAsked = true;
    rules = Promise.all([
      getJson("remix/page.json").catch(() => null),
      fetch("/audit/picks", { cache: "no-store" }).then((x) => (x.ok ? x.json() : null), () => null),
      fetch("/audit/ratings", { cache: "no-store" }).then((x) => (x.ok ? x.json() : null), () => null),
    ]).then(([r, p, g]) => {
      rx.ratings = g && typeof g === "object" ? g : {};
      rx.rules = r && Array.isArray(r.hide) ? { hide: new Set(r.hide.map(String)) } : null;
      rx.picks = p && typeof p === "object" ? p : null;
      if (state.tab === "remix") draw(false, true);
    });
  }
  const due = (j) => !(rxKey(j) in rx.qAsked) || (again && (j.remix || rx.q[rxKey(j)]));
  rx.qAt = Date.now();
  const grade = (async () => {
    for (const list of [rxReels().filter(due).sort((x, y) => rxPlays(y) - rxPlays(x)), rxOrigs().filter(due)]) {
      if (!list.length) continue;
      for (const j of list) rx.qAsked[rxKey(j)] = true;
      if (await rxGrade(list, again ? null : lot) && again) lot();
    }
  })();
  await Promise.all([rules, grade]);
}
/* Back on the page after a while (another tab, another page of the site): the records are read again. */
const RX_STALE = 60e3;
const rxFreshen = () => { if (state.tab === "remix" && rx.qAt && Date.now() - rx.qAt > RX_STALE) rxLoadQuality(true); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) rxFreshen(); });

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
/* The reel as a row of its moments, each with its time on it, in its own fold of Details; nothing when it has none. */
function rxMoments(j) {
  const m = rx.mo[rxMoKey(j)];
  if (!m) return "";
  return `<div class="rx-mo-row" data-group>${m.list.map((x) => `<figure class="rx-fr"><div class="rx-fi"><img src="${esc(src(x.src))}" alt="The reel at ${rxClock(x.t)}" data-z></div><figcaption>${rxClock(x.t)}</figcaption></figure>`).join("")}</div>`;
}

/* "Nov 20", with the year only when it isn't this one, so the reel's line under it stays one line. */
const dayOf = (d) => (d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) }) : "");

/* Which copy of a run a card shows: the edit when it's toggled on and there is one, else the engine's own. */
const rxEditedOn = (j) => rx.view[rxKey(j)] === "edited" && !!rx.ed[rxKey(j)];
const rxShown = (j) => (rxEditedOn(j) ? rx.ed[rxKey(j)] : rx.orig[rxKey(j)] || drafts[rxKey(j)]);
/* The record for what a card shows: the run's, or the edit's own (undefined while it's graded, null if it couldn't be). */
const rxShownQ = (j) => (rxEditedOn(j) ? rx.qe[rxKey(j)] : rxQ(j));
/* The viewer opens what the card shows. The original of a run that has an edit opens without the editor, so
   changing it can't save over the edit; the edit, or a run with none, opens in the editor as before. */
function rxOpenOpts(j) {
  if (state.tab !== "remix" || !rx.ed[rxKey(j)]) return {};
  return rxEditedOn(j) ? { deck: rx.ed[rxKey(j)] } : { deck: rx.orig[rxKey(j)] || undefined, readOnly: true };
}
const rxEditDay = (d) => (Number.isFinite(d?.updatedAt) ? new Date(d.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "");
/* On the title line, only for a run with an edit: one small link to the other copy. */
function rxCount(j) {
  if (!rx.ed[rxKey(j)]) return "";
  const on = rxEditedOn(j), day = rxEditDay(rx.ed[rxKey(j)]);
  return on ? `<button type="button" class="rx-ln" data-rx="ver" data-v="original">Edited${day ? ` ${esc(day)}` : ""} · show as made</button>` : `<button type="button" class="rx-ln" data-rx="ver" data-v="edited">Show the edit</button>`;
}
/* An edit's note: what it is, and that its checks are its own. */
function rxEditNote(j) {
  if (!rxEditedOn(j)) return "";
  const q = rx.qe[rxKey(j)];
  const graded = q === undefined ? "Checking it as drawn…" : q === null ? "It couldn't be checked." : "The checks are on it as drawn.";
  return `<p class="rx-edn">Someone changed this carousel in the editor${rxEditDay(rx.ed[rxKey(j)]) ? ` on ${esc(rxEditDay(rx.ed[rxKey(j)]))}` : ""}. ${graded}</p>`;
}
/* Redraws what changes with the copy shown: the slides, whether it passed, the words and the checks. */
function rxShow(card, j) {
  const d = rxShown(j);
  if (d?.slides) fillRail($(".rx-car", card), d, false);
  rxNav(card);
  $(".rx-cnt", card).innerHTML = rxCount(j);
  $(".rx-st", card).innerHTML = rxState(j);
  rxDdSet(card, "checks", rxChecksMeta(j), rxChecks(j));
  rxDdSet(card, "words", rxShown(j)?.slides ? `${rxShown(j).slides.length} slides` : "", `<div class="rx-script">${rxScript(j)}</div>`);
  rxDdSet(card, "edit", rxEditDay(rx.ed[rxKey(j)]), rxEditNote(j));
  rxClamp(card);
}

/* The carousel as a post: its slides side by side, four or five across, scrolled or swiped through; on a phone
   one to a screen. The arrows turn as many slides as are in full view, and the dots light the ones that are. */
const RX_CHEV = {
  prev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
};
const rxStep = (rail) => {
  const f = $("figure", rail);
  return f ? f.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 0) : rail.clientWidth;
};
function rxNav(card) {
  const rail = $(".rx-car", card), dots = $(".rx-dots", card);
  if (!rail || !dots) return;
  const figs = $$("figure", rail), n = figs.length;
  if (dots.children.length !== n) dots.innerHTML = n > 1 ? "<i></i>".repeat(n) : "";
  const r = rail.getBoundingClientRect();
  figs.forEach((f, i) => {
    const b = f.getBoundingClientRect();
    dots.children[i]?.classList.toggle("on", b.left >= r.left - 2 && b.right <= r.right + 2);
  });
  const end = rail.scrollWidth - rail.clientWidth;
  $(".rx-go-l", card).hidden = rail.scrollLeft <= 2;
  $(".rx-go-r", card).hidden = rail.scrollLeft >= end - 2;
}
function rxTurn(card, d) {
  const rail = $(".rx-car", card), step = rxStep(rail);
  rail.scrollBy({ left: d * step * Math.max(1, Math.floor((rail.clientWidth + 4) / step)), behavior: RM ? "auto" : "smooth" });
}
/* An edit's own record: read, or, when it has none yet, graded now (no cost; the cloud keeps it). */
async function rxGradeEdit(j) {
  const k = rxKey(j);
  let q = await getJson(`${j.handle}/gens/${j.id}/quality.edited.json`).catch(() => null);
  if (!q) q = await fetch(`/audit/carousel/grade?handle=${encodeURIComponent(j.handle)}&id=${encodeURIComponent(j.id)}`, { method: "POST" }).then((r) => (r.ok ? r.json() : null), () => null).then((r) => r?.quality ?? null);
  rx.qe[k] = rxQuality(q);
}

/* A save from the editor is the run's edit now: the card shows it, and its record is read again (the save graded it). */
function rxSaved(j, d) {
  const k = rxKey(j);
  if (!(k in rx.ed)) return;
  rx.ed[k] = d;
  rx.view[k] = "edited";
  rx.qe[k] = undefined;
  const card = $(`#view .rx[data-job="${CSS.escape(j.id)}"]`);
  if (card) rxShow(card, j);
  rxGradeEdit(j).then(() => { const c = $(`#view .rx[data-job="${CSS.escape(j.id)}"]`); if (c) rxShow(c, j); });
}

/* The carousel's written words, slide by slide, as they are on the slides (Heewon, Dec 21: a plain list, nothing
   scored). A row opens the carousel at its slide. */
const rxLines = (sl) => (sl?.textItems || []).map((t) => String(t.text || "").trim()).filter(Boolean);
function rxScript(j) {
  const d = rxShown(j);
  if (!d?.slides) return `<p class="rx-wait">${rx.noDraft[rxKey(j)] ? "This carousel didn't load. Open it to try again." : "Loading…"}</p>`;
  const items = d.slides.map((sl, i) => {
    const lines = rxLines(sl).map((t) => `<p class="rx-l">${esc(t)}</p>`).join("");
    return `<li data-rx="slide" data-i="${i}"><span class="rx-n">Slide ${i + 1}</span><div>${lines || `<p class="rx-l none">No words</p>`}</div></li>`;
  }).join("");
  return `<ol class="rx-sc">${items}</ol>`;
}

/* The transcript in paragraphs, its own sentences unchanged: a new one where the speaker moves on ("Number two",
   "Lastly", "3.") or once a paragraph runs past about sixty words. The transcripts carry no timestamps, so the
   sentences and their signposts are all there is to go on. */
const RX_TURN = /^["“'(]?(?:number (?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b|(?:first|second|third|fourth|fifth)(?:ly)?\b|next\b|lastly\b|finally\b|and finally\b|last but not least\b|(?:step|tip|rule|book|reason) (?:one|two|three|four|five|\d+)\b|#?\d+[.):]\s)/i;
function rxParas(text) {
  const sentences = String(text || "").replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=["“'(]?[A-Z0-9])/).filter(Boolean);
  const out = [];
  let cur = [], words = 0;
  for (const s of sentences) {
    if (cur.length && (RX_TURN.test(s) || words >= 60)) { out.push(cur.join(" ")); cur = []; words = 0; }
    cur.push(s);
    words += s.split(" ").length;
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}

/* What was said in the reel, beside it: three lines, fading (Heewon, Dec 21: "way too much text"); a click or
   Enter opens the rest in place, eased, and closes it again. The words on the reel's screen and its caption each
   have a fold of Details, left out when the reel has none. */
function rxSaid(j) {
  const src = rx.src[rxKey(j)];
  const label = `<h4 class="rx-k">From the reel</h4>`;
  if (src === undefined) return `${label}<p class="rx-wait">Loading…</p>`;
  const said = src ? rxParas(src.transcript).map((t) => `<p>${esc(t)}</p>`).join("") : "";
  if (!said) return `${label}<p class="rx-wait">${src ? "Nothing was said in this reel." : "The reel's words weren't kept with this run."}</p>`;
  return `${label}<div class="rx-tx" data-rx="more" role="button" tabindex="0" aria-expanded="false" aria-label="What was said in the reel. Show all of it">${said}</div>`;
}
function rxExtras(card, j) {
  const src = rx.src[rxKey(j)], p = (t) => (t ? `<p class="rx-sub">${esc(t)}</p>` : "");
  rxDdSet(card, "screen", "", p(src?.screen));
  rxDdSet(card, "caption", "", p(src?.caption));
}

/* Beside the title: nothing (Heewon, Dec 21). Whether it cleared the checks, and what they found, stays in Details. */
const rxState = () => "";

/* The reel as a plain video: its own mp4 where one is stored (audit/<handle>/reels/<code>.mp4, served by
   /audit/reel/<h>/<code>), on its first frame with a play mark; a click plays it with sound and pauses it. Only a
   reel with no video stored falls back to Instagram's embed. */
const RX_PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>`;
Object.assign(rx, { vids: {}, vidsAsked: {} });
function rxVids(h) {
  return (rx.vidsAsked[h] ??= fetch(`/audit/reel/${encodeURIComponent(h)}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : []), () => [])
    .then((c) => (rx.vids[h] = new Set(Array.isArray(c) ? c.map(String) : []))));
}
function rxVid(j) {
  const h = j.handle, code = rxCode(j.remix.url), vids = rx.vids[h];
  if (!code || vids === undefined) return "";
  if (vids.has(code)) {
    const poster = rx.mo[rxMoKey(j)]?.list[0]?.src;
    return `<video src="/audit/reel/${encodeURIComponent(h)}/${encodeURIComponent(code)}#t=0.1"${poster ? ` poster="${esc(src(poster))}"` : ""} preload="metadata" playsinline loop data-rx="play" aria-label="The reel"></video><button type="button" class="rx-play" data-rx="play" aria-label="Play the reel">${RX_PLAY}</button>`;
  }
  if (rx.embGone.has(code)) return rxStill(j, code);
  return `<iframe class="rx-emb" src="https://www.instagram.com/reel/${esc(code)}/embed/" title="The reel on Instagram" scrolling="no" allowtransparency="true" allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

/* A reel Instagram won't show signed out (taken down, made private, or an account it hides)
   loads its embed's "the link may be broken" box, and never says MOUNTED as a playable embed does. Such a reel
   shows our own still of it instead (its first moment, else its first frame from the creator's posts), with a line
   saying why; the carousel was made from what we kept of it, never from Instagram. */
Object.assign(rx, { embOk: new WeakSet(), embGone: new Set() });
function rxStill(j, code) {
  const still = rx.mo[rxMoKey(j)]?.list[0]?.src || `${j.handle}/examples/${code}_01.jpg`;
  return `<img class="rx-still" src="${esc(src(still))}" alt="" decoding="async"><p class="rx-gone">Instagram won't show this reel</p>`;
}
addEventListener("message", (e) => {
  if (e.origin !== "https://www.instagram.com" || typeof e.data !== "string" || !e.data.includes("MOUNTED")) return;
  const f = $$(".rx-reel iframe").find((x) => x.contentWindow === e.source);
  if (f) rx.embOk.add(f);
});
document.addEventListener("load", (e) => {
  const f = e.target;
  if (!f?.classList?.contains("rx-emb")) return;
  setTimeout(() => {
    const card = f.isConnected && !rx.embOk.has(f) && f.closest(".rx"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j) return;
    rx.embGone.add(rxCode(j.remix.url));
    f.parentElement.innerHTML = rxStill(j, rxCode(j.remix.url));
  }, 4000);
}, true);
/* A reel we hold no still of keeps just the line. */
document.addEventListener("error", (e) => { if (e.target?.classList?.contains("rx-still")) e.target.remove(); }, true);

/* Checks, in Details, on a card that didn't pass: one line per failed check saying what it found in a few words
   ("Voice: 2 lines not in John's words"), each opening to its findings. Left out on one that passed. */
const RX_FOUND = {
  voice: (n, j) => `${plural(n, "line")} not in ${esc(String(nameOf(j.handle)).replace(/^@/, "").split(" ")[0])}'s words`,
  coherence: (n) => `${plural(n, "break")} in the argument`,
  layout: (n) => `${plural(n, "line")} badly placed`,
  look: (n) => `${plural(n, "problem")} with the look`,
  photos: (n) => `${plural(n, "problem")} with the photos`,
};
function rxChecksMeta(j) {
  const q = rxShownQ(j);
  if (q === null) return "Not checked yet";
  if (!q || q.passed) return q?.passed && !rxCurrent(q) ? "Passed an older check" : "";
  return `${RX_CHECKS.filter(([k]) => !q.checks[k].passed).length} of ${RX_CHECKS.length} failed`;
}
function rxChecks(j) {
  const q = rxShownQ(j);
  if (q === null) return `<p class="rx-wait">${j.remix ? "Made before the quality checks." : "Not checked yet."}</p>`;
  if (!q || q.passed) return "";
  return RX_CHECKS.filter(([k]) => !q.checks[k].passed).map(([k, label]) => {
    const ps = q.checks[k].problems;
    const line = `<b>${label}:</b> ${ps.length ? RX_FOUND[k](ps.length, j) : "no reason was given"}`;
    return ps.length ? rxDd(`check-${k}`, line, "", `<ul class="rx-qp">${ps.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`, true) : `<p class="rx-ck">${line}</p>`;
  }).join("");
}

/* A fold of Details: a row with its name and a quiet count, its body opening under it with a short eased height
   and fade (audit-remix.css .rx-dd), closed until asked for. One with nothing in it is left out. */
const RX_CHEV_D = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.25 3.5 3.5 3.5-3.5"/></svg>`;
const rxDd = (key, label, meta, body, small) => `<section class="rx-dd${small ? " rx-dd-s" : ""}" data-dd="${key}"${body ? "" : " hidden"}><button type="button" class="rx-dd-b" data-rx="dd" aria-expanded="false"><span class="rx-dd-l">${label}</span><span class="rx-dd-m">${meta || ""}</span>${RX_CHEV_D}</button><div class="rx-dd-p"><div class="rx-dd-i">${body}</div></div></section>`;
function rxDdSet(card, key, meta, body) {
  const dd = $(`.rx-det [data-dd="${key}"]`, card);
  if (!dd) return;
  dd.hidden = !body;
  $(".rx-dd-m", dd).innerHTML = meta || "";
  $(":scope > .rx-dd-p > .rx-dd-i", dd).innerHTML = body;
}
function rxDdToggle(dd, open = !dd.classList.contains("open")) {
  dd.classList.toggle("open", open);
  $(":scope > .rx-dd-b", dd).setAttribute("aria-expanded", open);
}

/* Download: every slide of the carousel the card shows (the edit, when that's the one shown), 1080x1350 PNGs in
   a zip named for the creator and its title, drawn as the viewer draws them (zipSlides, audit-sandbox.js). The
   button says how far it has got. */
const RX_DL = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/></svg>`;
const rxSlug = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-+|-+$/g, "") || "carousel";
async function rxDownload(card, j, b) {
  if (b.getAttribute("aria-busy") === "true") return;
  const label = $("span", b), set = (t, p) => { label.textContent = t; b.style.setProperty("--p", `${Math.round(p * 100)}%`); };
  b.setAttribute("aria-busy", "true");
  b.classList.add("busy");
  try {
    const blob = await zipSlides(j, { deck: rxShown(j), progress: (i, n) => set(i < n ? `Saving ${i + 1} of ${n}` : "Zipping", i / n) });
    saveBlob(blob, `${j.handle}-${rxSlug($(".rx-t", card).textContent)}.zip`);
    set("Download", 0);
  } catch {
    set("Couldn't save, try again", 0);
    setTimeout(() => { if (!b.classList.contains("busy")) set("Download", 0); }, 4e3);
  } finally {
    b.removeAttribute("aria-busy");
    b.classList.remove("busy");
  }
}

/* The reel, in its fold of Details: its video (put in only when the fold first opens, so a closed card loads no
   video), one line under it, and what was said in it. */
function rxReelMeta(j) {
  const code = rxCode(j.remix.url), when = postedAt(code), plays = rxPlays(j);
  return [plays >= 0 ? `${shortCount(plays)} plays` : "", when ? dayOf(when) : ""].filter(Boolean).map(esc).join(" · ");
}
function rxReel(j) {
  const url = j.remix.url, code = rxCode(url), when = postedAt(code), plays = rxPlays(j);
  const meta = [
    plays >= 0 ? `<span><b>${shortCount(plays)}</b> plays</span>` : "",
    when ? esc(dayOf(when)) : "",
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open reel ↗</a>`,
  ].filter(Boolean).join(`<i class="rx-dot"></i>`);
  return `<div class="rx-bento"><div class="rx-reel"><div class="rx-vid"></div><p class="rx-m">${meta}</p></div><div class="rx-said">${rxSaid(j)}</div></div>`;
}

/* Under a remix in a slot or in "More of their reels, remixed": the creator's own reel it was remade from, a still of it (put in once its
   moments are in, rxFill) with its plays, its day and a link to it. The reel itself plays in Details. */
function rxFrom(j) {
  return `<div class="rx-from"><a class="rx-from-still" href="${esc(j.remix.url)}" target="_blank" rel="noopener noreferrer" aria-label="Their reel on Instagram"></a><p class="rx-from-t"><b>Their reel</b><span>${rxReelMeta(j)}</span><a href="${esc(j.remix.url)}" target="_blank" rel="noopener noreferrer">Open reel ↗</a></p></div>`;
}
function rxFromStill(card, j) {
  const box = $(".rx-from-still", card);
  if (!box || box.firstElementChild) return;
  /* Its first moment; a reel with none keeps just the line. */
  const still = rx.mo[rxMoKey(j)]?.list[0]?.src;
  if (!still) return box.remove();
  box.innerHTML = `<img class="rx-still" src="${esc(src(still))}?w=400" alt="" decoding="async">`;
}
const RX_SLOTS = { remix: 3, original: 2 };
const RX_KIND = { remix: ["Remix", "remixes", "remix"], original: ["Original", "originals", "original"] };
const rxKind = (j) => (j.remix ? "remix" : "original");
/* One carousel: the carousel first, across the card, unboxed; then one line: its slot (or, among the candidates,
   what it is), its title, whether it passed, Suggested on a slot not yet picked, Pick or Unpick, Download and
   Details. o: { slot: 0-based index in its kind, how: "picked" | "suggested" } for a slot; { free } for a
   candidate (whether its kind has a slot open to pick it into). A candidate is drawn smaller. */
function rxCard(j, o = {}) {
  const kind = rxKind(j), code = j.remix ? rxCode(j.remix.url) : "", inSlot = Number.isInteger(o.slot);
  const d = rxShown(j), cover = d?.slides ? rxLines(d.slides[0])[0] : "";
  const n = d?.slides?.length || PH;
  const slides = Array.from({ length: n }, (_, i) => `<figure class="sl lv ph" data-i="${i}"><img alt="" decoding="async">${d?.slides ? slideCount(i, n) : ""}</figure>`).join("");
  const title = rxKey(j) in drafts ? esc(cover || cap1(j.remix ? rx.src[rxKey(j)]?.caption?.split("\n")[0] || "" : j.prompt?.split("\n")[0] || "") || "Carousel") : "";
  const made = madeAt(j) ? new Date(madeAt(j)).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  /* What it is, in a word anyone can read at a glance (a remix is never taken for one of their own posts), then its
     place in the slots or the day it was made. */
  const label = `<span class="rx-kind rx-k-${kind}">${RX_KIND[kind][0]}</span>${inSlot ? ` ${o.slot + 1}` : made ? ` ${made}` : ""}`;
  const can = rx.picks !== null;
  const act = !can ? ""
    : o.how === "picked" ? `<button type="button" class="rx-ln" data-rx="unpick" data-kind="${kind}" data-i="${o.slot}">Unpick</button>`
    : o.how === "suggested" ? `<button type="button" class="rx-pick" data-rx="pick" data-kind="${kind}" data-i="${o.slot}">Pick</button>`
    : o.free ? `<button type="button" class="rx-pick rx-pick-q" data-rx="pick" data-kind="${kind}">Pick</button>`
    : `<span class="rx-full" title="Unpick one of the ${RX_KIND[kind][1]} to pick this one">${RX_KIND[kind][1].replace(/^./, (c) => c.toUpperCase())} full</span>`;
  const open = rx.det.has(rxKey(j));
  const rate = rxRating(j);
  const rating = `<span class="rx-rate" role="group" aria-label="Rating">${[1, 2, 3].map((n) => `<button type="button" data-rx="rate" data-n="${n}" aria-pressed="${rate === n}"${rate === n ? ' class="on"' : ""}>${n}</button>`).join("")}</span>`;
  /* What the card was drawn from, so drawing a creator again keeps a card that hasn't changed as it is (filled). */
  const sig = esc(`${o.slot ?? ""}${o.how || ""}${o.free ? "f" : ""}${o.reel ? "R" : ""}${can ? "" : "n"}r${rate}|${rxQ(j) === undefined ? "?" : rxQ(j) === null ? "-" : rxOk(j) ? "+" : rxQ(j).passed ? "o" : "x"}`);
  return `<article class="mj-row rx${inSlot ? "" : " rx-c"}${open ? " det" : ""}" data-job="${esc(j.id)}" data-h="${esc(j.handle)}" data-reel="${esc(code)}" data-s="${sig}">
    <div class="rx-carw">
      <div class="mj-s rail rx-car" data-act="open" aria-label="The carousel">${slides}</div>
      <button type="button" class="rx-go rx-go-l" data-rx="go" data-d="-1" aria-label="Previous slides" hidden>${RX_CHEV.prev}</button>
      <button type="button" class="rx-go rx-go-r" data-rx="go" data-d="1" aria-label="Next slides">${RX_CHEV.next}</button>
      <div class="rx-dots" aria-hidden="true"></div>
    </div>
    <header class="rx-h"><div class="rx-ti"><span class="rx-slot">${label}</span><h3 class="rx-t">${title}</h3></div>
      <p class="rx-st">${rxState(j)}</p>${o.how === "suggested" ? `<span class="rx-sug" title="Not picked yet">Suggested</span>` : o.how === "picked" ? `<span class="rx-sug rx-mine">Picked</span>` : ""}<p class="rx-cnt">${rxCount(j)}</p><span class="rx-live">${rxLiveMark(code)}</span>
      <span class="rx-acts">${rating}${act}<button type="button" class="rx-zip" data-rx="zip" style="--p: 0%">${RX_DL}<span>Download</span></button><button type="button" class="rx-ln rx-dl" data-rx="det" aria-expanded="${open}">${open ? "Hide details" : "Details"}</button></span></header>
    ${j.remix && (inSlot || o.reel) ? rxFrom(j) : ""}
    <div class="rx-det"><div class="rx-det-i"><div class="rx-stack">
      ${j.remix ? rxDd("reel", "The reel", rxReelMeta(j), rxReel(j)) : rxDd("ask", "What it was asked", "", j.prompt ? `<p class="rx-sub">${esc(cap1(j.prompt))}</p>` : "")}
      ${rxDd("checks", "Checks", rxChecksMeta(j), rxChecks(j))}
      ${rxDd("words", "The carousel's words", d?.slides ? `${d.slides.length} slides` : "", `<div class="rx-script">${rxScript(j)}</div>`)}
      ${j.remix ? `${rxDd("screen", "On screen", "", "")}${rxDd("caption", "Caption", "", "")}${rxDd("mo", "The reel's moments", "", rxMoments(j))}` : ""}
      ${rxDd("edit", "Edited", rxEditDay(rx.ed[rxKey(j)]), rxEditNote(j))}
    </div></div></div>
  </article>`;
}

const RX_FIRST = "jayhoovy";
/* One card per reel: its newest carousel that passed the five checks, else its newest, unless page.json keeps the reel off the page. */
function rxPick(all) {
  const byReel = new Map();
  for (const j of all.slice().sort((a, b) => madeAt(b) - madeAt(a))) {
    if (rx.rules.hide.has(rxCode(j.remix.url))) continue;
    const had = byReel.get(j.remix.url);
    if (!had || (rxOk(j) && !rxOk(had))) byReel.set(j.remix.url, j);
  }
  return [...byReel.values()];
}

/* The cloud's job board is down (cloud-gens.js): its list is the last copy, or rebuilt from its storage, and
   nothing new runs until it's back. One plain line says so, so the page never reads as everything gone. */
const rxBoardDown = () => state.gens?.cloud?.ok === false;
/* Whether "none" can be said: the list was read, and the cloud's part of it with it. */
const rxListKnown = () => !!state.gens && !(rxBoardDown() && !state.gens.cloud.from);

/* ---------- The send set ---------- */
/* Passed all five on today's gate: a record still loading (undefined), none (null) and an old pass never count. */
const rxOk = (j) => rxQ(j)?.passed === true && rxCurrent(rxQ(j));
const rxHidden = (j) => !!j.remix && rx.rules.hide.has(rxCode(j.remix.url));
const rxFirst = (h) => String(nameOf(h)).replace(/^@/, "").split(" ")[0];
/* One creator's five slots and the rest. Each kind's slots hold, in order, what Heewon picked for them (a pick
   whose run is gone, or whose reel is now kept off the page, leaves its slot open), then the best carousels that
   passed and weren't picked, marked suggested: remixes by their reel's plays, one per reel; originals newest
   first. A slot nothing passing can fill stays open (null). Everything not in a slot is a candidate: the ones that
   passed first, then remixes by plays and originals newest first. */
function rxSet(h) {
  const pools = {
    remix: rxPick(rxReels().filter((j) => j.handle === h)).sort((a, b) => rxOk(b) - rxOk(a) || rxPlays(b) - rxPlays(a)),
    original: rxOrigs().filter((j) => j.handle === h).sort((a, b) => rxOk(b) - rxOk(a) || madeAt(b) - madeAt(a)),
  };
  const out = { cands: [] };
  const inSlots = new Set(), reelsIn = new Set();
  for (const kind of ["remix", "original"]) {
    const cap = RX_SLOTS[kind], saved = rx.picks?.[h]?.[kind] || [];
    const slots = Array.from({ length: cap }, (_, i) => {
      const id = typeof saved[i] === "string" ? saved[i].slice(h.length + 1) : "";
      const j = id && jobOf(h, id);
      return j && rxKind(j) === kind && (!j.status || j.status === "done") && !rxHidden(j) ? { j, how: "picked" } : null;
    });
    for (const x of slots) if (x) { inSlots.add(rxKey(x.j)); if (x.j.remix) reelsIn.add(x.j.remix.url); }
    const sugg = pools[kind].filter((j) => rxOk(j) && !inSlots.has(rxKey(j)) && !(j.remix && reelsIn.has(j.remix.url)));
    for (let i = 0; i < cap; i++) {
      if (slots[i] || !sugg.length) continue;
      const j = sugg.shift();
      slots[i] = { j, how: "suggested" };
      inSlots.add(rxKey(j));
      if (j.remix) reelsIn.add(j.remix.url);
    }
    out[kind] = { slots, pool: pools[kind], free: slots.some((x) => x?.how !== "picked") };
  }
  /* Every other carousel of theirs, each version of each reel too (one already in a slot included), so an earlier
     one can be judged against the newest: remixes by their reel's plays, a reel's versions newest first, then the
     originals newest first. A reel kept off the page stays off. */
  /* Their reels, as the Remix page listed them before it became Sprint 1: one card per reel (its newest carousel
     that passed, else its newest; rxPick leaves out a reel kept off the page), the ones that passed first, then by
     plays. A reel already in a slot shows there instead. */
  out.reels = pools.remix.filter((j) => !reelsIn.has(j.remix.url));
  const inReels = new Set(out.reels.map(rxKey));
  const others = rxReels().filter((j) => j.handle === h && !rxHidden(j) && !inSlots.has(rxKey(j)) && !inReels.has(rxKey(j)))
    .sort((a, b) => rxPlays(b) - rxPlays(a) || String(a.remix.url).localeCompare(String(b.remix.url)) || madeAt(b) - madeAt(a));
  /* Rated 3 first, then 2, then 1, then the unrated, each in the order above. */
  out.cands = [...others, ...out.original.pool.filter((j) => !inSlots.has(rxKey(j)))]
    .map((j, i) => [j, i]).sort((a, b) => rxRating(b[0]) - rxRating(a[0]) || a[1] - b[1]).map(([j]) => j);
  return out;
}
/* Heewon's 1 to 3 for a carousel, 0 when it has none. */
const rxRating = (j) => Number(rx.ratings?.[rxKey(j)]) || 0;
const rxPicked = (set) => [...set.remix.slots, ...set.original.slots].filter((x) => x?.how === "picked").length;
const rxPassing = (slots) => slots.filter((x) => x && rxOk(x.j)).length;
/* What decides how a creator's part of the page looks, so a refresh redraws only a creator whose part changed. */
function rxGroupSig(h) {
  const set = rxSet(h), q = (j) => { const r = rxQ(j); return r === undefined ? "?" : r === null ? "-" : rxOk(j) ? "+" : r.passed ? "o" : "x"; };
  const slot = (x) => (x ? `${rxKey(x.j)}${x.how[0]}${q(x.j)}` : "_");
  return [...set.remix.slots.map(slot), ...set.original.slots.map(slot), "|", ...set.reels.map((j) => `${rxKey(j)}${q(j)}${rxRating(j)}`), "|", ...set.cands.map((j) => `${rxKey(j)}${q(j)}${rxRating(j)}`), rx.cands[h] ? "o" : "", rx.candsAll[h] ? "a" : "", rx.pickErr[h] || "", rx.picks === null ? "n" : ""].join(" ");
}

/* Open slots, run together into one quiet box that says why they're open and where the rest are. */
function rxEmpty(h, kind, n, set) {
  const [, plural_, one] = RX_KIND[kind], first = esc(rxFirst(h));
  const pool = set[kind].pool, left = set.cands.filter((j) => rxKind(j) === kind).length;
  const open = n === 1 ? `1 ${one} slot open.` : `${n} ${one} slots open.`;
  let why;
  const old = pool.filter((j) => rxQ(j)?.passed && !rxOk(j)).length;
  if (pool.some((j) => rxQ(j) === undefined)) why = `Checking ${first}'s ${plural_}…`;
  else if (pool.length && pool.every((j) => rxQ(j) === null)) why = `None of ${first}'s ${pool.length} ${pool.length === 1 ? plural_.replace(/s$/, "") : plural_} has been checked yet.`;
  else if (!pool.length) why = `${first} has no ${plural_} yet.`;
  else why = `No ${n < set[kind].slots.length ? "other " : ""}${one} of ${first}'s is ready to send yet.${old ? ` ${old} ${old === 1 ? "is" : "are"} being made again on today's checks.` : ""}`;
  const more = left ? `<button type="button" class="rx-ln" data-rx="cands-go">${left} more below</button>` : "";
  return `<div class="rx-empty"><p><b>${open}</b> ${why}</p>${more}</div>`;
}
function rxSection(h, kind, set) {
  const slots = set[kind].slots, cap = slots.length;
  const out = [];
  for (let i = 0; i < cap; ) {
    if (slots[i]) { out.push(rxCard(slots[i].j, { slot: i, how: slots[i].how })); i++; continue; }
    let n = 0;
    while (i < cap && !slots[i]) { n++; i++; }
    out.push(rxEmpty(h, kind, n, set));
  }
  /* Just the kind: how many pass is said once, over the send set, not on every heading (Heewon, Dec 21). */
  return `<section class="rx-sec"><h3 class="rx-sh">${RX_KIND[kind][1].replace(/^./, (c) => c.toUpperCase())}</h3>${out.join("")}</section>`;
}
/* Everything else of theirs, folded shut; its cards are drawn only once it's opened, eight at first. */
const RX_CANDS = 8;
function rxCands(h, set) {
  const list = set.cands, ok = list.filter(rxOk).length;
  if (!list.length) return "";
  /* Shut until opened: each reel's chosen carousel is above (Their reels, remixed), and drawing every version of
     every reel at once (some six hundred cards) froze the page (Dec 21). Opening it draws them, ratings and all. */
  const open = rx.cands[h] === true;
  const body = open ? rxCandsBody(h, set) : "";
  return `<section class="rx-cands${open ? " open" : ""}"><button type="button" class="rx-cands-b" data-rx="cands" aria-expanded="${open}"><span class="rx-dd-l">Every other version</span><span class="rx-dd-m">${list.length}</span>${RX_CHEV_D}</button><div class="rx-cands-p"><div class="rx-cands-i">${body}</div></div></section>`;
}
function rxCandsBody(h, set) {
  const list = set.cands, shown = list;
  return `${shown.map((j) => rxCard(j, { free: set[rxKind(j)].free })).join("")}${shown.length < list.length ? `<button type="button" class="rx-ln rx-all" data-rx="cands-all">Show all ${list.length}</button>` : ""}`;
}
/* The candidates' cards put in (opened the first time, or all of them asked for), the cards already there kept. */
function rxFillCands(h) {
  const inner = $(`#view .rx-g[data-who="${CSS.escape(h)}"] .rx-cands-i`);
  if (!inner) return;
  const t = document.createElement("template");
  t.innerHTML = thumbify(rxCandsBody(h, rxSet(h)));
  const fresh = [];
  for (const card of $$(".rx[data-job]", t.content)) {
    const was = $$(".rx[data-job]", inner).find((c) => c.dataset.job === card.dataset.job && c.dataset.s === card.dataset.s);
    if (was) card.replaceWith(was);
    else fresh.push(card);
  }
  inner.replaceChildren(t.content);
  for (const card of fresh) rxWatch(card);
  rx.sig[h] = rxGroupSig(h);
}
function rxGroup(h) {
  const set = rxSet(h);
  const err = rx.pickErr[h] ? `<p class="rx-down" role="alert">${esc(rx.pickErr[h])}</p>` : "";
  return `<div class="rx-g" data-who="${esc(h)}"${rx.who && rx.who !== h ? " hidden" : ""}>
    <h2 class="rx-gh" data-toc data-toc-title="${esc(nameOf(h))}"><a href="${esc(pathOf(h))}">${avatarImg(h)}<span>${esc(nameOf(h))}</span></a></h2>${err}
    ${rxSection(h, "remix", set)}${rxSection(h, "original", set)}${rxReelsSec(h, set)}${rxCands(h, set)}</div>`;
}
/* The rest of their reels that were remade (the slots hold the first three), one card each: the carousel, marked
   Remix, and the reel it was made from under it. */
function rxReelsSec(h, set) {
  if (!set.reels.length) return "";
  const free = set.remix.free;
  return `<section class="rx-sec rx-reels"><h3 class="rx-sh">More of their reels, remixed<span>${set.reels.length}</span></h3>${set.reels.map((j) => rxCard(j, { free, reel: true })).join("")}</section>`;
}
/* One creator's part drawn again in place (a pick, a refresh that changed it). A card drawn from the same things
   as before is kept as it is, filled; a new one fills from what's already loaded. Skipped when nothing that
   decides the part changed, unless forced. */
function rxPaint(h, force) {
  const old = $(`#view .rx-g[data-who="${CSS.escape(h)}"]`), sig = rxGroupSig(h);
  if (!old) return draw(false, true);
  if (!force && rx.sig[h] === sig) return;
  rx.sig[h] = sig;
  const t = document.createElement("template");
  t.innerHTML = thumbify(rxGroup(h)).trim();
  const g = t.content.firstElementChild, fresh = [];
  for (const card of $$(".rx[data-job]", g)) {
    const was = $$(".rx[data-job]", old).find((c) => c.dataset.job === card.dataset.job && c.dataset.s === card.dataset.s);
    if (was) card.replaceWith(was);
    else fresh.push(card);
  }
  old.replaceWith(g);
  for (const card of fresh) rxWatch(card);
  buildOutline();
}
/* The page drawn again for new records: only the creators whose part changed, or the whole page when there's no
   part to change yet or the creators themselves changed. */
function rxRedraw() {
  /* Off the send set (the summary, or a day's updates) only the summary's live numbers change. */
  if (spTab() !== "send") return sprintRefresh();
  const drawn = $$("#view .rx-g").map((g) => g.dataset.who).join();
  if (!drawn || drawn !== rxCreators().join()) return draw(false, true);
  for (const h of rxCreators()) rxPaint(h);
  rxPills();
  rxMarks();
  sprintRefresh();
}

/* John's first (Heewon, Dec 20), then the rest by their best reel's plays. */
const rxCreators = () => {
  const best = new Map();
  for (const j of rxReels()) if (!rxHidden(j)) best.set(j.handle, Math.max(best.get(j.handle) ?? -1, rxPlays(j)));
  return [...best.keys()].sort((a, b) => (b === RX_FIRST) - (a === RX_FIRST) || best.get(b) - best.get(a));
};
/* The page, the sprint's homepage (Heewon, Dec 24): this week's goal, then a tab for each day of the sprint
   (audit-sprint.js), then two more: Sprint 1's summary and its before and afters, and the send set. Unpicked, it
   opens on the newest day with updates. */
function remixView() {
  const names = SP_CREATORS.map(spFirst), days = spDays();
  const span = days.length ? `${spDate(days[0].date, { month: "short", day: "numeric" })} to ${spDate(days.at(-1).date, { month: "short", day: "numeric" })} · ` : "";
  const top = `${spSwitch("remix")}<div class="rx-top sp-top"><h1>Sprint 2</h1><p class="sub">${esc(span)}${esc(names.slice(0, -1).join(", "))} and ${esc(names.at(-1))}.</p></div>`;
  const on = spTab();
  const body = on === "send" ? sendSetView() : on === "sprint" ? sprintTop() : spDayPanel(on);
  return `<section class="wide rx-page sp">${top}${spBanner()}${spTabs(on)}<div id="sp-panel" class="sp-panel${on === "send" || on === "sprint" ? "" : " sp-dayp"}" role="tabpanel" aria-labelledby="sp-t-${esc(on)}">${body}</div></section>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest('[data-sp="sub"]');
  if (!b || spTab() === b.dataset.sub) return;
  rx.sub = b.dataset.sub;
  draw(false, true);
  scrollTo({ top: 0 });
  spTabSettle(b.dataset.sub);
});
function sendSetView() {
  const all = rxReels();
  const down = rxBoardDown() ? `<p class="rx-down" role="status">New runs are paused while the cloud's job queue is down. These are the carousels already made.</p>` : "";
  const head = `<div class="sp-send"><h2 class="sp-sh" data-toc>Carousels to send</h2><p class="sub">Three remixes and two originals each. Rate any of them 1 to 3; 3s rise to the top.</p>${down}</div>`;
  if (!all.length) {
    const why = !state.loaded && !state.gens ? "Loading…" : rxListKnown() ? "No carousels have been remade from a reel yet." : "Couldn't load the carousels right now. Try again in a moment.";
    return `${head}<p class="empty">${why}</p>`;
  }
  if (rx.rules === undefined || rx.picks === undefined) return `${head}<p class="empty">Loading…</p>`;
  if (!rx.rules) return `${head}<p class="empty">Couldn't load which reels to show. Try again in a moment.</p>`;
  const hs = rxCreators();
  if (rx.who && !hs.includes(rx.who)) rx.who = "";
  const noPicks = rx.picks === null ? `<p class="rx-down" role="status">Couldn't load your picks, so these are only suggestions for now. Reload in a moment to pick.</p>` : "";
  const pill = (h, label, count) => `<button type="button" class="rx-p${rx.who === h ? " on" : ""}" data-rx="who" data-who="${esc(h)}" aria-pressed="${rx.who === h}">${label}${count}</button>`;
  return `${head}${spReady()}${noPicks}
    <div class="rx-bar"><div class="rx-f" role="group" aria-label="Creator">${pill("", "All", "")}${hs.map((h) => pill(h, `${avatarImg(h)}${esc(nameOf(h))}`, "")).join("")}</div></div>
    ${hs.length ? hs.map(rxGroup).join("") : `<p class="empty">No carousels to show yet.</p>`}`;
}

/* A card's photos, asked for side by side as soon as its draft is in. Its slides are drawn one at a time, and each
   used to wait for its own photo first (up to a second apiece from /audit/files); the drawing now finds them in the
   browser's cache. */
const rxWarm = new Set();
function rxWarmPhotos(d) {
  for (const s of d?.slides || []) {
    const u = smallPhoto(s?.photoUri);
    if (u === s?.photoUri || rxWarm.has(u)) continue;
    rxWarm.add(u);
    fetch(u).then((r) => r.blob()).catch(() => rxWarm.delete(u));
  }
}
/* Fills a card once its reel and its draft are in: the slides, the script and the words. */
async function rxFill(card) {
  const j = jobOf(card.dataset.h, card.dataset.job);
  if (!j) return;
  const k = rxKey(j);
  let said = null;
  /* The run's draft (its carousel.json: the edit, where there is one), the engine's own copy, and the edit apart,
     asked for at once, beside the reel's words rather than after them: each file is a round trip of up to a second. */
  const base = `${j.handle}/gens/${j.id}`;
  const copy = (name) => getJson(`${base}/${name}`).catch(() => null).then((c) => (c?.slides ? placed(c).catch(() => null) : null));
  const drafted = Promise.all([draftOf(j).catch(() => null).then((d) => (rxWarmPhotos(d), d)), copy("carousel.original.json"), copy("carousel.edited.json")]);
  if (j.remix) {
    const mk = rxMoKey(j);
    /* The reel's moments, beside everything else: a small file, and its stills load as the row is drawn. */
    (rx.moAsked[mk] ??= getJson(`${j.handle}/reels/${rxCode(j.remix.url)}/moments.json`).catch(() => null).then((m) => (rx.mo[mk] = rxMomentsOf(m, j))))
      .then(() => {
        if (!card.isConnected) return;
        rxFromStill(card, j);
        rxDdSet(card, "mo", rx.mo[mk] ? `${rx.mo[mk].list.length} stills` : "", thumbify(rxMoments(j)));
        const v = $(".rx-vid video", card), first = rx.mo[mk]?.list[0]?.src;
        if (v && first && !v.poster) v.poster = src(first);
      });
    /* The reel's words come first (a small file); the script and the slides once the draft is placed. */
    said = await (rx.asked[k] ??= getJson(`${j.handle}/gens/${j.id}/source.json`).catch(() => null).then((s) => (rx.src[k] = s && typeof s === "object" ? s : null)));
    if (!card.isConnected) return;
    $(".rx-said", card).innerHTML = rxSaid(j);
    rxExtras(card, j);
    rxClamp(card);
  }
  const [d, orig, ed] = await drafted;
  rx.orig[k] = orig;
  /* Only a run the cloud made has its own copy apart; anywhere else the Blob carousel.json is simply the run's. */
  rx.ed[k] = orig ? ed : null;
  if (!d && !orig) rx.noDraft[k] = true;
  if (!card.isConnected) return;
  rxShow(card, j);
  if (ed && !(k in rx.qe)) {
    rx.qe[k] = undefined;
    rxGradeEdit(j).then(() => { if (card.isConnected) rxShow(card, j); });
  }
  const shown = rxShown(j), cover = shown?.slides ? rxLines(shown.slides[0])[0] : "";
  $(".rx-t", card).textContent = cover || cap1((j.remix ? said?.caption : j.prompt)?.split("\n")[0] || "") || "Carousel";
}
/* "Show all" only where the words run past their lines. */
function rxClamp(card) {
  for (const p of $$(".rx-tx", card)) p.classList.toggle("over", p.classList.contains("open") || p.scrollHeight > p.clientHeight + 2);
}
/* What was said, opened to its full height and closed to three lines, eased (the height it goes to is measured, so
   the move can be a CSS transition, which a second click turns around). */
function rxMore(p) {
  const open = !p.classList.contains("open");
  p.style.maxHeight = `${p.scrollHeight}px`;
  if (open) p.addEventListener("transitionend", () => { if (p.classList.contains("open")) p.style.maxHeight = "none"; }, { once: true });
  else { p.getBoundingClientRect(); p.style.maxHeight = ""; }
  p.classList.toggle("open", open);
  p.setAttribute("aria-expanded", open);
  p.setAttribute("aria-label", `What was said in the reel. ${open ? "Show less" : "Show all of it"}`);
  rxClamp(p.closest(".rx"));
}
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('.rx-tx[data-rx="more"]')) { e.preventDefault(); rxMore(e.target); }
});
const rxSeen = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { rxSeen.unobserve(e.target); rxFill(e.target); }
}, { rootMargin: "600px" });
/* Only the cards near the screen shimmer while they wait (.near): the page holds some six hundred cards, and a
   shimmer on each of their ~4,000 waiting slides took most of every frame. */
const rxNear = new IntersectionObserver((es) => {
  for (const e of es) e.target.classList.toggle("near", e.isIntersecting);
}, { rootMargin: "300px" });
/* A card put on the page: filled once it comes near, its arrows and dots set then (rxShow), not now: setting them
   reads the layout, and doing that for every card of a redraw laid the whole page out again once a card. */
function rxWatch(card) {
  rxSeen.observe(card);
  rxNear.observe(card);
}
/* ---------- Live: new runs and grades come in while the page is open ----------
   The page polls the queue every few seconds already (livePoll). On Remix, a reel whose remake is queued or
   running says "Re-running…" (a queued job's reel is its source.json, written before it runs); once a minute,
   or as soon as a run finishes, the finished runs and their quality records are read again. A reel whose shown
   run changes, or whose shown run is graded again, is marked "Updated", and only a creator whose send set or
   candidates changed is drawn again. */
Object.assign(rx, { run: {}, srcOf: {}, genAt: 0, upd: {} });
const RX_POLL = 60e3;
function rxLiveMark(code) {
  if (rx.run[code]) return `<span class="rx-run">${rx.run[code] === "running" ? "Re-running…" : "Queued to re-run"}</span>`;
  const at = rx.upd[code];
  return at ? `<span class="rx-upd" title="This card changed while the page was open">Updated ${new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>` : "";
}
function rxMarks() {
  for (const card of $$("#view .rx[data-reel]")) {
    const slot = $(".rx-live", card), html = rxLiveMark(card.dataset.reel);
    if (slot && slot.innerHTML !== html) slot.innerHTML = html;
  }
}
/* Which run each reel shows, and what decides it: the run and its record. */
function rxShownSig() {
  const out = {};
  for (const j of rxPick(rxReels())) out[rxCode(j.remix.url)] = { j, sig: `${j.id} ${JSON.stringify(rxQ(j) ?? null)}` };
  return out;
}
async function rxLive(prevQ) {
  if (state.tab !== "remix" || !rx.rules || document.hidden) return;
  const items = (state.queue || []).filter((x) => x.remix);
  const live = items.filter((x) => x.status !== "done" && x.status !== "failed");
  await Promise.all(live.filter((x) => !rx.srcOf[x.id]).map((x) => getJson(`${x.handle}/gens/${x.id}/source.json`).then((s) => { const c = rxCode(s?.url); if (c) rx.srcOf[x.id] = c; }, () => {})));
  const run = {};
  for (const x of live) if (rx.srcOf[x.id]) run[rx.srcOf[x.id]] = run[rx.srcOf[x.id]] === "running" ? "running" : x.status;
  const runChanged = JSON.stringify(run) !== JSON.stringify(rx.run);
  rx.run = run;
  const finished = items.some((x) => x.status === "done" && prevQ?.some((y) => y.id === x.id && y.status !== "done"));
  if (finished || Date.now() - rx.genAt > RX_POLL) return rxRefresh();
  if (runChanged) rxMarks();
}
async function rxRefresh() {
  if (rx.busy) return;
  rx.busy = true;
  rx.genAt = Date.now();
  try {
    const before = rxShownSig(), wasDown = rxBoardDown(), hsBefore = rxCreators().join();
    const gens = await getJson("_gens/state.json").catch(() => null);
    if (gens) { state.gens = gens; applyJobEdits(); }
    /* New runs' records, and again those of the remixes on the page (a run can be graded again later) and of
       any original that has one. */
    const onPage = new Set(Object.values(before).map((v) => rxKey(v.j)));
    for (const h of rxCreators()) { const set = rxSet(h); for (const x of [...set.remix.slots, ...set.original.slots]) if (x) onPage.add(rxKey(x.j)); }
    const next = [...rxReels(), ...rxOrigs()].filter((j) => !(rxKey(j) in rx.qAsked) || (onPage.has(rxKey(j)) && (j.remix || rx.q[rxKey(j)])));
    for (const j of next) rx.qAsked[rxKey(j)] = true;
    await rxGrade(next);
    if (state.tab !== "remix") return;
    const after = rxShownSig();
    for (const [code, a] of Object.entries(after)) if (before[code] && before[code].sig !== a.sig) rx.upd[code] = Date.now();
    /* A creator come or gone, or the board going down or coming back (the line saying new runs are paused comes or
       goes): the page is drawn again. Otherwise only a creator whose part changed. */
    if (rxCreators().join() !== hsBefore || wasDown !== rxBoardDown()) return draw(false, true);
    rxRedraw();
  } finally {
    rx.busy = false;
  }
}

/* The creators' pills say how many of five each has picked. */
function rxPills() {
  for (const p of $$("#view .rx-p[data-who]")) {
    const n = p.dataset.who && $("span", p);
    if (n) n.textContent = "";
  }
}

/* A pick, saved: the creator's part shows it at once, and goes back with a line saying so if it couldn't be saved. */
async function rxSavePicks(h, kind, keys) {
  const was = rx.picks[h];
  rx.picks = { ...rx.picks, [h]: { ...(was || {}), [kind]: keys } };
  rx.pickErr[h] = "";
  rxPaint(h);
  rxPills();
  const got = await fetch("/audit/picks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: h, kind, keys }) })
    .then((r) => (r.ok ? r.json() : null), () => null);
  if (got) rx.picks = { ...rx.picks, [h]: got };
  else {
    rx.picks = { ...rx.picks, [h]: was };
    rx.pickErr[h] = "Couldn't save that pick. Try again in a moment.";
  }
  rxPaint(h);
  rxPills();
  sprintRefresh();
}
/* Pick into slot i (a suggested slot's own), or into the first slot not yet picked; unpick slot i. */
function rxPickAt(h, kind, i, key) {
  const set = rxSet(h), cap = RX_SLOTS[kind];
  const keys = set[kind].slots.map((x) => (x?.how === "picked" ? rxKey(x.j) : null));
  const at = Number.isInteger(i) ? i : keys.indexOf(null);
  if (at < 0 || at >= cap) return;
  keys[at] = key;
  rxSavePicks(h, kind, keys);
}

function remixAfter() {
  sprintAfter();
  rxLoadQuality();
  rxFreshen();
  if (!rx.genAt) rx.genAt = Date.now();
  if (rx.rules && rx.picks !== undefined) for (const h of rxCreators()) rx.sig[h] = rxGroupSig(h);
  for (const card of $$("#view .rx[data-job]")) rxWatch(card);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rx]");
  if (!b) return;
  if (b.dataset.rx === "go") return rxTurn(b.closest(".rx"), Number(b.dataset.d));
  /* Details: the link opens and closes its stack of folds; each fold opens and closes on its own. */
  if (b.dataset.rx === "det") {
    const card = b.closest(".rx"), open = !card.classList.contains("det"), k = `${card.dataset.h}/${card.dataset.job}`;
    card.classList.toggle("det", open);
    if (open) rx.det.add(k); else rx.det.delete(k);
    b.textContent = open ? "Hide details" : "Details";
    b.setAttribute("aria-expanded", open);
    return;
  }
  if (b.dataset.rx === "dd") {
    const dd = b.closest(".rx-dd");
    rxDdToggle(dd);
    /* The reel's fold: its video goes in the first time it opens, and what was said is measured now it shows. */
    if (dd.dataset.dd === "reel" && dd.classList.contains("open")) {
      const card = dd.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
      if (j) rxVids(j.handle).then(() => { const v = $(".rx-vid", card); if (card.isConnected && !v.firstElementChild) v.innerHTML = rxVid(j); });
      if (card) rxClamp(card);
    }
    return;
  }
  /* A rating: shown at once, kept on the server; the same number again clears it. Put back if it can't be saved. */
  if (b.dataset.rx === "rate") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j) return;
    const key = rxKey(j), was = rx.ratings[key] ?? null, n = Number(b.dataset.n), next = was === n ? null : n;
    const put = (v) => { if (v === null) delete rx.ratings[key]; else rx.ratings[key] = v; rxPaint(j.handle); sprintRefresh(); };
    put(next);
    fetch("/audit/ratings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, rating: next }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((all) => { rx.ratings = all && typeof all === "object" ? all : rx.ratings; })
      .catch(() => { put(was); rx.pickErr[j.handle] = "Couldn't save that rating. Try again in a moment."; rxPaint(j.handle, true); });
    return;
  }
  /* The send set: Pick (a suggested slot's own, or a candidate into the first slot not yet picked) and Unpick. */
  if (b.dataset.rx === "pick" || b.dataset.rx === "unpick") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j || !rx.picks) return;
    const i = b.dataset.i === undefined ? undefined : Number(b.dataset.i);
    return rxPickAt(j.handle, b.dataset.kind, i, b.dataset.rx === "pick" ? rxKey(j) : null);
  }
  /* Other candidates: drawn the first time they're opened, then eased open and shut like a fold. */
  if (b.dataset.rx === "cands" || b.dataset.rx === "cands-go" || b.dataset.rx === "cands-all") {
    const g = b.closest(".rx-g"), h = g?.dataset.who;
    if (!h) return;
    if (b.dataset.rx === "cands-all") { rx.candsAll[h] = true; return rxFillCands(h); }
    const go = b.dataset.rx === "cands-go", open = go || rx.cands[h] !== true;
    const sec = $(".rx-cands", g);
    if (!sec) return;
    if (open && rx.cands[h] !== true) {
      rx.cands[h] = true;
      /* Its cards go in shut, and it opens a frame later, so it eases open rather than appearing. */
      if (!$(".rx-cands-i", sec).childElementCount) rxFillCands(h);
      requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.add("open")));
    } else if (!open) {
      rx.cands[h] = false;
      sec.classList.remove("open");
    }
    $(".rx-cands-b", sec).setAttribute("aria-expanded", String(open));
    rx.sig[h] = rxGroupSig(h);
    if (go) sec.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
    return;
  }
  if (b.dataset.rx === "more") return rxMore(b);
  if (b.dataset.rx === "zip") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    return j && rxDownload(card, j, b);
  }
  if (b.dataset.rx === "play") {
    const card = b.closest(".rx"), v = $(".rx-vid video", card);
    if (!v) return;
    if (v.paused) { v.muted = false; v.play().catch(() => {}); } else v.pause();
    v.onplay = v.onpause = () => card.classList.toggle("playing", !v.paused);
    return;
  }
  /* A script slide opens the carousel at that slide, growing out of it in the row. */
  if (b.dataset.rx === "slide") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j || e.target.closest("a")) return;
    cx.from = $(`.rx-car .sl[data-i="${b.dataset.i}"]`, card) || $(".rx-car .sl", card);
    return openCx(j, Number(b.dataset.i));
  }
  /* As made / Edited: which copy the card shows. */
  if (b.dataset.rx === "ver") {
    const card = b.closest(".rx[data-job]"), j = card && jobOf(card.dataset.h, card.dataset.job);
    if (!j) return;
    rx.view[rxKey(j)] = b.dataset.v === "edited" ? "edited" : "";
    rxShow(card, j);
    return;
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
/* Only the cards near the screen; the rest are set when they come near. */
addEventListener("resize", () => { if (state.tab === "remix") for (const c of $$("#view .rx.near")) { rxClamp(c); rxNav(c); } }, { passive: true });
/* A carousel scrolled (by its arrows, a swipe or a trackpad): its arrows and dots follow, once a frame. */
document.addEventListener("scroll", (e) => {
  const rail = e.target?.classList?.contains("rx-car") ? e.target : null;
  if (!rail || rail.rxF) return;
  rail.rxF = requestAnimationFrame(() => { rail.rxF = 0; const c = rail.closest(".rx"); if (c) rxNav(c); });
}, { capture: true, passive: true });
