/* /slides/internal/sprint-1 (once /slides/internal/remix): the sprint's homepage. This week's goal, a tab for each day of the
   sprint (its updates, or a holiday), then the summary of what Sprint 1 changed for its five creators, before and
   after, and the send set (audit-remix.js), which stays as it was: Heewon still picks from it (Dec 21).
   Every number is read from stored data at runtime, or is an aggregate count with its source named here:
   - Carousels learned from, and the other platforms' posts: /audit/sprint (src/routes/audit/sprint), each
     creator's voice profile before the Dec 21 rebuild (its backup in the cloud's storage) and now.
   - Remix layout: SP_LAYOUT below. Slides passing the layout check, before and after the fix that set remix words
     at their reel's scale (daydream-svelte #472, its Proof table: every shown remix re-laid out with no model
     calls, origin/main's engine against the fix, layout check v16).
   - The viewer's slide turn: SP_TURN below (Gallery #103, its Numbers table).
   - A carousel then and now: picked here from the creator's own runs (state.gens), never named in this repo.
   - The send set's readiness: the runs' own quality.json, as the send set reads them. */
const sp = { doc: undefined, who: "jayhoovy" };
/* The sprint's creators, in the page's order: the four we interviewed, then Ashley, added Dec 22 and profiled for
   the first time in this sprint, so her "before" is nothing (/audit/sprint says which creators are new). */
const SP_CREATORS = ["jayhoovy", "bakingforbusiness", "sugar.sparrow", "ranastudies_", "ashley.elle.co"];

/* daydream-svelte #472, "Proof": [passing before, passing after, slides] per creator, Dec 21. */
const SP_LAYOUT = { jayhoovy: [9, 55, 67], bakingforbusiness: [10, 38, 40], "sugar.sparrow": [2, 38, 38], ranastudies_: [7, 21, 24] };
/* Gallery #103, "Numbers": one slide turn in the full-screen viewer, its worst frame, before and after. */
const SP_TURN = ["471–556 ms", "33–42 ms"];
const SP_PLATFORM = { tiktok: "TikTok", "tiktok-spoken": "TikTok (spoken)", youtube: "YouTube", x: "X", linkedin: "LinkedIn", threads: "Threads", "stanley-brain": "Stanley Brain", pinterest: "Pinterest", podcast: "Podcast", blog: "Blog", facebook: "Facebook", skool: "Skool", stan: "Stan", website: "Website", substack: "Substack", "instagram-reels": "Instagram reels" };
const spPlatform = (k) => SP_PLATFORM[k] || String(k).replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
const spN = (x) => (Number.isFinite(x) ? x.toLocaleString("en-US") : "–");
const spFirst = (h) => String(nameOf(h)).replace(/^@/, "").split(" ")[0];
const spSum = (xs) => xs.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
const spDay = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""; };

function spLoad() {
  if (sp.loading) return sp.loading;
  return (sp.loading = fetch("/audit/sprint", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null), () => null)
    .then((d) => (sp.doc = Array.isArray(d?.creators) ? d : null)));
}
/* The creators with both sides of their profile read. */
const spRows = () => (sp.doc?.creators || []).filter((c) => c.before && c.now);

/* A pair of thin bars on one scale, before (grey, the reference) and now (the accent), each labelled at its end. */
function spPair(label, before, now, max, beforeText, nowText, tip) {
  const w = (v) => Math.max(0.006, (Number(v) || 0) / (max || 1)).toFixed(4);
  return `<div class="sp-row" title="${esc(tip)}"><span class="sp-who">${label}</span><div class="sp-bars" role="img" aria-label="${esc(tip)}">
    <div class="sp-b was"><i style="--v:${w(before)}"></i><span>${beforeText}</span></div>
    <div class="sp-b now"><i style="--v:${w(now)}"></i><span>${nowText}</span></div></div></div>`;
}
const spKey = `<p class="sp-key" aria-hidden="true"><span class="was">Before</span><span class="now">Now</span></p>`;
const spWho = (h) => `${avatarImg(h)}<span>${esc(spFirst(h))}</span>`;

/* What's ready to send, live: across the creators with a send set, the carousels in their slots that pass all five
   of today's checks (rxOk; a held reel is never in a slot). While records are still coming in, how many are left. */
function spToSend() {
  if (typeof rx === "undefined" || !rx.rules || rx.picks === undefined) return null;
  const hs = rxCreators();
  let n = 0;
  for (const h of hs) { const set = rxSet(h); n += rxPassing(set.remix.slots) + rxPassing(set.original.slots); }
  const waiting = [...rxReels(), ...rxOrigs()].filter((j) => !rxHidden(j) && rxQ(j) === undefined).length;
  const three = Object.values(rx.ratings || {}).filter((v) => v === 3).length;
  return { n, cap: hs.length * 5, creators: hs.length, waiting, three };
}
const spNum = (x) => `<em class="sp-num">${x}</em>`;
function spSendLine() {
  const t = spToSend();
  if (!t) return { big: `We have ${spNum("…")} carousels to send`, sub: "Reading the send set…" };
  const sub = `of ${t.cap}: five for ${t.creators === 1 ? "the one creator" : `each of the ${t.creators === 4 ? "four" : t.creators} creators`}, each ready to send by the five checks.${t.three ? ` You've rated ${spN(t.three)} ${t.three === 1 ? "carousel" : "carousels"} 3.` : ""}${t.waiting ? ` Still checking ${spN(t.waiting)} ${t.waiting === 1 ? "carousel" : "carousels"}.` : ""}`;
  return { big: `We have ${spNum(spN(t.n))} ${t.n === 1 ? "carousel" : "carousels"} to send`, sub, t };
}

/* The sprint in a few sentences, each with its number in colour: what's ready, then what changed. */
function spHeads(rows) {
  const out = [];
  const send = spSendLine();
  out.push(`<div class="sp-head" data-sp="send"><p class="sp-big">${send.big}</p><p class="sp-hs">${esc(send.sub)}</p></div>`);
  if (rows.length) {
    const b = spSum(rows.map((c) => c.before.carousels)), n = spSum(rows.map((c) => c.now.carousels));
    const all = sp.doc?.creators || [], miss = all.filter((c) => !c.before).map((c) => spFirst(c.handle));
    const fresh = rows.filter((c) => c.fresh).map((c) => spFirst(c.handle));
    out.push(`<div class="sp-head"><p class="sp-big">Trained on ${spNum(`+${spN(n - b)}`)} carousels</p><p class="sp-hs">${esc(`${spN(n)} now, up from ${spN(b)} before this sprint, across ${rows.length === 4 ? "the four creators" : `${rows.length} creators`}.${fresh.length ? ` ${fresh.join(" and ")} had no profile before.` : ""}${miss.length ? ` Left out: ${miss.join(", ")}, whose profile before couldn't be read.` : ""}`)}</p></div>`);
    const e = spSum(rows.map((c) => c.elsewhere?.posts)), eb = spSum(rows.map((c) => c.beforeElsewhere?.posts));
    const plats = new Set(rows.flatMap((c) => Object.keys(c.elsewhere?.by || {})));
    if (e) out.push(`<div class="sp-head"><p class="sp-big">Their voices read ${spNum(`+${spN(e - eb)}`)} posts beyond Instagram</p><p class="sp-hs">${esc(`From ${plats.size} other platforms${plats.has("stanley-brain") ? " and Stanley Brain" : ""}; ${eb ? `${spN(eb)} before` : "none before this sprint"}.`)}</p></div>`);
  }
  const L = Object.values(SP_LAYOUT), all = spSum(L.map((x) => x[2])), lb = spSum(L.map((x) => x[0])), la = spSum(L.map((x) => x[1]));
  out.push(`<div class="sp-head"><p class="sp-big">${spNum(`${Math.round((100 * la) / all)}%`)} of remix slides placed well</p><p class="sp-hs">${esc(`Up from ${Math.round((100 * lb) / all)}%: ${la} of ${all} slides clear the layout check, from ${lb}.`)}</p></div>`);
  return `<div class="sp-heads">${out.join("")}</div>`;
}

