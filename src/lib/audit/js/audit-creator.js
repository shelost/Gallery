/* A creator's three pages.
   Analysis: the summary, set in the creator's own type, then the measurements and their carousels.
   Library: their fonts, colours and profile, then every photo Assembly can use, each downloadable.
   Sandbox: Assembly's carousels for them, newest first, a prompt to ask for more, and their real carousels below as the oldest. */
function creatorView(h, d) {
  cur = { h };
  const A = AN();
  if (state.view === "library") return libraryPage(h, A);
  if (state.view === "sandbox") return sandboxPage(h, A);
  return analysisPage(h, A, d);
}
function afterCreator() {
  if (state.view === "analysis") { afterDeep(); summaryIn(); }
  if ($("#lay-part")) segMove($("#lay-part"), true);
  if ($("#lib-f")) segMove($("#lib-f"), true);
  if ($(".heat-g") && !afterCreator.seen?.has(cur.h)) {
    (afterCreator.seen ??= new Set()).add(cur.h);
    heatIn();
  }
  if (state.view === "sandbox") sandboxAfter();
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
function hero(h, size = 72) {
  const me = P(h);
  return `<header class="hero">${state.avatars?.[h] ? `<img class="av" style="width:${size}px;height:${size}px" src="${esc(src(EXF("avatar.png", h)))}" alt="">` : avTxt(nameOf(h), size)}
    <div><h1>${esc(nameOf(h))}</h1><p class="hero-sub"><a href="https://www.instagram.com/${esc(h)}/" target="_blank" rel="noreferrer">@${esc(h)}</a>${me.bio ? ` · ${esc(me.bio)}` : ""}</p></div></header>`;
}

/* ---------- Analysis ---------- */
function analysisPage(h, A, d) {
  const S = johnStats(A);
  return `${hero(h)}${trained(h, A)}
    <div class="prog" id="prog">${progressView(h)}</div>
    <section class="blk"><h2 id="summary" data-toc>Summary</h2>${styleBento(h, A, S)}</section>
    ${postsSection(h, A, true)}
    <details class="more blk"><summary>Full analysis<small>How Assembly writes for them, every measurement, layouts and notes</small></summary>
      ${quiet(`${study(h)}<h3>Detailed analysis</h3>${styles(A, d)}${layoutView(h)}${notesView(h)}`)}</details>`;
}
/* The long reading sits folded under the summary, out of the outline. */
const quiet = (html) => html.replace(/ data-toc(?:-title="[^"]*")?/g, "");

/* Whether a colour is light enough that it needs a dark tile behind it. */
const light = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || "").trim()); if (!m) return false; const n = parseInt(m[1], 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 170; };
/* The summary as a bento, each tile set in the creator's own type and colours. */
function styleBento(h, A, S) {
  const me = P(h), R = A.roles || {}, { bb, hb, body, head } = familyOf(A);
  const [boxK, boxR] = Object.entries(R).filter(([, r]) => r.box).sort((a, b) => b[1].n - a[1].n)[0] || [];
  const wins = A.faceWins || [], total = wins.reduce((n, [, c]) => n + c, 0);
  const third = ["top", "middle", "bottom"][S.thirds.indexOf(Math.max(...S.thirds))];
  const [mainK] = roleList(A)[0] || [];
  const lede = me.lede || `${wins[0] ? `${wins[0][0]} on ${pct(wins[0][1], total)} of the lines that matched` : "Fonts not matched yet"}${wins[1] ? `, then ${wins[1][0]}` : ""}.${mainK ? ` Most of the text is ${roleName(mainK).toLowerCase()}, ${pct(S.centred, S.lines)} of it centred, most often in the ${third} third.` : ""}`;
  const spec = specSlide(A);
  state.spec = spec;
  const ledeRole = boxR || bb || hb;
  const f = state.studies?.[h]?.format, rg = (x) => (x ? (x[0] === x[1] ? `${x[0]}` : `${x[0]}–${x[1]}`) : "—");
  const bands = S.thirds.map((n) => n / Math.max(1, S.lines));
  return `<div class="sb">
    ${spec ? `<div class="sb-t sb-slide"><div class="slide" id="jspec" style="background-image:url('${esc(src(spec.bg))}');justify-content:${spec.blocks ? justifyOf(spec.blocks) : "flex-start"};gap:4cqw;padding:8% 6%"></div><p class="sb-cap">Drawn live with the measured type, over a slide with its words removed.</p></div>` : ""}
    <div class="sb-t sb-lede${ledeRole && !ledeRole.box && light(roleCss(ledeRole).color) ? " dark" : ""}" style="--fam:'${esc(body)}',${generic(body)}"><p><span style="${esc(ledeRole ? `${typeCss(ledeRole, 19, ".22em .45em")};line-height:2.05` : "")}">${esc(lede)}</span></p></div>
    <div class="sb-t sb-font"><div class="aa" style="font-family:'${esc(head)}',${generic(head)};font-weight:${hb ? roleCss(hb)["font-weight"] : 600};letter-spacing:${(hb || bb)?.track[1] ?? 0}em">Aa</div>
      <b style="font-family:'${esc(body)}',${generic(body)}">${esc(wins[0]?.[0] || body)}</b><small>${bb ? `Body ${bb.sizePx[1].toFixed(0)}px` : ""}${hb ? ` · Heading ${hb.sizePx[1].toFixed(0)}px` : ""}</small></div>
    <div class="sb-t sb-col">${palette(A).slice(0, 4).map(([c, label]) => `<div><i style="background:${esc(c)}"></i><b>${esc(c)}</b><small>${esc(label)}</small></div>`).join("")}</div>
    <div class="sb-t sb-num"><div><b>${bb?.lineHeight ? bb.lineHeight[1].toFixed(2) : "—"}</b><small>Line height</small></div><div><b>${bb ? bb.track[1].toFixed(3) : "—"}</b><small>Letter spacing, em</small></div><div><b>${S.wordsPerLine}</b><small>Words a line</small></div></div>
    <div class="sb-t sb-place"><div class="mini-slide">${bands.map((v, i) => `<i style="--v:${v.toFixed(2)}" title="${["Top", "Middle", "Bottom"][i]} third: ${pct(S.thirds[i], S.lines)}"></i>`).join("")}</div>
      <div><b>${pct(Math.max(...S.thirds), S.lines)}</b><small>of lines in the ${third} third, ${pct(S.centred, S.lines)} centred</small></div></div>
    ${f ? `<div class="sb-t sb-fmt"><p class="k">The shape of a post</p><dl>
      <dt>Slides</dt><dd>${rg(f.slides)}</dd><dt>Cover</dt><dd>${rg(f.cover?.hookWords)} word hook</dd>
      <dt>Points</dt><dd>${rg(f.points?.count)} a slide, ${rg(f.points?.words)} words, ${f.points?.boxed ? "boxed" : "on the photo"}</dd>
      <dt>Close</dt><dd>${rg(f.close?.lines)} line${f.close?.lines?.[1] === 1 ? "" : "s"}${f.close?.ask ? `, “${esc(f.close.ask)}”` : ""}</dd></dl></div>` : ""}
    ${me.habits ? `<div class="sb-t sb-habits"><p class="k">Habits</p><ul>${me.habits.map(([b, x]) => `<li><b>${esc(b)}</b>${esc(x)}</li>`).join("")}</ul></div>` : ""}
  </div>`;
}

