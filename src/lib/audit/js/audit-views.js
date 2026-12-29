/* The other tabs: each studied account, Comparison, Fonts, Device test, Text removal, the reels account, and the photo library. */
const initials = (name) => (name || "?").replace(/^@/, "").split(/[\s._]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const avTxt = (name, size = 48) => `<span class="av av-txt" style="width:${size}px;height:${size}px;border-radius:50%;font-size:${Math.round(size / 2.8)}px">${esc(initials(name))}</span>`;
const genJobs = (h) => (state.gens?.jobs || []).filter((j) => j.handle === h && j.status === "done");
const genCars = (h) => genJobs(h).map((j) => carousel({
  kicker: `<span class="who stanley"><img src="${esc(src(AVATAR.stanley))}" alt="">Assembly</span><span>${j.slides.length} slides · ${j.seconds}s</span>`,
  title: (j.texts || []).find(Boolean) || cap1(j.prompt), prompt: j.prompt,
  slides: j.slides.map((f, k) => slide(`${j.handle}/gens/${j.id}/${f}`, "", slideCount(k, j.slides.length))).join(""),
})).join("");

/* An account the study read (manifest.json, overlaid on what was collected). */
function account(a) {
  const e = a.evaluation || {}, ty = e.type || {}, b = e.box || {};
  const font = e.font?.family ? `${e.font.family}${e.font.weight ? ` ${e.font.weight}` : ""}` : "";
  const fact = (k, v) => (v ? `<span><b>${k}</b>${v}</span>` : "");
  const facts = `<div class="facts">${fact("Font", esc(font))}${fact("Size", ty.sizePct != null ? `${esc(ty.sizePct)}% of width` : "")}${fact("Line height", esc(ty.lineHeight))}${fact("Tracking", ty.letterSpacingEm != null ? `${esc(ty.letterSpacingEm)}em` : "")}${fact("Box", b.style ? `${esc(b.style)} ${sw(b.color)}` : "")}${fact("Colours", (e.colors || []).slice(0, 4).map(sw).join(" "))}</div>`;
  const tall = (p) => /reel|clip/i.test(p.kind || "") ? "tall" : "";
  const posts = (a.posts || []).map((p) => carousel({
    kicker: `<span>${esc(p.date || "")}${p.kind ? ` · ${esc(p.kind)}` : ""}</span>`,
    actions: p.url ? `<a class="btn" href="${esc(p.url)}" target="_blank" rel="noreferrer">Instagram ↗</a>` : "",
    title: cap1(p.topic || p.id), small: true,
    slides: (p.images || []).map((x, i, all) => slide(typeof x === "string" ? x : x.src, tall(p) ? i + 1 : "", tall(p) ? "" : slideCount(i, all.length), tall(p))).join(""),
  })).join("");
  const gens = genCars(a.handle);
  const drafts = (a.generated || []).map((g) => carousel({
    kicker: `<span>Draft · ${esc(g.aspect || "")}</span>`,
    actions: [g.captions?.length ? modalBtn("Captions", "Captions", `<ol>${g.captions.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>`) : "", g.prompt ? modalBtn("Brief", "Brief", `<pre>${esc(g.prompt)}</pre>`) : "", g.pipeline || g.notes ? modalBtn("How it was made", "How it was made", `<p>${esc(g.pipeline || "")}</p><p class="note">${esc(g.notes || "")}</p>`) : ""].join(""),
    title: g.title, small: true, slides: (g.images || g.slides || []).filter((x) => /\.(jpe?g|png)$/.test(x)).map((x, k) => slide(x, k + 1)).join(""),
  })).join("");
  const cmp = (a.comparisons || []).map((c) => `<div class="pair" data-group><div><h4>Theirs</h4>${slide(c.real, "", "", "wide")}</div><div><h4>Assembly, same words over the same photo</h4>${slide(c.ours, "", "", "wide")}${c.note || c.notes ? `<p class="note">${esc(c.note || c.notes)}</p>` : ""}</div></div>`).join("");
  return `<div class="head">${avTxt(a.handle)}<div><h1>@${esc(a.handle)}</h1><p><a href="${esc(a.url || `https://www.instagram.com/${a.handle}/`)}" target="_blank" rel="noreferrer">Instagram ↗</a>${a.studied ? "" : " · study still running"}</p></div></div>
    ${a.summary ? `<p class="sub" style="margin-top:12px">${esc(a.summary.split(/(?<=[.;])\s/)[0])} ${modalBtn("More", `@${a.handle}`, `<p>${esc(a.summary)}</p>`)}</p>` : ""}${facts}
    <h2 id="generations" data-toc>Generations</h2>
    ${typeof genLibrary === "function" ? genLibrary(a.handle) : ""}
    ${gens || `<p class="empty">None finished yet: the queue is still running on the sandbox.</p>`}
    ${cmp ? `<h2 id="same-slide" data-toc>Same slide</h2>${cmp}` : ""}
    <h2 id="theirs" data-toc>Their posts</h2>${posts || `<p class="empty">Nothing collected.</p>`}
    ${drafts ? `<h2 id="drafts" data-toc>Earlier drafts</h2>${drafts}` : ""}
    ${(a.gaps || []).length ? `<h2 id="gaps" data-toc>Not matched yet</h2><ul class="steps">${a.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}
    ${library(a.handle)}`;
}

/* Photo library: every photo Assembly has to build carousels with, and the ones its rule leaves out. */
const LIB_GROUPS = [["text", "Words on the photo"], ["graphic", "Designed graphics"], ["sign", "A sign or logo fills the frame"], ["reel", "Reels"]];
function library(handle) {
  const lib = state.libs?.[handle];
  if (lib === undefined) return "";
  if (!lib) return `<h2 id="library" data-toc>Photo library</h2><p class="note">No library built for this account.</p>`;
  const photos = lib.photos || [], out = lib.excluded || [];
  const fig = (p, o) => `<figure>${slide(p.src)}<figcaption>${esc(o ? p.reason : p.name)}</figcaption></figure>`;
  const groups = LIB_GROUPS.map(([k, label]) => { const list = out.filter((x) => x.kind === k); return list.length ? `<h3>Left out · ${esc(label)} (${list.length})</h3><div class="lib-grid lib-out" data-group>${list.map((p) => fig(p, true)).join("")}</div>` : ""; }).join("");
  return `<h2 id="library" data-toc>Photo library</h2>
    <p class="sub"><b>${photos.length} usable photo${photos.length === 1 ? "" : "s"}</b>${out.length ? `, ${out.length} left out` : ""}. Source: ${lib.source === "sandbox" ? "the sandbox copy of the account" : "their public posts"}.</p>
    ${lib.summary ? `<p class="note">${esc(lib.summary)}</p>` : ""}
    ${photos.length ? `<div class="lib-grid" data-group>${photos.map((p) => fig(p, false)).join("")}</div>` : ""}${groups}`;
}

/* Fonts: what Assembly sets most, large, with real counts; then each creator's face, theirs beside ours. */
const SEEN = [
  { family: "Allison", css: "'Allison', cursive", where: "@bakingforbusiness labels", note: "closest to an unidentified signature script" },
  { family: "Instrument Serif", css: "'Instrument Serif', serif", where: "@bakingforbusiness reel covers", note: "Instagram's condensed serif style" },
  { family: "Fraunces", css: "'Fraunces', serif", weight: 800, where: "@bakingforbusiness reel covers", note: "Instagram's bold serif style" },
  { family: "Anton", css: "'Anton', sans-serif", where: "@sugar.sparrow", note: "heavy condensed caps on one post" },
  { family: "DM Serif Display", css: "'DM Serif Display', serif", where: "@sugar.sparrow reel covers", note: "bold pink serif with a white outline" },
];
function linkFont(family, spec) {
  if ($(`link[data-f="${family}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.dataset.f = family;
  l.href = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}${spec || ""}&display=swap`;
  document.head.appendChild(l);
}
/* Creators the manifest has no measured font for (everyone analysed since): their look is read off the newest carousel
   Assembly made for them, its cover's words as set in the editor. Loaded when the Fonts page opens. */
const EDITOR_FAMILY = { TikTokSans: "TikTok Sans", InstagramSans: "Instagram Sans" };
const EDITOR_WEIGHT = { Thin: 100, ExtraLight: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 };
function editorFont(style) {
  const [, base, w, it] = /^(.*?)(Thin|ExtraLight|Light|Regular|Medium|SemiBold|ExtraBold|Bold|Black)?(Italic)?$/.exec(style?.fontFamily || "") || [];
  if (!base) return null;
  const family = EDITOR_FAMILY[base] || base.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
  return { family, weight: +(style.weight ?? EDITOR_WEIGHT[w] ?? 400), italic: !!(style.italic || it) };
}
const lookCreators = (accts) => CREATORS.filter((h) => h !== "jayhoovy" && !accts.some((a) => a.handle === h && a.evaluation?.font?.family) && genJobs(h).length);
function looksLoad(accts) {
  const want = lookCreators(accts).filter((h) => !(h in state.looks));
  if (!want.length) return;
  Promise.all(want.map((h) => {
    const j = genJobs(h).slice().sort((a, b) => (b.endedAt || b.createdAt || "").localeCompare(a.endedAt || a.createdAt || ""))[0];
    return getJson(`${h}/gens/${j.id}/carousel.json`).then((c) => {
      const s = c?.slides?.[0], item = s?.textItems?.find((t) => t.text?.trim() && editorFont(t.textStyle));
      state.looks[h] = item ? { style: item.textStyle, scale: item.transform?.scale ?? 1, text: item.text.split("\n")[0], photo: s.photoUri || s.originalPhotoUri || null } : null;
    }, () => (state.looks[h] = null));
  })).then(() => state.tab === "fonts" && draw(false, true));
}
const theirCover = (h) => {
  const posts = Object.values(state.deep[h]?.posts || {}).filter((p) => p.slides?.length);
  return posts.length ? `${h}/examples/${posts[0].slides[0]}` : null;
};
function lookSpecimen(h) {
  const L = state.looks[h], t = L.style, f = editorFont(t);
  return specimen({
    handle: h, name: `@${h}`, mode: t.backdropStyle || "transparent", real: theirCover(h), plate: L.photo, text: L.text,
    note: "From the newest carousel Assembly made for them: its cover, on the photo it used",
    rules: {
      "font-family": `"${f.family}", ${/serif|playfair|crimson|lora|garamond/i.test(f.family) && !/sans/i.test(f.family) ? "serif" : "sans-serif"}`, "font-weight": f.weight, "font-style": f.italic ? "italic" : null,
      "font-size": t.size ? `${(t.size * L.scale * 100).toFixed(1)}cqw` : null, "line-height": t.lineHeight, "letter-spacing": PX(t.letterSpacing),
      "text-transform": t.textCase && t.textCase !== "none" ? t.textCase : null,
      ...modeRules(t.backdropStyle, { color: t.color, edge: t.outlineColor, padY: t.boxPadY, padX: t.boxPadX, radius: t.boxRadius }),
      "text-align": t.textAlign,
    },
  });
}
function fontUsage(john, accts) {
  const use = {};
  const add = (font, handle, carousels, slides, sample) => {
    if (!font?.family) return;
    const u = (use[font.family] ??= { family: font.family, weights: new Set(), italic: false, handles: new Set(), carousels: 0, slides: 0, samples: [] });
    if (font.weight) u.weights.add(+font.weight);
    if (font.italic) u.italic = true;
    u.handles.add(handle); u.carousels += carousels; u.slides += slides;
    if (sample) u.samples.push(sample);
  };
  const cmp = (h) => state.comparison?.accounts?.find((a) => a.handle === h);
  if (john) {
    const g = john.generated || [], q = genJobs("jayhoovy"), c = cmp("jayhoovy");
    const hl = measuredLook(state.deep.jayhoovy).headline;
    add(hl.family && { family: hl.family, weight: hl.weight }, "jayhoovy", g.length + q.length + (c ? 1 : 0), g.reduce((n, x) => n + x.slides.length, 0) + q.reduce((n, x) => n + x.slides.length, 0) + (c?.now.slides.length || 0), g[0]?.captions?.[0]);
  }
  for (const a of accts) {
    const f = a.evaluation?.font;
    if (!f) continue;
    const q = genJobs(a.handle), c = cmp(a.handle);
    add({ ...f, italic: a.handle === "bakingforbusiness" || f.italic }, a.handle, q.length + (c ? 1 : 0), q.reduce((n, x) => n + x.slides.length, 0) + (c?.now.slides.length || 0), c?.topic || cap1(q[0]?.prompt));
  }
  for (const h of lookCreators(accts)) {
    const L = state.looks[h];
    if (!L) continue;
    const q = genJobs(h);
    add(editorFont(L.style), h, q.length, q.reduce((n, x) => n + x.slides.length, 0), L.text);
  }
  const list = Object.values(use).sort((x, y) => y.handles.size - x.handles.size || y.slides - x.slides);
  const total = list.reduce((n, u) => n + u.slides, 0);
  const looks = new Set(list.flatMap((u) => [...u.handles])).size;
  return { list, total, looks };
}
function fontsView(john, accts) {
  looksLoad(accts);
  const { list, total, looks } = fontUsage(john, accts);
  for (const s of SEEN) linkFont(s.family, s.weight ? `:wght@${s.weight}` : "");
  const big = list.map((u, i) => {
    const css = /playfair|serif/i.test(u.family) ? "serif" : "sans-serif";
    const ws = [...u.weights].sort();
    return `<div class="fontcard"><div>
        <span class="rank">#${i + 1} · ${u.handles.size} of ${looks} looks · ${[...u.handles].map((h) => `@${esc(h)}`).join(", ")}</span>
        <p class="spec-big" style="font-family:'${esc(u.family)}',${css};font-weight:${ws[ws.length - 1] || 500}">${esc(u.family)}</p>
        <p class="spec-line" style="font-family:'${esc(u.family)}',${css};font-weight:${ws[0] || 400}">${esc(u.samples[0] || "The quick brown fox")}</p>
        <div class="weights">${ws.map((w) => `<span style="font-family:'${esc(u.family)}',${css};font-weight:${w}">Aa ${w}</span>`).join("")}${u.italic ? `<span style="font-family:'${esc(u.family)}',${css};font-style:italic">Aa italic</span>` : ""}</div>
        <p class="spec-glyphs" style="font-family:'${esc(u.family)}',${css}">ABCDEFGHIJKLM abcdefghijklm 0123456789 $%&amp;?!</p></div>
      <div class="uses"><div class="big">${num(u.slides)}<small>slides</small></div><p class="note">${pct(u.slides, total)} of the slides Assembly drew for these creators · ${u.carousels} carousels · ${u.handles.size} creator${u.handles.size > 1 ? "s" : ""}</p></div></div>`;
  }).join("");
  const seen = SEEN.map((s) => `<div><b style="font-family:${s.css};${s.weight ? `font-weight:${s.weight}` : ""}">${esc(s.family)}</b><small>${esc(s.where)} · ${esc(s.note)}</small></div>`).join("");
  const specs = [
    john && specimen({ handle: "jayhoovy", name: "John Hu", mode: "rectangle", real: "jayhoovy/examples/Dg83tllkS6-_03.jpg", bgOrig: "jayhoovy/examples/Dg83tllkS6-_03.jpg", text: "I realized no one was coming to save me", rules: johnRules() }),
    ...accts.filter((a) => a.evaluation?.font?.family).map((a) => accountSpecimen(a)),
    ...lookCreators(accts).filter((h) => state.looks[h]).map(lookSpecimen),
  ].filter(Boolean).join("");
  return `<h1>Fonts</h1>
    <h2 id="measured" data-toc>Measured</h2>${measuredView(john)}
    <h2 id="most-used" data-toc>Most used</h2>${big}
    <h2 id="seen" data-toc>Not used yet</h2><div class="seen">${seen}</div>
    <div class="specs">${specs}</div>
    <h2 id="method" data-toc>How a font is read</h2>
    <ol class="steps">
      <li><b>Collect</b> their public posts, signed out, each slide screenshotted at 2×.</li>
      <li><b>Read</b> with a vision model: where the text is, what it says, which editor font, the colours and the box. No numbers.</li>
      <li><b>Measure</b> from pixels: x-height gives size, baselines give line height, line width gives letter spacing, box edges give padding.</li>
      <li><b>Confirm</b> by drawing candidate fonts over their lines and keeping the closest.</li>
      <li><b>Check</b> by drawing their words over their photo next to the real slide.</li>
    </ol>`;
}
const PX = (n, u = "em") => (n == null || n === "" ? null : `${+n}${u}`);
function modeRules(mode, { color, edge, padY, padX, radius, stroke }) {
  if (mode === "outline") return { color, "-webkit-text-stroke": `${stroke ?? 0.08}em ${edge || "#000"}`, "paint-order": "stroke fill" };
  if (mode === "rectangle") return { color, "background-color": edge, padding: padY != null ? `${padY}em ${padX}em` : null, "border-radius": PX(radius), "box-decoration-break": "clone" };
  return { color };
}
/* John's specimen is set in his measured headline. */
function johnRules() {
  const L = measuredLook(state.deep.jayhoovy).headline;
  if (!L.family) return {};
  const b = L.box;
  return { "font-family": `"${L.family}", ${generic(L.family)}`, "font-weight": L.weight, "font-size": `${(L.size * 100).toFixed(1)}cqw`, "line-height": L.lh, "letter-spacing": PX(L.track),
    ...modeRules(b ? "rectangle" : "transparent", { color: L.color, edge: b?.color, padY: b?.padY, padX: b?.padX, radius: b?.radius }), "text-align": "center" };
}

/* Each creator's look, read off the lines measured on their own slides (analysis.json roles), mapped as the engine maps
   them: the headline is whichever of their boxed or plain headings has more lines; the cover is their plain lines 1.4x up,
   or the headline when no plain lines are trusted, and nothing without a headline. The points are whichever body role,
   boxed or plain, has the most lines. A role with under 3 lines, or whose fonts matched under 0.6, is not trusted; nor
   is one where under 12% of the lines read matched any font (handwriting or a custom face), or whose size or spacing
   can't be real (over 15cqw, or past ±0.15em). */
function roleLook(r, read) {
  if (!r || r.n < 3 || !(r.score >= 0.6)) return { n: r?.n || 0 };
  if (read && r.n / read < 0.12) return { n: r.n, why: "No font matched (handwritten or custom)" };
  const fams = new Map();
  for (const [face, n] of r.faces || []) {
    const m = /^(.*\S)\s+(\d{3})$/.exec(face), fam = m ? m[1] : face;
    const f = fams.get(fam) || { n: 0, ws: [] };
    f.n += n; f.ws.push([m ? +m[2] : 400, n]);
    fams.set(fam, f);
  }
  const [family, f] = [...fams].sort((a, b) => b[1].n - a[1].n)[0] || [];
  if (!family) return { n: r.n };
  const most = Math.max(...f.ws.map(([, n]) => n)), tied = f.ws.filter(([, n]) => n === most);
  const weight = Math.round(tied.reduce((t, [w]) => t + w, 0) / tied.length / 50) * 50;
  return { n: r.n, family, weight, size: r.sizeW[1], track: r.track[1], lh: r.lineHeight?.[1] ?? null, color: r.color, box: r.box || null };
}
function plausible(L) {
  if (!L.family) return L;
  if (L.size > 0.15) return { n: L.n, why: `Not enough measured: ${(L.size * 100).toFixed(1)}cqw can't be right` };
  if (Math.abs(L.track) > 0.15) return { n: L.n, why: `Not enough measured: ${fx(L.track, 3)}em spacing can't be right` };
  return L;
}
function measuredLook(A) {
  const R = A?.roles || {}, read = {};
  for (const f of Object.values(A?.fits || {})) for (const l of f.lines || []) read[l.role] = (read[l.role] || 0) + 1;
  const look = (k) => k && plausible(roleLook(R[k], read[k]));
  const most = (ks) => ks.filter((k) => R[k]).sort((a, b) => R[b].n - R[a].n)[0];
  const headline = look(most(["heading-box", "heading"])) || { n: 0 };
  const plain = look(["body-plain", "body-photo", "body"].find((k) => R[k])) || { n: 0 };
  const points = look(most(["body-plain", "body-photo", "body", "body-box"])) || { n: 0 };
  const cover = !headline.family ? { n: headline.n } : plain.family ? plausible({ ...plain, size: plain.size * 1.4 }) : headline;
  return { cover, headline, points };
}
const fx = (n, d) => (n == null ? "" : (+n).toFixed(d).replace(/^-/, "\u2212"));
function lookRow(label, L, cls = "") {
  if (!L.family) return `<tr class="${cls}"><th>${label}</th><td colspan="7" class="thin">${esc(L.why || "Not enough measured")}</td><td>${L.n}</td></tr>`;
  const b = L.box, w = L.weight;
  linkFont(L.family, w % 100 ? `:wght@${Math.floor(w / 100) * 100}..${Math.ceil(w / 100) * 100}` : `:wght@${w}`);
  return `<tr class="${cls}"><th>${label}</th>
    <td><span style="font-family:'${esc(L.family)}',${generic(L.family)};font-weight:${w}">${esc(L.family)} ${w}</span></td>
    <td>${(L.size * 100).toFixed(1)}cqw</td><td>${fx(L.track, 3)}em</td><td>${L.lh == null ? "" : fx(L.lh, 2)}</td><td>${sw(L.color)}</td>
    <td>${b ? sw(b.color) : ""}</td><td>${b ? `${fx(b.padY, 2)} / ${fx(b.padX, 2)}em · ${fx(b.radius, 2)}em` : ""}</td><td>${L.n ?? ""}</td></tr>`;
}
/* The saved look (Assembly's assembly_looks row) in the same terms, for a quiet comparison. */
function savedLook(t) {
  if (!t?.font?.family) return null;
  const boxed = t.backdropStyle === "rectangle";
  return { family: t.font.family, weight: t.font.weight ?? 400, size: t.size, track: t.letterSpacing, lh: t.lineHeight, color: t.color, box: boxed ? { color: t.outlineColor, padY: t.boxPadY, padX: t.boxPadX, radius: t.boxRadius } : null, n: null };
}
function measuredView(john) {
  const rows = CREATORS.filter((h) => Object.keys(state.deep[h]?.roles || {}).length).map((h) => {
    const L = measuredLook(state.deep[h]), saved = h === "jayhoovy" && savedLook(john?.look?.textStyle);
    return `<div class="mlook"><p class="mlook-who">${avatarImg(h)}${esc(nameOf(h))}</p>
      <table class="t"><thead><tr><th></th><th>Face</th><th>Size</th><th>Spacing</th><th>Line height</th><th>Text</th><th>Box</th><th>Padding · radius</th><th>Lines</th></tr></thead><tbody>
      ${lookRow("Cover", L.cover)}${lookRow("Headline", L.headline)}${lookRow("Points", L.points)}${saved ? lookRow("Saved", saved, "saved") : ""}
      </tbody></table></div>`;
  });
  return rows.length ? rows.join("") : `<p class="empty">Nothing measured yet.</p>`;
}
function accountSpecimen(a) {
  const e = a.evaluation, ty = e.type || {}, b = e.box || {}, ls = a.look?.style || {};
  const mode = ls.backdropStyle || (b.style === "outline" ? "outline" : b.style && !/none|transparent|plain/i.test(b.style) ? "rectangle" : "transparent");
  const c = a.comparisons?.[0];
  return specimen({
    handle: a.handle, name: `@${a.handle}`, mode, real: c?.real || a.posts?.[0]?.images?.[0],
    bgOrig: c?.real, plate: c?.ours?.replace(/_ours\.(png|jpg)$/, "_plate.jpg"),
    text: e.sample || "Your first sale is closer than you think",
    rules: {
      "font-family": `"${e.font.family}", ${/serif|playfair/i.test(e.font.family) ? "serif" : "sans-serif"}`, "font-weight": e.font.weight, "font-style": e.font.italic ? "italic" : null,
      "font-size": ty.sizePct != null ? `${ty.sizePct}cqw` : null, "line-height": ty.lineHeight, "letter-spacing": PX(ty.letterSpacingEm),
      "text-transform": /upper/i.test(ty.case || "") ? "uppercase" : null,
      ...modeRules(mode, { color: b.textColor || ls.color || e.colors?.[0], edge: b.color || ls.outlineColor, padY: b.padYEm, padX: b.padXEm, radius: b.radiusEm, stroke: b.outlineEm ? +(b.outlineEm * 2).toFixed(3) : null }),
      "text-align": ty.align,
    },
  });
}
const MODES = { outline: "Outline", rectangle: "Box", transparent: "Plain" };
function specimen({ handle, name, real, text, rules, bgOrig, plate, mode, note }) {
  const family = /"([^"]+)"/.exec(rules["font-family"] || "")?.[1];
  if (family) linkFont(family, `:ital,wght@0,${rules["font-weight"] || 400};1,${rules["font-weight"] || 400}`);
  const clean = state.clean?.[bgOrig];
  const bg = clean ? clean.src : plate;
  const tag = note ? `<span class="tag">${esc(note)}</span>` : clean ? (clean.face ? `<span class="tag warn">Text removed: it sat over a face, so part of the face was redrawn by the model</span>` : `<span class="tag ok">Text removed, nothing invented</span>`) : plate ? `<span class="tag warn">Text painted out (blurred): removing it cleanly would invent part of a face</span>` : "";
  const inline = Object.entries(rules).filter(([, v]) => v != null && v !== "").map(([k, v]) => `${k}:${v}`).join(";");
  const cssText = Object.entries(rules).filter(([, v]) => v != null && v !== "").map(([k, v]) => `  ${k}: ${v};`).join("\n");
  return `<div class="spec" data-group>
    <figure><span class="who">${handle === "jayhoovy" ? `<img src="${esc(src(AVATAR.john))}" alt="">` : avTxt(handle, 18)}${esc(name)} <small>their post</small></span><div class="frame">${real ? `<img loading="lazy" src="${esc(src(real))}" alt="" data-z>` : `<p class="note">No post read yet.</p>`}</div></figure>
    <figure><span class="who stanley"><img src="${esc(src(AVATAR.stanley))}" alt="">Ours <small>live CSS</small></span><div class="frame"><div class="slide" style="${bg ? `background-image:url('${esc(src(bg))}');` : ""}${real ? "" : "aspect-ratio:4 / 5"}"><span style="${esc(inline)}">${esc(text)}</span></div></div>${tag}</figure>
    <div><span class="tag">Text mode: ${esc(MODES[mode] || "Plain")}</span><pre>.caption {\n${esc(cssText)}\n}</pre></div></div>`;
}
function fontsAfter(v) {
  for (const spec of $$(".spec", v)) {
    const im = $(".frame img", spec), sl = $(".slide", spec);
    if (!im || !sl) continue;
    const fit = () => im.naturalWidth && (sl.style.aspectRatio = `${im.naturalWidth} / ${im.naturalHeight}`);
    im.complete ? fit() : im.addEventListener("load", fit, { once: true });
  }
}

/* Device test: the CI browser matrix. */
const ICON = (n) => `<img class="logo" alt="" src="https://cdn.jsdelivr.net/npm/simple-icons@12/icons/${n}.svg">`;
const OS = { windows: ["Windows", "windows"], macos: ["macOS", "apple"], linux: ["Linux", "linux"] };
const BROWSER = { chrome: "googlechrome", msedge: "microsoftedge", firefox: "firefoxbrowser", webkit: "safari", chromium: "googlechrome" };
const BROWSER_NAME = { webkit: "Safari (WebKit)" };
const device = { scenario: "home", size: "1440x900", packs: {} };
const pack = (id) => (device.packs[id] ??= fetch(`${F}browsers/packs/${id}.json`).then((r) => r.json()).catch(() => ({})));
function deviceView(d) {
  if (!d) return `<h1>Device test</h1><p class="empty">The screenshot list didn't load.</p>`;
  const scenarios = [...new Map(d.shots.map((s) => [s.scenario, s.title])).entries()];
  const failed = d.runs.reduce((n, r) => n + (r.failures?.length || 0) + (r.launchError ? 1 : 0), 0);
  const flagged = d.shots.filter((s) => s.issues?.length || s.errors?.length).length;
  const secs = d.runs.reduce((n, r) => n + (r.seconds || 0), 0);
  const have = new Set(d.shots.map((s) => `${s.scenario}|${s.size}`));
  const perOs = Object.keys(OS).map((os) => [os, d.runs.filter((r) => r.os === os).length]);
  const heat = `<div class="heat"><div class="r hd"><span></span>${d.sizes.map((s) => `<span>${s.width}×${s.height}</span>`).join("")}</div>${scenarios.map(([id, t]) => `<div class="r"><span title="${esc(t)}">${esc(t)}</span>${d.sizes.map((s) => `<i class="c ${have.has(`${id}|${s.id}`) ? "on" : ""}" title="${esc(t)} at ${s.width}×${s.height}" data-pick="${esc(id)}|${esc(s.id)}"></i>`).join("")}</div>`).join("")}</div>`;
  return `<h1>Device test</h1>
    <div class="bento">
      <div class="tile s2 dark"><p class="k">Screenshots</p><div class="big">${num(d.shots.length)}</div><p>${d.runs.length} browsers × ${scenarios.length} screens × up to ${d.sizes.length} sizes.</p></div>
      <div class="tile s2"><p class="k">Checks failed</p><div class="big" style="color:${failed ? "var(--bad)" : "var(--ok)"}">${num(failed)}</div><p>${flagged} screenshots flagged · ${d.runs.filter((r) => r.launchError).length} launch errors.</p></div>
      <div class="tile s2"><p class="k">Machine time</p><div class="big">${num(secs / 60, 0)}<small>min</small></div><p>${Math.round(secs / d.runs.length)}s a browser on average.</p></div>
      <div class="tile s3"><p class="k">Browsers <span>by OS</span></p><div class="hbars">${perOs.map(([os, n]) => `<div><span>${ICON(OS[os][1])} ${OS[os][0]}</span><i style="width:${(100 * n) / Math.max(...perOs.map((x) => x[1]))}%"></i><small>${n}</small></div>`).join("")}</div></div>
      <div class="tile s3"><p class="k">Screen sizes <span>${d.sizes.length}</span></p><div class="mini">${d.sizes.map((s) => `<i class="${s.id === device.size ? "hi" : ""}" style="height:${Math.max(8, (100 * s.width) / 3840)}%" title="${s.width}×${s.height} · ${esc(s.note)}"></i>`).join("")}</div><p>From a ${d.sizes[0].width}px phone to a ${d.sizes[d.sizes.length - 1].width}px monitor.</p></div>
    </div>
    <h2 id="runs" data-toc>Runs</h2>
    <table class="t"><tr><th>Browser</th><th>OS</th><th>Version</th><th>Time</th><th>Result</th></tr>${d.runs.map((r) => `<tr><td>${ICON(BROWSER[r.browser] || "googlechrome")} ${esc(BROWSER_NAME[r.browser] || r.label)}</td><td>${esc(OS[r.os]?.[0] || r.os)}</td><td>${esc(r.version)}</td><td>${r.seconds}s</td><td>${r.launchError ? `<span style="color:var(--bad)">${esc(r.launchError)}</span>` : r.failures?.length ? `<span style="color:var(--bad)">${r.failures.length} failed</span>` : `<span style="color:var(--ok)">Passed</span>`}</td></tr>`).join("")}</table>
    <h2 id="coverage" data-toc>Coverage</h2>${heat}
    <h2 id="shots" data-toc>Screenshots</h2>
    <div class="ctrl"><select id="dv-sc">${scenarios.map(([id, t]) => `<option value="${esc(id)}"${id === device.scenario ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>
      <select id="dv-sz">${d.sizes.map((s) => `<option value="${esc(s.id)}"${s.id === device.size ? " selected" : ""}>${s.width} × ${s.height} · ${esc(s.note)}</option>`).join("")}</select></div>
    <div id="dv-grid" data-group>${deviceGrid(d)}</div>`;
}
function deviceGrid(d) {
  const size = d.sizes.find((s) => s.id === device.size) || d.sizes[0];
  return `<div class="devs">${d.runs.map((r) => {
    const shot = d.shots.find((s) => s.run === r.id && s.size === size.id && s.scenario === device.scenario);
    return `<div class="dev" data-flip-id="dev-${esc(r.id)}"><figure><figcaption>${ICON(BROWSER[r.browser] || "googlechrome")}${esc(BROWSER_NAME[r.browser] || r.label)} <small>${esc(OS[r.os]?.[0])}</small></figcaption>
      <div class="shot" style="--ar:${size.width} / ${size.height}">${shot ? `<img data-run="${esc(r.id)}" data-src="${esc(shot.src)}" alt="" data-z>` : `<div class="empty" style="padding:0;height:100%;display:grid;place-items:center;font-size:11px">Not shot at this size</div>`}</div></figure></div>`;
  }).join("")}</div>`;
}
async function fillShots() {
  for (const el of $$("img[data-run]")) {
    const p = await pack(el.dataset.run), b64 = p[el.dataset.src];
    if (b64 && el.isConnected) { el.src = `data:image/jpeg;base64,${b64}`; gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: T(0.4) }); }
  }
}
function devicePick(scenario, size) {
  if (scenario) device.scenario = scenario;
  if (size) device.size = size;
  const g = $("#dv-grid");
  if (!g) return;
  const st = Flip.getState($$(".dev", g));
  g.innerHTML = deviceGrid(state.devices);
  $("#dv-sc").value = device.scenario; $("#dv-sz").value = device.size;
  Flip.from(st, { targets: $$(".dev", g), duration: T(0.55), ease: "power3.inOut", stagger: T(0.02) });
  fillShots();
}
document.addEventListener("change", (e) => { if (e.target.id === "dv-sc") devicePick(e.target.value); if (e.target.id === "dv-sz") devicePick(null, e.target.value); });
document.addEventListener("click", (e) => { const c = e.target.closest("[data-pick]"); if (!c || !c.classList.contains("on")) return; const [sc, sz] = c.dataset.pick.split("|"); devicePick(sc, sz); gsap.to(window, { scrollTo: { y: "#shots", offsetY: 10 }, duration: T(0.7), ease: "expo.inOut" }); });

/* Recycle: every photo that had its words taken off so it could go back into its creator's library, original then cleaned,
   creator by creator. It reads each creator's library (library.json lists what it converted), so a new creator shows up on its own. */
function recyclePairs(h) {
  const conv = state.libs[h]?.converted;
  if (Array.isArray(conv) && conv.length) return conv.filter((c) => c?.src && c.original).map((c) => ({ h, o: c.original, c: c.src, face: !!c.nearFace, name: c.name || "" }));
  // Older runs cleaned photos before libraries listed them: clean/index.json, original to cleaned.
  return Object.entries(state.clean || {}).filter(([o, c]) => o.startsWith(`${h}/`) && !o.includes("/examples/") && c?.src).map(([o, c]) => ({ h, o, c: c.src, face: !!c.face, name: "" }));
}
function detextView() {
  const groups = CREATORS.map((h) => [h, recyclePairs(h)]).filter(([, ps]) => ps.length);
  const total = groups.reduce((n, [, ps]) => n + ps.length, 0);
  dt.pairs = groups.flatMap(([, ps]) => ps);
  let i = 0;
  const pair = (p) => `<button class="rc-p" type="button" data-i="${i++}" aria-label="${esc(`${nameOf(p.h)}: ${p.name || "photo"}, original and cleaned`)}"><img loading="lazy" decoding="async" src="${esc(src(p.o))}" alt=""><img loading="lazy" decoding="async" src="${esc(src(p.c))}" alt=""></button>`;
  const group = ([h, ps]) => {
    const faces = ps.filter((p) => p.face).length;
    return `<section class="rc-c"><h2 class="rc-h" data-toc data-toc-title="${esc(nameOf(h))}" id="rc-${esc(h)}"><a href="${esc(pathOf(h, "library"))}">${avatarImg(h)}<span>${esc(nameOf(h))}</span></a><small>${ps.length} photo${ps.length > 1 ? "s" : ""}${faces ? ` · ${faces} near a face` : ""}</small></h2>
      <div class="rc-g">${ps.map(pair).join("")}</div></section>`;
  };
  return `<section class="rc"><header class="rc-top"><h1>Recycle</h1>${total ? `<p class="sub">${total} photos from ${groups.length} creator${groups.length > 1 ? "s" : ""}</p>` : ""}</header>
    ${groups.length ? groups.map(group).join("") : `<p class="empty">${state.loaded ? "No cleaned photos yet." : "Loading…"}</p>`}</section>`;
}
function detextAfter() {}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".rc-p");
  if (b) dtOpen(b);
});

/* A recycled photo, original and cleaned side by side, over the whole window. */
const dt = { el: null, pairs: [], i: 0 };
function dtEl() {
  if (dt.el) return dt.el;
  const el = document.createElement("dialog");
  el.className = "dt-zoom";
  el.setAttribute("aria-label", "Original and cleaned, large");
  el.innerHTML = `<div class="dt-pair"><figure><img alt="Original"><figcaption>Original</figcaption></figure><figure><img alt="Cleaned"><figcaption>Cleaned</figcaption></figure></div>
    <p class="dt-bar"></p><button class="dt-b dt-p" type="button" aria-label="Previous">‹</button><button class="dt-b dt-n" type="button" aria-label="Next">›</button><button class="dt-b dt-x" type="button" aria-label="Close">×</button>`;
  el.addEventListener("click", (e) => {
    if (e.target.closest(".dt-p")) return dtShow(dt.i - 1);
    if (e.target.closest(".dt-n")) return dtShow(dt.i + 1);
    if (e.target.closest(".dt-x") || !e.target.closest("img")) dtClose();
  });
  el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") dtShow(dt.i - 1);
    if (e.key === "ArrowRight") dtShow(dt.i + 1);
    if (e.key === "Escape") { e.preventDefault(); dtClose(); }
  });
  document.body.appendChild(el);
  return (dt.el = el);
}
function dtShow(i) {
  dt.i = (i + dt.pairs.length) % dt.pairs.length;
  const p = dt.pairs[dt.i], [o, c] = dt.el.querySelectorAll("img");
  o.src = src(p.o); c.src = src(p.c);
  dt.el.querySelector(".dt-bar").textContent = `${nameOf(p.h)}${p.face ? "  ·  near a face" : ""}  ·  ${dt.i + 1} / ${dt.pairs.length}`;
}
function dtOpen(btn) {
  const el = dtEl();
  dtShow(+btn.dataset.i);
  el.showModal();
  document.documentElement.style.overflow = "hidden";
  // Grow out of the clicked pair.
  const r = btn.getBoundingClientRect(), pair = el.querySelector(".dt-pair");
  const to = pair.getBoundingClientRect(), s = Math.max(r.width / to.width, r.height / to.height);
  const dx = r.left + r.width / 2 - (to.left + to.width / 2), dy = r.top + r.height / 2 - (to.top + to.height / 2);
  gsap.fromTo(el, { "--dt-a": 0 }, { "--dt-a": 1, duration: T(0.35), ease: "power2.out" });
  gsap.fromTo(pair, { x: dx, y: dy, scale: s, opacity: 0.4 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: T(0.5), ease: "expo.out" });
  gsap.fromTo(el.querySelectorAll(".dt-b, .dt-bar"), { opacity: 0 }, { opacity: 1, duration: T(0.3), delay: T(0.15) });
}
function dtClose() {
  const el = dt.el;
  if (!el?.open) return;
  gsap.to(el, { "--dt-a": 0, duration: T(0.25) });
  gsap.to(el.querySelectorAll(".dt-pair, .dt-b, .dt-bar"), { opacity: 0, duration: T(0.25), onComplete: () => {
    el.close();
    gsap.set(el.querySelectorAll(".dt-pair, .dt-b, .dt-bar"), { clearProps: "all" });
    document.documentElement.style.overflow = "";
  } });
}

/* Reels that read like carousels: each reel as the frames where its on-screen text changes. */
const reelTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function reelsView(d) {
  if (!d) return `<h1>Reels</h1><p class="empty">Loading…</p>`;
  const list = d.reels || [];
  return `<div class="head">${avTxt(d.name)}<div><h1>${esc(d.name || d.handle)}</h1><p><a href="${esc(d.url)}" target="_blank" rel="noreferrer">@${esc(d.handle)}</a> · ${list.length} reels, shown as the frames where the text changes</p></div></div>
    ${d.about ? `<p class="sub" style="margin-top:12px">${esc(d.about)}</p>` : ""}
    <h2 id="reels" data-toc>Reels as carousels</h2>
    ${list.map((r) => carousel({
      kicker: `<span>${esc(dateOf(r.date))}${r.duration ? ` · ${reelTime(r.duration)}` : ""} · ${r.frames.length} frames</span>`,
      actions: `${r.notes ? modalBtn("Notes", r.title || "Notes", `<p>${esc(r.notes)}</p>`) : ""}<a class="btn" href="${esc(r.url)}" target="_blank" rel="noreferrer">Instagram ↗</a>`,
      title: r.title || r.code, slides: r.frames.map((f, i) => slide(f.src, `${i + 1} · ${reelTime(f.t)}`, "", "tall")).join(""), after: caption(r.caption),
    })).join("")}
    <h2 id="generations" data-toc>Generations</h2>${genCars(d.handle) || `<p class="empty">None finished yet: the queue is still running on the sandbox.</p>`}
    ${stanSection(d.handle)}`;
}