function spGoalStatus() {
  const t = spToSend();
  return `${t ? `${spNum(spN(t.n))} of ${spN(t.cap)}` : spNum("…")} ready to send · we want to send them tonight`;
}
/* Super Specific Goals: last week's and this week's, each with where it stands. Last week's status is the live
   count of what's ready to send. */
function spGoals() {
  const ssg = spSsg();
  return `<section class="sp-sec sp-ssg"><h2 data-toc>Super Specific Goals</h2>
    <div class="sp-goal" data-sp="ssg"><p class="sp-gk">Last week</p><p class="sp-big">Send the creators these newly improved carousels for feedback</p><p class="sp-gs">${spGoalStatus()}</p></div>
    ${ssg ? `<div class="sp-goal"><p class="sp-gk">This week</p><p class="sp-big">${esc(ssg)}</p><p class="sp-gs">${spNum("In progress")}</p></div>` : ""}
  </section>`;
}

/* This week's Super Specific Goal, the page's first thing: one large sentence in a plain grey block, standing out by
   its size and place, not its colour. Its words are kept with the daily updates in the private store (the file's
   `sprint.goal`), so the homepage and every day's page say the same thing. */
const spSsg = () => spUp.sprint?.goal || "";
const spBanner = () => (spSsg() ? `<section class="sp-banner" aria-label="This week's goal"><p class="sp-bk">This week's goal</p><p class="sp-bt">${esc(spSsg())}</p></section>${state.tab === "remix" ? sxTraining() : ""}` : "");

/* The daily updates, newest first, from the private store via /audit/sprint/updates (never in this repo). Each day
   has its own page, /slides/internal/updates/<date>, listed in the sidebar under Sprint 1; the Sprint 1 homepage has a tab for each. */
const spUp = { days: undefined, sprint: null, cards: {}, story: {}, training: null };
function spUpdatesLoad() {
  if (spUp.loading) return spUp.loading;
  return (spUp.loading = fetch("/audit/sprint/updates", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null), () => null)
    .then((d) => {
      spUp.sprint = d?.sprint && typeof d.sprint === "object" ? d.sprint : null;
      spUp.cards = d?.cards && typeof d.cards === "object" ? d.cards : {};
      spUp.story = d?.story && typeof d.story === "object" ? d.story : {};
      spUp.training = d?.training && typeof d.training === "object" ? d.training : null;
      spUp.sprint1 = d?.sprint1 && typeof d.sprint1 === "object" ? d.sprint1 : null;
      return (spUp.days = Array.isArray(d?.days) ? d.days : []);
    }));
}
const spDate = (d, o = { weekday: "long", month: "short", day: "numeric" }) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", o);
const spUpLabel = (d) => `${spDate(d, { month: "short", day: "numeric" })} updates`;
/* The page's name for a day: a holiday with no updates is just its date, as its page's heading is. */
const spUpName = (d) => (!(spUp.days || []).some((x) => x.date === d) && spDays().find((x) => x.date === d)?.holiday ? spDate(d, { month: "short", day: "numeric" }) : spUpLabel(d));
const spUpPath = (d) => `/slides/internal/updates/${encodeURIComponent(d)}`;
/* /slides/internal/updates/<date>: the week's goal, then that day's sections. No date: the newest. A section with a
   caption or pictures (sprint-updates.js) leads with them and folds its text under "Details"; one without reads as
   the plain list it always was. */
const spSprintLink = () => `<a class="sp-back" href="${esc(pathOf("remix"))}">Sprint 2</a>`;
function updatesView(date) {
  if (spUp.days === undefined) return `<section class="wide sp"><p class="empty">Loading…</p></section>`;
  const d = spUp.days.find((x) => x.date === date) || (date ? null : spUp.days[0]);
  /* A day with cards and no entry of its own (Dec 21's training count) is its cards. */
  if (!d && date && (spCards(date).length || spStory(date))) return `<section class="wide sp sp-up"><div class="sp-top"><h1>${esc(spUpLabel(date))}</h1><p class="sub"><time datetime="${esc(date)}">${esc(spDate(date))}</time> · ${spSprintLink()}</p></div>
    ${spBanner()}${spDayBody(null, date)}</section>`;
  if (!d) {
    /* A sprint holiday has no updates by design: its page says it's a holiday, as its tab does. */
    const hol = date && spDays().find((x) => x.date === date)?.holiday;
    if (hol) return `<section class="wide sp sp-up"><div class="sp-top"><h1>${esc(spDate(date, { month: "short", day: "numeric" }))}</h1><p class="sub"><time datetime="${esc(date)}">${esc(spDate(date))}</time> · ${spSprintLink()}</p></div>${spBanner()}${spHoliday(hol)}</section>`;
    return `<section class="wide sp"><div class="sp-top"><h1>Updates</h1><p class="sub">There are no updates for that day.</p></div></section>`;
  }
  return `<section class="wide sp sp-up"><div class="sp-top"><h1>${esc(spUpLabel(d.date))}</h1><p class="sub"><time datetime="${esc(d.date)}">${esc(spDate(d.date))}</time> · ${spSprintLink()}</p></div>
    ${spBanner()}${spDayBody(d)}</section>`;
}

/* The Sprint 1 homepage (/slides/internal/sprint-1): this week's goal, then a tab for each day of the sprint, then the
   sprint's summary and the carousels to send. The sprint's days come from the store (`sprint.days`); without
   them, the days that have updates. */
const spDays = () => {
  const cal = Array.isArray(spUp.sprint?.days) ? spUp.sprint.days : [];
  return cal.length ? cal : (spUp.days || []).map((d) => ({ date: d.date })).sort((a, b) => a.date.localeCompare(b.date));
};
const spToday = () => new Date().toLocaleDateString("en-CA");
/* The open tab: a day's date, "sprint" (the summary) or "send". Unpicked, the newest day with updates; with none
   read yet, "day" (its panel says it's loading). */