/* Their carousels in the sandbox's layout: slides across, the hook and facts beside them. measured: with the overlay switch. */
function postsSection(h, A, measured) {
  const posts = sortedPosts(A), reels = isReels(A), what = reels ? "Reels" : "Carousels";
  const legend = Object.entries(ROLE).filter(([k]) => A.roles?.[k]).map(([, r]) => `<span><i style="background:${r.c}"></i>${r.name}</span>`).join("") + `<span><i style="background:#bbb"></i>Centre line</span><span><i class="face-k"></i>Face</span>`;
  return `<section class="wide"><div class="wide-h"><h3 id="posts" data-toc>${what} on Instagram <small class="count">${posts.length}</small></h3>
      ${measured ? `<div class="bar-row"><label class="switch"><input type="checkbox" ${state.overlay ? "checked" : ""} onchange="setOverlay(this.checked)">Show what was measured</label><div class="legend">${legend}</div></div>` : ""}</div>
    <div id="ex" class="mj ${state.overlay && measured ? "analysis" : ""}">${posts.map(([id, p]) => postRow(h, A, id, p, measured)).join("")}</div></section>`;
}
function postRow(h, A, id, p, measured) {
  const tall = /reel|clip|video/i.test(p.kind || "") ? "tall" : "";
  return `<article class="mj-row real" data-group>
    <div class="mj-s rail">${p.slides.map((f, i) => slide(EXF(f, h), i + 1, measured ? overlay(f) : "", tall)).join("")}</div>
    <aside class="mj-m"><p class="mj-p">${esc(hookOf(A, p))}</p>
      <div class="chips"><span class="chip">${esc(dateOf(p.date))}</span><span class="chip">${plural(p.slides.length, tall ? "frame" : "slide")}</span><span class="chip src">Posted</span></div>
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
  tmp.innerHTML = photoLibrary(cur.h);
  $("#lib-f").replaceWith($("#lib-f", tmp));
  $("#lib-g").replaceWith($("#lib-g", tmp));
  segMove($("#lib-f"));
  gsap.from("#lib-g figure", { opacity: 0, y: 10, duration: T(0.45), ease: "expo.out", stagger: T(0.008) });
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
  const ideas = (state.prompts?.[h] || []).filter((p) => !jobs.some((j) => j.prompt === p)).slice(0, 3);
  return `<section class="wide sbx">
    <form class="mj-bar" id="mj-form" autocomplete="off">
      ${avatarImg(h)}
      <textarea id="mj-in" name="prompt" rows="1" maxlength="600" placeholder="What should ${esc(nameOf(h).split(" ")[0])} post about?" aria-label="Prompt"></textarea>
      <button type="submit" class="mj-go" aria-label="Generate"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </form>
    <div class="mj-under">${ideas.map((p) => `<button type="button" class="idea" data-idea="${esc(p)}">${esc(cap1(p))}</button>`).join("")}<span class="mj-runner" id="mj-runner">${runnerLine()}</span></div>
    <p class="mj-sum">${plural(jobs.length, "carousel")}${avg ? ` · ${avg} average grade` : ""}</p>
    <div id="mj-pending">${pendingRows(h)}</div>
    ${groups.map(([day, js]) => `<h3 class="mj-day" data-toc data-toc-title="${esc(day)}">${esc(day)}</h3>${js.map((j) => genRow(j, !seen.has(j.id))).join("")}`).join("")}
    <h3 class="mj-day" id="older" data-toc>Earlier, on Instagram</h3>
    <p class="note mj-note">${esc(nameOf(h))}'s own carousels, as posted.</p>
    <div class="mj">${sortedPosts(A).map(([id, p]) => postRow(h, A, id, p, false)).join("")}</div>
  </section>`;
}
function runnerLine() {
  const r = state.runner;
  if (!r) return `<i class="dot off"></i>Sandbox offline`;
  const fresh = Date.now() - Date.parse(r.at) < 9e4;
  return `<i class="dot ${fresh ? "" : "off"}"></i>${fresh ? (r.busy ? "Sandbox writing" : "Sandbox ready") : `Sandbox last seen ${ago(r.at)}`}`;
}
function sandboxAfter() {
  sandboxRowsAfter();
  const fresh = $$(".mj-row.fresh");
  for (const r of fresh) state.seenJobs[cur.h].add(r.dataset.job);
  if (fresh.length) gsap.from(fresh, { opacity: 0, y: -14, duration: T(0.7), ease: "expo.out", stagger: T(0.06), onComplete: () => fresh.forEach((r) => r.classList.remove("fresh")) });
  if (!state.prompts?.[cur.h]) getJson(`${cur.h}/study/prompts.json`).then((p) => {
    if (!Array.isArray(p)) return;
    (state.prompts ??= {})[cur.h] = p;
    const ideas = p.filter((x) => !jobsOf(cur.h).some((j) => j.prompt === x)).slice(0, 3);
    const under = $(".mj-under");
    if (under && ideas.length && !$(".idea", under)) under.insertAdjacentHTML("afterbegin", ideas.map((x) => `<button type="button" class="idea" data-idea="${esc(x)}">${esc(cap1(x))}</button>`).join(""));
  });
}
document.addEventListener("click", (e) => {
  const idea = e.target.closest("[data-idea]");
  if (!idea) return;
  const i = $("#mj-in");
  i.value = idea.dataset.idea;
  i.focus();
});
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "mj-form") return;
  e.preventDefault();
  const i = $("#mj-in"), prompt = i.value.trim();
  if (!prompt) return i.focus();
  const go = $(".mj-go");
  go.disabled = true;
  const r = await ask(cur.h, prompt);
  go.disabled = false;
  if (!r) return gsap.fromTo("#mj-form", { x: -6 }, { x: 0, duration: T(0.4), ease: "elastic.out(1, .3)" });
  i.value = "";
  grow(i);
});