function spTab() {
  if (rx.sub) return rx.sub;
  if (spUp.days === undefined) return "day";
  return spUp.days[0]?.date || "send";
}
const spHoliday = (name) => `<div class="sp-hol"><p class="sp-ht">${esc(name)}</p><p class="sp-hs">Holiday</p></div>`;
function spTabs(on) {
  const today = spToday(), has = new Set([...(spUp.days || []).map((d) => d.date), ...Object.keys(spUp.cards || {}).filter((k) => spCards(k).length), ...Object.keys(spUp.story || {})]);
  const tab = (k, inner, cls = "", label = "") => `<button type="button" role="tab" id="sp-t-${esc(k)}" class="sp-tab${cls}${on === k ? " on" : ""}" data-sp="sub" data-sub="${esc(k)}" aria-selected="${on === k}" aria-controls="sp-panel" tabindex="${on === k ? 0 : -1}"${label ? ` aria-label="${esc(label)}"` : ""}>${inner}</button>`;
  const days = spDays().map((d) => {
    const note = d.holiday || (has.has(d.date) ? "Updates" : d.date > today ? "" : "No update");
    const cls = ` sp-wd${d.holiday ? " hol" : has.has(d.date) ? " has" : ""}`;
    return tab(d.date, `<span class="sp-wn">${esc(spDate(d.date, { weekday: "short" }))}${d.date === today ? " · Today" : ""}</span><b>${esc(spDate(d.date, { month: "short", day: "numeric" }))}</b><small>${note ? esc(note) : "&nbsp;"}</small>`, cls, `${spDate(d.date)}${d.date === today ? ", today" : ""}${note ? `: ${note}` : ""}`);
  }).join("");
  return `<div class="sp-nav" role="tablist" aria-label="Sprint 2">${days ? `<div class="sp-week">${days}</div>` : ""}<div class="sp-views">${tab("sprint", "Summary")}${tab("send", "Carousels to send")}</div></div>`;
}
/* A day's panel: its updates as on its own page, a holiday, or one quiet line. */
function spDayPanel(date) {
  if (spUp.days === undefined) return `<p class="empty">Loading…</p>`;
  const d = spUp.days.find((x) => x.date === date), cal = spDays().find((x) => x.date === date);
  const cards = spCards(date).length || !!spStory(date);
  const head = `<div class="sp-dh"><h2 class="sp-dn">${esc(spDate(date))}</h2>${d || cards ? `<a class="sp-open" href="${esc(spUpPath(date))}">Open as its own page <span aria-hidden="true">→</span></a>` : ""}</div>`;
  if (d || cards) return `${head}${spDayBody(d, date)}`;
  if (cal?.holiday) return `${head}${spHoliday(cal.holiday)}`;
  return `${head}<p class="sp-none">${date > spToday() ? "Nothing posted yet." : "No update was posted for this day."}</p>`;
}
/* Left and right arrows, Home and End move along the tabs, as a tab list does. */
document.addEventListener("keydown", (e) => {
  const t = e.target.closest?.('.sp-nav [role="tab"]');
  if (!t || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const all = $$('.sp-nav [role="tab"]'), i = all.indexOf(t);
  const j = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length;
  e.preventDefault();
  all[j].click();
});
/* After a tab is picked (by click, tap or key), the page redraws a beat later: once the new tab is drawn selected,
   it gets the focus back (a redraw would otherwise drop it to the page) and is scrolled into the strip's view, so a
   phone's narrow strip never hides the day just opened. */
function spTabSettle(k) {
  const settle = (n) => {
    const el = $(`#sp-t-${CSS.escape(k)}`);
    if (el?.getAttribute("aria-selected") !== "true") return n < 60 && requestAnimationFrame(() => settle(n + 1));
    el.focus({ preventScroll: true });
    const strip = el.closest(".sp-week");
    if (strip) {
      const a = el.offsetLeft - strip.offsetLeft, b = a + el.offsetWidth;
      if (a < strip.scrollLeft) strip.scrollLeft = a - 3;
      else if (b > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = b - strip.clientWidth + 3;
    }
  };
  settle(0);
}
/* A day's cards (the store's `cards`, finished work only), laid out like a plain document page: a bento grid of
   light grey blocks with a hairline edge, each with quiet grey tags (Live or Done, and the part of the week's goal
   it moves), a short headline sized like a document heading, the detail under it (a line, a few points, a small
   table, pictures), a small line on where a number comes from, and a last line tying it to the goal. Everything the
   day's entry says folds under them, as it did. A day without cards reads as its sections alone; a day with cards
   and no entry (Dec 21's training count) reads as its cards alone. */
const SP_PART = { reliable: "Reliable", quality: "Quality", open: "Open to creators", send: "Send to creators" };
const SP_CARD_STATE = { live: "Live", done: "Done", decided: "Decided" };
const spInitials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
const spCards = (date) => (Array.isArray(spUp.cards?.[date]) ? spUp.cards[date] : []);
const spTable = (t) => `<div class="dc-tw"><table class="dc-tb">${t.head?.some(Boolean) ? `<thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
function spCard(c, span) {
  const tags = [c.state ? `<span class="dc-tag" data-s="${esc(c.state)}">${esc(SP_CARD_STATE[c.state] || c.state)}</span>` : "", c.goal ? `<span class="dc-tag">${esc(SP_PART[c.goal.part] || c.goal.part)}</span>` : ""].join("");
  const pics = c.pics?.length
    ? `<div class="dc-pics" data-n="${c.pics.length}">${c.pics.map((p) => `<figure>${spPic(p, " dc-im")}${p.cap ? `<figcaption>${esc(p.cap)}</figcaption>` : ""}</figure>`).join("")}</div>`
    : "";
  const people = c.people?.length
    ? `<ul class="dc-people">${c.people.map((x) => `<li>${x.pic ? spPic({ ...x.pic, alt: x.pic.alt || x.name }, " dc-face") : `<span class="dc-ini" aria-hidden="true">${esc(spInitials(x.name))}</span>`}<b>${esc(x.name)}</b></li>`).join("")}</ul>`
    : "";
  const points = c.points?.length ? `<ul class="dc-pts">${c.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const more = c.more?.length ? `<details class="dc-x"><summary>More</summary><ul class="dc-pts">${c.more.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : "";
  const goal = c.goal ? `<p class="dc-g"><span>Goal</span> ${esc(c.goal.line)}</p>` : "";
  return `<article class="dc" style="--s6:${span[0]};--s2:${span[1]}">${tags ? `<p class="dc-tags">${tags}</p>` : ""}<h3 class="dc-t">${esc(c.title)}</h3>${c.line ? `<p class="dc-l">${esc(c.line)}</p>` : ""}${points}${c.table ? spTable(c.table) : ""}${pics}${people}${c.note ? `<p class="dc-n">${esc(c.note)}</p>` : ""}${more}${goal}</article>`;
}
/* The bento's sizes. Each card asks for a width by what it holds (or its size hint), in sixths of the row on a wide
   page and halves on a middling one (the grid's own width decides, not the window's). Cards keep their order and
   fill rows left to right; a row that can't take the next card is closed by widening its fullest card, so every
   row reaches the page's right edge. A narrow grid (a phone) is one column and ignores all of it. */
const SP_SIZE = { s: [2, 1], m: [3, 1], l: [4, 2], full: [6, 2] };
function spWant(c) {
  if (c.size) return SP_SIZE[c.size];
  const wideTable = (c.table?.head?.length || c.table?.rows?.[0]?.length || 0) >= 4;
  if (wideTable || (c.pics?.length || 0) >= 2 || (c.table && c.people?.length)) return SP_SIZE.l;
  if (c.table || c.pics?.length || c.people?.length) return SP_SIZE.m;
  return SP_SIZE.s;
}
function spPack(wants, cols) {
  const out = wants.slice(), weight = (i) => wants[i] * 100 - i;
  let row = [], used = 0;
  const close = () => {
    if (!row.length) return;
    const fullest = row.slice().sort((a, b) => weight(b) - weight(a))[0];
    out[fullest] += cols - used;
    row = []; used = 0;
  };
  wants.forEach((w, i) => {
    const n = Math.min(w, cols);
    if (used + n > cols) close();
    out[i] = n; row.push(i); used += n;
    if (used === cols) close();
  });
  close();
  return out;
}
function spBento(cards) {
  const want = cards.map(spWant);
  const s6 = spPack(want.map((w) => w[0]), 6), s2 = spPack(want.map((w) => w[1]), 2);
  return `<div class="dc-wrap"><div class="dc-grid">${cards.map((c, i) => spCard(c, [s6[i], s2[i]])).join("")}</div></div>`;
}
function spDayBody(d, date = d?.date) {
  if (spStory(date)) return sxDay(date);
  const cards = spCards(date);
  const day = d ? `<article class="sp-day">${d.groups.map(spGroup).join("")}</article>` : "";
  if (!cards.length) return day;
  return `${spBento(cards)}${day ? `<details class="dc-more"><summary>See the details</summary>${day}</details>` : ""}`;
}

function spGroup(g) {
  const list = `<ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const rich = g.lede || g.blocks?.length;
  const head = g.title ? `<h2 class="sp-dt" data-toc>${esc(g.title)}</h2>` : "";
  if (!rich) return `<div class="sp-dg">${head}${list}</div>`;
  return `<div class="sp-dg sp-rich" data-group>${head}${g.lede ? `<p class="sp-dc">${esc(g.lede)}</p>` : ""}${(g.blocks || []).map(spBlock).join("")}
    <details class="sp-src sp-fold"><summary>Details</summary>${list}</details></div>`;
}

/* The section's pictures and charts. Every picture is one of the sprint's own, served behind the password. */
const SP_STATE = { live: "Live", merged: "Merged, not live", building: "Being built", "not-started": "Not started" };
/* Whether a swatch is dark enough to carry light text (relative luminance under 0.18). */
function spDark(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18;
}
const spPic = (p, cls = "") => `<img class="sp-im${cls}" loading="lazy" decoding="async" src="${esc(src(p.src))}" alt="${esc(p.alt || p.cap || "")}" data-z>`;
/* A row may name its state in its own words (its label, e.g. "In progress", "Next"); the pill keeps the state's colour. */
const spState = (s, label) => (s ? `<span class="sp-st" data-s="${esc(s)}">${esc(label || SP_STATE[s] || s)}</span>` : "");
function spBlock(b) {
  if (b.kind === "goal") return `<ul class="sp-gl">${b.rows.map((r) => `<li>${spState(r.state, r.label)}<b>${esc(r.name)}</b>${r.note ? `<span>${esc(r.note)}</span>` : ""}</li>`).join("")}</ul>`;
  if (b.kind === "pair") {
    const side = (x, cls) => {
      const bar = x.of ? `<div class="sp-b ${cls}" role="img" aria-label="${esc(`${x.label || ""} ${x.n} of ${x.of}`)}"><i style="--v:${Math.max(0.012, x.n / x.of).toFixed(4)}"></i><span>${esc(`${x.n} of ${x.of}`)}</span></div>` : "";
      return `<div class="sp-ps">${x.label ? `<p class="sp-pl">${esc(x.label)}</p>` : ""}<div class="sp-pt">${x.pics.map((p) => spPic(p)).join("")}</div>${bar}${x.cap ? `<p class="sp-pc">${esc(x.cap)}</p>` : ""}</div>`;
    };
    return `<div class="sp-pr">${b.who ? `<h3 class="sp-pw">${esc(b.who)}</h3>` : ""}<div class="sp-pg">${side(b.left, "now")}${side(b.right, "was")}</div>${b.note ? `<p class="sp-pc">${esc(b.note)}</p>` : ""}</div>`;
  }
  if (b.kind === "strips") {
    const cell = (c) => c.src ? `<li>${spPic(c)}</li>` : c.color ? `<li class="sp-sw${spDark(c.color) ? " dk" : ""}" style="--c:${esc(c.color)}" title="${esc(c.color)}"><span>${esc(c.color)}</span></li>` : `<li class="sp-ph"><span>Photo</span></li>`;
    return `<div class="sp-strips">${b.rows.map((r) => `<div class="sp-sr">${r.label ? `<p class="sp-pl">${esc(r.label)}</p>` : ""}<ol class="sp-cells">${r.cells.map(cell).join("")}</ol></div>`).join("")}${b.note ? `<p class="sp-pc">${esc(b.note)}</p>` : ""}</div>`;
  }
  if (b.kind === "range") {
    const row = (r) => {
      const marks = r.marks.slice().sort((x, y) => x.v - y.v);
      const tip = `${r.label}: range ${r.lo}–${r.hi}%; ${marks.map((m) => `${m.label} ${m.v}%`).join(", ")}`;
      const dots = marks.map((m, i) => `<span class="sp-rm ${m.tone}${i % 2 ? " lo" : ""}" style="--x:${m.v}%"><i></i><em>${esc(`${m.label} ${m.v}%`)}</em></span>`).join("");
      return `<div class="sp-rr"><p class="sp-pl">${esc(r.label)}</p><div class="sp-rt" role="img" aria-label="${esc(tip)}"><span class="sp-rb" style="--a:${r.lo}%;--b:${r.hi}%"><em>${esc(`${r.lo}–${r.hi}%`)}</em></span>${dots}</div></div>`;
    };
    return `<div class="sp-range">${b.rows.map(row).join("")}<p class="sp-rx" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></p>${b.note ? `<p class="sp-pc">${esc(b.note)}</p>` : ""}</div>`;
  }
  if (b.kind === "shots") return `<div class="sp-shots">${b.pics.map((p) => `<figure>${spPic(p)}<figcaption>${p.cap ? `<span>${esc(p.cap)}</span>` : ""}${p.state ? `<small>${esc(p.state)}</small>` : ""}</figcaption></figure>`).join("")}</div>`;
  if (b.kind === "table") return `<div class="sp-tw"><table class="sp-t">${b.head?.some(Boolean) ? `<thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  return "";
}

const spSource = (body) => `<details class="sp-src"><summary>Source</summary><p>${body}</p></details>`;

function spCarousels(rows) {
  if (!rows.length) return "";
  const max = Math.max(...rows.map((c) => Math.max(c.before.carousels || 0, c.now.carousels || 0)));
  const bars = rows.map((c) => spPair(spWho(c.handle), c.before.carousels, c.now.carousels, max, spN(c.before.carousels), spN(c.now.carousels),
    `${spFirst(c.handle)}: ${spN(c.before.carousels)} carousels before, ${spN(c.now.carousels)} now`)).join("");
  const cell = (a, b) => `<td><span class="was">${a}</span> → ${b}</td>`;
  const depth = (s) => esc(s || "–");
  const table = `<div class="sp-tw"><table class="sp-t"><thead><tr><th></th><th>Carousels</th><th>Slides</th><th>Words on slides</th><th>Depth</th></tr></thead><tbody>${rows.map((c) => `<tr><th scope="row">${esc(spFirst(c.handle))}</th>${cell(spN(c.before.carousels), spN(c.now.carousels))}${cell(spN(c.before.slides), spN(c.now.slides))}${cell(spN(c.before.words), spN(c.now.words))}${cell(depth(c.before.level), depth(c.now.level))}</tr>`).join("")}</tbody></table></div>`;
  const when = rows.map((c) => `${esc(spFirst(c.handle))} ${c.fresh ? "new" : esc(spDay(c.before.at))} → ${esc(spDay(c.now.at))}`).join(", ");
  /* The chart alone; the table and where the numbers come from fold under it (Heewon, Dec 21: simpler). */
  return `<section class="sp-sec"><h2 data-toc>Carousels each voice learned from</h2>
    ${spKey}<div class="sp-chart">${bars}</div>
    <details class="sp-src"><summary>Numbers</summary>${table}<p>Each creator's voice profile counts its own sample (voice.json, <code>sample</code>). Before: the copy of the profile kept just before the rebuild (none for a creator first profiled in this sprint); now: the live profile. Profiles made ${when}. Depth is the profile's own judgement of how much it had to learn from.</p></details>
  </section>`;
}

function spElsewhere(rows) {
  const list = rows.filter((c) => c.elsewhere);
  if (!list.length) return "";
  const max = Math.max(...list.map((c) => c.elsewhere.posts || 0));
  const row = (c) => {
    const by = Object.entries(c.elsewhere.by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(spPlatform(k))} ${spN(v)}`).join(" · ");
    return `<div class="sp-row" title="${esc(`${spFirst(c.handle)}: ${spN(c.elsewhere.posts)} posts from other platforms`)}"><span class="sp-who">${spWho(c.handle)}</span><div class="sp-bars"><div class="sp-b now"><i style="--v:${Math.max(0.006, c.elsewhere.posts / (max || 1)).toFixed(4)}"></i><span>${spN(c.elsewhere.posts)} posts</span></div><p class="sp-by">${by}</p></div></div>`;
  };
  const brain = list.filter((c) => c.elsewhere.by["stanley-brain"] > 0).map((c) => esc(spFirst(c.handle)));
  const none = list.every((c) => !c.beforeElsewhere?.posts);
  return `<section class="sp-sec"><h2 data-toc>What else the voice reads now</h2>
    <p class="sp-lede">${none ? "Before this sprint each voice learned from Instagram alone. " : ""}Now it also reads the creator's posts on their other platforms${brain.length ? `, and ${brain.length === 1 ? `for ${brain[0]}` : `for ${brain.join(" and ")}`} their Stanley Brain` : ""}.</p>
    <div class="sp-chart">${list.map(row).join("")}</div>
    ${spSource("The live voice profile's <code>elsewhere</code>: posts read from each platform. The profiles before the rebuild have none.")}
  </section>`;
}

function spLayout() {
  const hs = Object.keys(SP_LAYOUT);
  const bars = hs.map((h) => {
    const [b, a, n] = SP_LAYOUT[h];
    return spPair(spWho(h), b, a, n, `${b} of ${n}`, `${a} of ${n}`, `${spFirst(h)}: ${b} of ${n} slides cleared the layout check before the fix, ${a} after`);
  }).join("");
  return `<section class="sp-sec"><h2 data-toc>Remix layout</h2>
    <p class="sp-lede">Slides of the remixes on this page that clear the layout check, before and after remix words were set at their reel's own scale and kept off what the photo is about.</p>
    ${spKey}<div class="sp-chart">${bars}</div>
    ${spSource("daydream-svelte #472 (Dec 21), its Proof table: every shown remix re-laid out with no model calls, the engine before the fix against the fix, layout check v16. Each bar is out of that creator's slides.")}
  </section>`;
}

/* An early carousel of the creator's beside one in their send set: the first carousel made for them, as it was
   drawn that day where its slides were saved, and the send set's first remix (picked, else suggested). */
function spThenNow() {
  const jobs = (state.gens?.jobs || []).filter((j) => j.handle === sp.who && (!j.status || j.status === "done") && j.carousel);
  if (!jobs.length) return "";
  const then = jobs.slice().sort((a, b) => madeAt(a) - madeAt(b))[0];
  const set = rx.rules ? rxSet(sp.who) : null;
  const now = set?.remix.slots.find(Boolean)?.j || jobs.filter((j) => j.remix && rxOk(j)).sort((a, b) => madeAt(b) - madeAt(a))[0];
  const side = (j, label, note) => {
    if (!j) return `<div class="cl-side"><p class="cl-lab">${esc(label)}</p><p class="qr-none">Nothing to show yet.</p></div>`;
    const when = dayOf(new Date(madeAt(j)));
    const shots = Array.isArray(j.slides) && j.slides.length && j.slides.every((s) => /^[\w.-]+\.jpe?g$/.test(String(s)));
    const strip = shots
      ? `<div class="cl-strip">${j.slides.slice(0, 12).map((s, i) => `<figure class="sl"><img src="${esc(src(`${j.handle}/gens/${j.id}/${s}`))}" alt="${esc(label)}, slide ${i + 1}" data-z></figure>`).join("")}</div>`
      : `<div class="cl-strip qr-rail" data-h="${esc(j.handle)}" data-id="${esc(j.id)}"><p class="qr-wait">Drawing the slides…</p></div>`;
    return `<div class="cl-side"><p class="cl-lab">${esc(label)}<span>${esc([when, note].filter(Boolean).join(" · "))}</span></p>${strip}</div>`;
  };
  const hs = Object.keys(SP_LAYOUT).filter((h) => (state.gens?.jobs || []).some((j) => j.handle === h));
  const pills = hs.map((h) => `<button type="button" class="rx-p${sp.who === h ? " on" : ""}" data-sp="who" data-who="${esc(h)}" aria-pressed="${sp.who === h}">${avatarImg(h)}${esc(spFirst(h))}</button>`).join("");
  const nowNote = now ? (set?.remix.slots.find(Boolean)?.how === "picked" ? "picked to send" : "in the send set") : "";
  return `<section class="sp-sec sp-tn"><h2 data-toc>A carousel, then and now</h2>
    <p class="sp-lede">The first carousel made for ${esc(spFirst(sp.who))}, beside the first one we'd send.</p>
    <div class="rx-f sp-pills" role="group" aria-label="Creator">${pills}</div>
    <div class="cl-ba">${side(then, "Then", "the first carousel made")}${side(now, "Now", nowNote)}</div>
  </section>`;
}

function spAlso() {
  return `<section class="sp-sec"><h2 data-toc>Also</h2><ul class="sp-also">
    <li><b>The full-screen carousel turns without freezing.</b> A slide turn's slowest frame went from ${SP_TURN[0]} to ${SP_TURN[1]}. <span class="sp-cite">Gallery #103</span></li>
  </ul></section>`;
}

/* Do we have five for each? Over the send set's cards: for each creator, how many of the five slots hold a carousel
   that passes today's checks, and why the rest are open (still being checked, an old pass being made again, or
   never checked). */
function spReady() {
  const t = spToSend();
  if (!t || !t.creators) return "";
  const hs = rxCreators();
  const per = hs.map((h) => {
    const set = rxSet(h), r = rxPassing(set.remix.slots), o = rxPassing(set.original.slots);
    return { h, r, o };
  });
  const cells = per.map((x) => `<li><span class="sp-rn">${avatarImg(x.h)}${esc(spFirst(x.h))}</span><b>${x.r + x.o} of 5</b></li>`).join("");
  const answer = t.n === t.cap ? "Yes." : t.waiting ? "Not yet, still checking." : "Not yet.";
  return `<div class="sp-ready"><p class="sp-q"><b>Five for each creator? ${answer}</b></p><ul>${cells}</ul></div>`;
}

/* The sprint's part of the page, above the send set. */
function sprintTop() {
  if (sp.doc === undefined) return `<p class="empty">Loading…</p>`;
  const rows = spRows();
  const missing = sp.doc === null ? `<p class="rx-down" role="status">Couldn't read the creators' profiles just now, so the training numbers are left out. Reload in a moment.</p>` : "";
  /* The rest of the sprint, folded shut: other platforms, the layout check, a carousel then and now, the speed fix. */
  const more = `${spElsewhere(rows)}${spLayout()}${spThenNow()}${spAlso()}`.replace(/ data-toc/g, "");
  /* The goal and the days sit above the tabs now, so the summary starts with its numbers. */
  return `${spHeads(rows)}${missing}${spGoals()}${spCarousels(rows)}<details class="sp-src sp-more"><summary>More from the sprint</summary>${more}</details>`;
}
function sprintAfter() {
  /* The profiles' numbers are only on the summary tab: the carousels tab isn't drawn again for them. */
  if (sp.doc === undefined) spLoad().then(() => state.tab === "remix" && rx.sub === "sprint" && draw(false, true));
  if (spUp.days === undefined) spUpdatesLoad().then(() => state.tab === "remix" && rx.sub !== "send" && draw(false, true));
  qrFill();
}
/* The send set's records (rx.rules, rx.picks, each run's checks) come in after the first draw: the parts that read
   them are drawn again in place, so the send set's own cards are left as they are. */
function sprintRefresh() {
  const tn = $("#view .sp-tn"), rd = $("#view .sp-ready");
  const send = $('#view [data-sp="send"]'), goal = $('#view [data-sp="ssg"] .sp-gs');
  if (send) { const l = spSendLine(); send.innerHTML = `<p class="sp-big">${l.big}</p><p class="sp-hs">${esc(l.sub)}</p>`; }
  if (goal) goal.innerHTML = spGoalStatus();
  if (tn) { const t = document.createElement("template"); t.innerHTML = thumbify(spThenNow()); const fresh = t.content.firstElementChild; if (fresh && fresh.outerHTML !== tn.outerHTML) { tn.replaceWith(fresh); qrFill(); } }
  if (rd) { const html = spReady(); if (html && rd.outerHTML !== html) rd.outerHTML = html; }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest('[data-sp="who"]');
  if (!b) return;
  sp.who = b.dataset.who;
  sprintRefresh();
});

/* The interactive pages, interactive and visual but not colourful: one plain claim as each headline, big pictures that explain with an outline on the part that matters,
   short captions, and controls to step through. Words, numbers and pictures all come from the store (`training`,
   `story`, read by sprint-updates.js); nothing here names a creator. Every control is a button or a range, so it
   works by touch and keyboard, and motion stops under reduced motion (audit-sprint.css). */
const sx = { metric: "carousels", stage: null, who: -1, frame: {}, cmp: {}, slide: {}, open: {} };
const sxN = (x) => (Number.isFinite(x) ? x.toLocaleString("en-US") : "–");
const spStory = (date) => (date && spUp.story?.[date] && typeof spUp.story[date] === "object" ? spUp.story[date] : null);

/* The sprint's training: a bar a creator for the chosen measure at the chosen stage, the first stage's count left
   behind as a grey ghost so the growth reads at a glance, and the total above them. A row opens to its own note. */
const SX_METRIC = { carousels: "Carousels", slides: "Slides" };
function sxStage(t) { return sx.stage === null || sx.stage >= t.stages.length ? t.stages.length - 1 : sx.stage; }
function sxTraining() {
  const t = spUp.training;
  if (!t?.rows?.length) return "";
  const seg = Object.entries(SX_METRIC).map(([k, l]) => `<button type="button" class="sx-sb" data-sx="metric" data-v="${k}" aria-pressed="${sx.metric === k}">${l}</button>`).join("");
  const st = sxStage(t);
  const stages = t.stages.map((l, i) => `<button type="button" class="sx-sb" data-sx="stage" data-v="${i}" aria-pressed="${st === i}">${esc(l)}</button>`).join("");
  const rows = t.rows.map((r, i) => `<li class="sx-r${sx.who === i ? " open" : ""}"><button type="button" class="sx-rb" data-sx="who" data-v="${i}" aria-expanded="${sx.who === i}" aria-controls="sx-rn-${i}"><span class="sx-rname">${esc(r.name)}</span><span class="sx-track" aria-hidden="true"><i class="sx-ghost"></i><i class="sx-fill"></i></span><span class="sx-val"></span></button><p class="sx-rn" id="sx-rn-${i}"${sx.who === i ? "" : " hidden"}></p></li>`).join("");
  const notes = t.notes?.length ? `<details class="sx-src"><summary>Where the numbers come from</summary>${t.notes.map((n) => `<p>${esc(n)}</p>`).join("")}</details>` : "";
  const tpl = document.createElement("template");
  tpl.innerHTML = `<section class="sx-train" aria-label="${esc(t.claim)}"><div class="sx-th"><h2 class="sx-claim">${esc(t.claim)}</h2>${t.line ? `<p class="sx-line">${esc(t.line)}</p>` : ""}</div>
    <div class="sx-ctl"><div class="sx-seg" role="group" aria-label="Count">${seg}</div><div class="sx-seg" role="group" aria-label="When">${stages}</div></div>
    <p class="sx-total" aria-live="polite"></p><p class="sx-key" aria-hidden="true"><span class="sx-k0"></span><span class="sx-k1"></span></p><ul class="sx-bars">${rows}</ul>${notes}</section>`;
  sxTrainPaint(tpl.content.firstElementChild);
  return tpl.innerHTML;
}
/* Fills the chart's numbers in place, so a click moves the bars rather than redrawing the page. */
function sxTrainPaint(root = $("#view .sx-train")) {
  const t = spUp.training;
  if (!t || !root) return;
  const m = sx.metric, st = sxStage(t);
  const max = Math.max(1, ...t.rows.flatMap((r) => r[m]));
  const total = (i) => t.rows.reduce((a, r) => a + r[m][i], 0);
  const label = SX_METRIC[m].toLowerCase();
  root.querySelector(".sx-total").innerHTML = `<b>${sxN(total(st))}</b> <span>${esc(label)} · ${esc(t.stages[st])}${st ? ` · from ${sxN(total(0))}` : ""}</span>`;
  root.querySelector(".sx-k0").textContent = t.stages[0];
  root.querySelector(".sx-k1").textContent = t.stages[st];
  root.querySelector(".sx-key").hidden = !st;
  root.querySelectorAll(".sx-r").forEach((li, i) => {
    const r = t.rows[i], v = r[m][st], v0 = r[m][0];
    li.querySelector(".sx-ghost").style.setProperty("--v", (v0 / max).toFixed(4));
    li.querySelector(".sx-fill").style.setProperty("--v", (v / max).toFixed(4));
    li.querySelector(".sx-val").innerHTML = `<b>${sxN(v)}</b>${st && v !== v0 ? `<small>from ${sxN(v0)}</small>` : ""}`;
    li.querySelector(".sx-rb").setAttribute("aria-label", `${r.name}: ${sxN(v)} ${label}, ${t.stages[st]}${st ? `, from ${sxN(v0)}` : ""}`);
    const both = t.stages.map((s, k) => `${s}: ${sxN(r.carousels[k])} carousels, ${sxN(r.slides[k])} slides`).join(" · ");
    li.querySelector(".sx-rn").textContent = [r.note, both].filter(Boolean).join(" ");
  });
  root.querySelectorAll('[data-sx="metric"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === m));
  root.querySelectorAll('[data-sx="stage"]').forEach((b) => b.setAttribute("aria-pressed", +b.dataset.v === st));
}

/* A day's page: its claim, then each finished piece as a card with its pictures, then the longer text, folded. */
function sxDay(date, d = spStory(date)) {
  const items = d.items.map((c, i) => sxItem(c, `${date}-${i}`)).join("");
  const details = d.details?.length ? `<details class="dc-more sx-det"><summary>See the details</summary><article class="sp-day">${d.details.map((g) => `<div class="sp-dg"><h3 class="sp-dt">${esc(g.title)}</h3><ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</article></details>` : "";
  return `<div class="sx-day"><header class="sx-dh"><p class="sx-dclaim">${esc(d.claim)}</p>${d.line ? `<p class="sx-dline">${esc(d.line)}</p>` : ""}</header><div class="sx-grid">${items}</div>${details}</div>`;
}
function sxItem(c, k) {
  const tags = [c.state ? `<span class="dc-tag" data-s="${esc(c.state)}">${esc(SP_CARD_STATE[c.state] || c.state)}</span>` : "", c.goal ? `<span class="dc-tag">${esc(SP_PART[c.goal.part] || c.goal.part)}</span>` : ""].join("");
  const vis = c.slider ? sxSlider(c.slider, k) : c.frames?.length ? sxFrames(c.frames, k) : c.compare ? sxCompare(c.compare, k) : "";
  const pts = c.points?.length ? `<ol class="sx-pts">${c.points.map((p, i) => {
    const open = !!sx.open[`${k}-${i}`];
    return `<li class="${open ? "open" : ""}"><button type="button" class="sx-pt" data-sx="pt" data-k="${esc(k)}" data-i="${i}"${Number.isInteger(p.frame) ? ` data-f="${p.frame}"` : ""}${Number.isInteger(p.row) ? ` data-row="${p.row}"` : ""} ${p.more ? ` aria-expanded="${open}" aria-controls="sx-m-${esc(k)}-${i}"` : ""}><span class="sx-n" aria-hidden="true">${i + 1}</span><span class="sx-pt-t">${esc(p.t)}</span>${p.more ? `<span class="sx-chev" aria-hidden="true"></span>` : ""}</button>${p.more ? `<div class="sx-more" id="sx-m-${esc(k)}-${i}"${open ? "" : " hidden"}><p>${esc(p.more)}</p></div>` : ""}</li>`;
  }).join("")}</ol>` : "";
  const goal = c.goal ? `<p class="dc-g"><span>Goal</span> ${esc(c.goal.line)}</p>` : "";
  return `<article class="sx-it${c.size === "l" ? " sx-wide" : ""}${vis ? "" : " sx-novis"}">${vis ? `<div class="sx-vis">${vis}</div>` : ""}<div class="sx-txt">${tags ? `<p class="dc-tags">${tags}</p>` : ""}<h3 class="sx-t">${esc(c.title)}</h3>${c.line ? `<p class="sx-l">${esc(c.line)}</p>` : ""}${pts}${c.table ? spTable(c.table) : ""}${c.note ? `<p class="dc-n">${esc(c.note)}</p>` : ""}${goal}</div></article>`;
}
/* A big picture is shown whole: it opts out of the 240px thumbnails (thumbify), and still opens in the lightbox. */
const sxImg = (p, alt) => `<img class="sp-im" loading="lazy" decoding="async" src="${esc(src(p.src))}" alt="${esc(alt ?? p.alt ?? p.cap ?? "")}" data-z data-nothumb="1">`;
/* A picture with its outline and numbered pins, in percent of the picture. */
function sxPic(f, alt) {
  const box = f.box ? `<span class="sx-box" style="--x:${f.box.x}%;--y:${f.box.y}%;--w:${f.box.w}%;--h:${f.box.h}%" aria-hidden="true"></span>` : "";
  const pins = (f.pins || []).map((p) => `<span class="sx-pin" data-n="${p.n}" style="--x:${p.x}%;--y:${p.y}%" aria-hidden="true">${p.n}</span>`).join("");
  return `<div class="sx-pic">${sxImg(f, alt)}${box}${pins}</div>`;
}
/* Frames: the states of one thing, stepped through with the buttons under them (or the arrow keys); one frame is
   just a picture with its caption. */
function sxFrames(fs, k) {
  const at = Math.min(sx.frame[k] || 0, fs.length - 1);
  const stack = fs.map((f, i) => `<figure class="sx-fr${i === at ? " on" : ""}" data-f="${i}"${i === at ? "" : ' aria-hidden="true"'}>${sxPic(f)}</figure>`).join("");
  if (fs.length === 1) return `<div class="sx-step one">${stack}${fs[0].cap ? `<p class="sx-cap">${esc(fs[0].cap)}</p>` : ""}</div>`;
  const dots = fs.map((f, i) => `<button type="button" class="sx-dot" data-sx="go" data-k="${esc(k)}" data-v="${i}" aria-label="${esc(`${i + 1}: ${f.cap || ""}`)}" aria-pressed="${i === at}"></button>`).join("");
  return `<div class="sx-step" data-k="${esc(k)}" data-n="${fs.length}">${stack}<div class="sx-nav"><button type="button" class="sx-arr" data-sx="go" data-k="${esc(k)}" data-v="-1" aria-label="Previous" aria-disabled="${!at}"><span aria-hidden="true">‹</span></button><p class="sx-cap" aria-live="polite"><b>${at + 1} of ${fs.length}</b> ${esc(fs[at].cap || "")}</p><button type="button" class="sx-arr" data-sx="go" data-k="${esc(k)}" data-v="+1" aria-label="Next" aria-disabled="${at >= fs.length - 1}"><span aria-hidden="true">›</span></button><span class="sx-dots">${dots}</span></div></div>`;
}
function sxGo(k, to) {
  const step = $(`#view .sx-step[data-k="${CSS.escape(k)}"]`);
  if (!step) return;
  const n = +step.dataset.n, at = sx.frame[k] || 0;
  const next = to === "-1" ? at - 1 : to === "+1" ? at + 1 : +to;
  if (!(next >= 0 && next < n) || next === at) return;
  sx.frame[k] = next;
  const fs = [...step.querySelectorAll(".sx-fr")];
  fs.forEach((f, i) => { f.classList.toggle("on", i === next); if (i === next) f.removeAttribute("aria-hidden"); else f.setAttribute("aria-hidden", "true"); });
  const cap = step.querySelector(".sx-cap");
  const label = step.querySelectorAll(".sx-dot")[next]?.getAttribute("aria-label")?.replace(/^\d+: /, "") || "";
  cap.innerHTML = `<b>${next + 1} of ${n}</b> ${esc(label)}`;
  step.querySelectorAll(".sx-dot").forEach((d, i) => d.setAttribute("aria-pressed", i === next));
  const [prev, fwd] = step.querySelectorAll(".sx-arr");
  prev.setAttribute("aria-disabled", next === 0); fwd.setAttribute("aria-disabled", next === n - 1);
}
/* A before and after of the same thing, one over the other: the range (drag, tap or arrow keys) moves the edge. */
function sxSlider(s, k) {
  const p = sx.slide[k] ?? 50;
  return `<div class="sx-sl" style="--p:${p}%"><div class="sx-pic sx-slp">${sxImg(s.before)}<div class="sx-after">${sxImg(s.after)}</div><span class="sx-edge" aria-hidden="true"></span><span class="sx-lab sx-lb">${esc(s.before.label || "Before")}</span><span class="sx-lab sx-la">${esc(s.after.label || "After")}</span><input class="sx-range" type="range" min="0" max="100" value="${p}" data-sx="slide" data-k="${esc(k)}" aria-label="${esc(`${s.before.label || "Before"} and ${s.after.label || "after"}: drag to compare`)}"></div></div>`;
}
/* Rows to compare, one at a time, picked by name. */
function sxCompare(c, k) {
  const at = Math.min(sx.cmp[k] || 0, c.rows.length - 1);
  const pills = c.rows.length > 1 ? `<div class="sx-seg sx-who" role="group" aria-label="Creator">${c.rows.map((r, i) => `<button type="button" class="sx-sb" data-sx="cmp" data-k="${esc(k)}" data-v="${i}" aria-pressed="${i === at}">${esc(r.who)}</button>`).join("")}</div>` : "";
  const rows = c.rows.map((r, i) => `<div class="sx-cr" data-r="${i}"${i === at ? "" : " hidden"}>${spBlock({ kind: "pair", left: r.left, right: r.right })}</div>`).join("");
  return `<div class="sx-cmp" data-k="${esc(k)}">${pills}${rows}</div>`;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sx]");
  if (!b || b.tagName === "INPUT") return;
  const k = b.dataset.k, v = b.dataset.v;
  if (b.dataset.sx === "metric") { sx.metric = v; sxTrainPaint(); }
  else if (b.dataset.sx === "stage") { sx.stage = +v; sxTrainPaint(); }
  else if (b.dataset.sx === "who") {
    sx.who = sx.who === +v ? -1 : +v;
    $$("#view .sx-r").forEach((li, i) => { li.classList.toggle("open", i === sx.who); li.querySelector(".sx-rb").setAttribute("aria-expanded", i === sx.who); li.querySelector(".sx-rn").hidden = i !== sx.who; });
  } else if (b.dataset.sx === "go") sxGo(k, v);
  else if (b.dataset.sx === "cmp") {
    sx.cmp[k] = +v;
    const root = b.closest(".sx-cmp");
    root.querySelectorAll(".sx-cr").forEach((r) => { r.hidden = +r.dataset.r !== +v; });
    root.querySelectorAll('[data-sx="cmp"]').forEach((x) => x.setAttribute("aria-pressed", x === b));
  } else if (b.dataset.sx === "pt") {
    const key = `${k}-${b.dataset.i}`, li = b.parentElement, more = li.querySelector(".sx-more");
    if (b.dataset.f !== undefined) sxGo(k, b.dataset.f);
    if (b.dataset.row !== undefined) b.closest(".sx-it")?.querySelector(`[data-sx="cmp"][data-v="${b.dataset.row}"]`)?.click();
    const card = b.closest(".sx-it");
    card?.querySelectorAll(".sx-pts > li").forEach((x) => x.classList.toggle("on", x === li));
    card?.querySelectorAll(".sx-pin").forEach((p) => p.classList.toggle("on", +p.dataset.n === +b.dataset.i + 1));
    if (!more) return;
    sx.open[key] = !sx.open[key];
    more.hidden = !sx.open[key];
    li.classList.toggle("open", sx.open[key]);
    b.setAttribute("aria-expanded", sx.open[key]);
  }
});
document.addEventListener("input", (e) => {
  const r = e.target.closest?.('[data-sx="slide"]');
  if (!r) return;
  sx.slide[r.dataset.k] = +r.value;
  r.closest(".sx-sl").style.setProperty("--p", `${r.value}%`);
});
/* Left and right arrows step a picture's frames while focus is in it (a range keeps its own arrows). */
document.addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const step = e.target.closest?.(".sx-step[data-k]");
  if (!step || e.target.tagName === "INPUT") return;
  e.preventDefault();
  sxGo(step.dataset.k, e.key === "ArrowLeft" ? "-1" : "+1");
  // On a dot, focus moves with the picture so the next arrow starts from it.
  if (e.target.classList.contains("sx-dot")) step.querySelectorAll(".sx-dot")[sx.frame[step.dataset.k] || 0]?.focus();
});

/* /slides/internal/sprint-1: last week's page (Dec 14 to 20). A line on top sends anyone on an old link to this week;
   then last week's goal, who has been sent carousels, and each day told the same way as this week's. Its words are
   in the private store (`sprint1`); until its days are in, the page says so. */
const s1 = { day: null };
/* Every sprint on one page: a switch at the top of each, this week first. */
const SP_SPRINTS = [["remix", "Sprint 2", "This week"], ["sprint1", "Sprint 1", "Last week"]];
const spSwitch = (on) => `<nav class="sx-seg s1-switch" aria-label="Sprints">${SP_SPRINTS.map(([t, l, s]) => `<a class="sx-sb" href="${esc(pathOf(t))}"${t === on ? ` aria-current="page"` : ""}>${esc(l)} <span class="s1-wd">${esc(s)}</span></a>`).join("")}</nav>`;
function sprintOneView() {
  const s = spUp.sprint1;
  const head = `${spSwitch("sprint1")}<p class="s1-now">This is last week's sprint. <a href="${esc(pathOf("remix"))}">This week is Sprint 2 →</a></p><div class="rx-top sp-top"><h1>Sprint 1</h1><p class="sub">${esc(s?.span || "Dec 14 to Dec 20")}</p></div>`;
  if (spUp.days === undefined) return `<section class="wide rx-page sp">${head}<p class="empty">Loading…</p></section>`;
  if (!s) return `<section class="wide rx-page sp">${head}<p class="empty">Last week's page isn't written yet.</p></section>`;
  const banner = `<section class="sp-banner" aria-label="Last week's goal"><p class="sp-bk">Last week's goal</p><p class="sp-bt">${esc(s.goal)}</p></section>`;
  const sent = `<section class="sx-train s1-sent" aria-label="Sent so far"><p class="s1-big">${esc(s.claim)}</p>${s.sent.length ? `<ul class="s1-who">${s.sent.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}${s.line ? `<p class="s1-line">${esc(s.line)}</p>` : ""}</section>`;
  const on = s.days.find((d) => d.date === s1.day) || s.days.at(-1);
  const tabs = s.days.length > 1 ? `<div class="sx-seg s1-days" role="tablist" aria-label="Sprint 1's days">${s.days.map((d) => `<button type="button" role="tab" class="sx-sb" id="s1-t-${esc(d.date)}" data-s1="${esc(d.date)}" aria-selected="${d === on}" aria-controls="s1-panel" tabindex="${d === on ? 0 : -1}"><span class="s1-wd">${esc(spDate(d.date, { weekday: "short" }))}</span> ${esc(spDate(d.date, { month: "short", day: "numeric" }))}</button>`).join("")}</div>` : "";
  const body = on ? `<div id="s1-panel" role="tabpanel"${tabs ? ` aria-labelledby="s1-t-${esc(on.date)}"` : ""}><p class="s1-date">${esc(spDate(on.date))}</p>${sxDay(on.date, on)}</div>` : `<p class="empty s1-empty">Last week's days are being written up. They'll show here when they're in.</p>`;
  const foot = `<p class="s1-tech">The technical detail of each engine release is on the <a href="${esc(pathOf("changelog"))}">Changelog</a>.</p>`;
  return `<section class="wide rx-page sp">${head}${banner}${sent}${tabs}${body}${foot}</section>`;
}
/* On a phone the day strip scrolls: keep the open day in sight. */
function s1After() {
  const b = document.querySelector('#view .s1-days [aria-selected="true"]'), strip = b?.parentElement;
  if (b && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
}
const s1Pick = (date, focus) => {
  s1.day = date;
  draw(false, true);
  if (focus) document.getElementById(`s1-t-${date}`)?.focus();
};
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-s1]");
  if (b) s1Pick(b.dataset.s1);
});
/* The day tabs move with the arrow keys, like any tab list. */
document.addEventListener("keydown", (e) => {
  const b = e.target.closest?.("[data-s1]");
  if (!b || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const all = [...b.parentElement.querySelectorAll("[data-s1]")], i = all.indexOf(b);
  const to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : i + (e.key === "ArrowLeft" ? -1 : 1);
  if (to < 0 || to >= all.length) return;
  e.preventDefault();
  s1Pick(all[to].dataset.s1, true);
});
