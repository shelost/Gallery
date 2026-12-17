/* A creator studied in depth (<handle>/analysis.json): their carousels with the measured overlay, their style as numbers,
   and what Assembly makes for them. John Hu (@jayhoovy) was first; every account with the same data gets the same tab. */
let cur = { h: "jayhoovy" };
const AN = () => state.deep?.[cur.h];
const EXF = (f, h = cur.h) => `${h}/examples/${f}`;
const AVATAR = { john: "jayhoovy/examples/avatar.png", stanley: "jayhoovy/examples/stanley.svg" };
/* What was written by hand about a creator; everyone else gets only what the numbers say. */
const PEOPLE = {
  jayhoovy: {
    name: "John Hu", pos: "His", bio: "founder of Stan", spec: "Dgv1UqUkQmY_07.jpg", fit: "Dg83tllkS6-_03.jpg",
    capsNote: "One or two words, never a whole line.", tfNote: "TikTok's own open font, so his slides can use the real face, not a look-alike.",
    lede: "Real photos from his life, with short lines of TikTok Sans in white boxes that hug each line. The type stays small so the photo carries the slide, and the story moves one beat at a time.",
    habits: [["His own photos, full-bleed", "Him, his mom, stages, the office. No graphics or designed backgrounds."], ["Before and after on the cover", "“$150k in student loans at 26 / $40M Entrepreneur at 31.”"], ["Numbered lessons", "A numbered heading at the top, two or three short paragraphs below, clear of faces."], ["One beat a slide", "The 15-slide origin story moves one step per slide."], ["Ends on a dare", "“Persist. Nothing is impossible.”"], ["The caption carries on", "A strong first line, then what the slides leave out."]],
  },
  /* Creators added for the Fable round: known Stan users, and two investors who post about it. */
  garyvee: { name: "Gary Vaynerchuk", pos: "His", bio: "Stan investor and partner (since Sep 2025)" },
  steven: { name: "Steven Bartlett", pos: "His", bio: "Stan co-owner (since May 2025)" },
  abigailpeugh: { name: "Abigail Peugh", pos: "Her", bio: "on Stan's homepage, $1M+ sold on Stan" },
  chasingdain: { name: "Dain Luka", pos: "His", bio: "Stan case study, travel creator" },
  "elly.walton": { name: "Elly Walton", pos: "Her", bio: "Stan case study" },
};
const P = (h = cur.h) => PEOPLE[h] || {};
const nameOf = (h = cur.h) => P(h).name || `@${h}`;
const pos = (h = cur.h) => P(h).pos || "Their";
const avOf = (h, size = 18) => (state.avatars?.[h] ? `<img src="${esc(src(EXF("avatar.png", h)))}" alt="">` : avTxt(h, size));
const who = (k, note) => k === "stanley"
  ? `<span class="who stanley"><img src="${esc(src(AVATAR.stanley))}" alt="">Stanley${note ? ` <small>${esc(note)}</small>` : ""}</span>`
  : `<span class="who">${avOf(k === "john" ? "jayhoovy" : k)}${esc(nameOf(k === "john" ? "jayhoovy" : k))}${note ? ` <small>${esc(note)}</small>` : ""}</span>`;
const ROLE = {
  "heading-box": { name: "Heading in a box", c: "#ff5f1f" },
  "body-box": { name: "Body in a box", c: "#6355ff" },
  "body-plain": { name: "Body on the photo", c: "#10a39b" },
  "body-photo": { name: "Body on the photo", c: "#10a39b" },
  "heading-plain": { name: "Heading on the photo", c: "#e0368a" },
  "heading-photo": { name: "Heading on the photo", c: "#e0368a" },
  "heading-page": { name: "Heading on a plain page", c: "#c98a12" },
  "body-page": { name: "Body on a plain page", c: "#2f7de1" },
};
const roleName = (k) => ROLE[k]?.name || k;
/* The most-used role of a kind ("body" or "heading"). */
const topRole = (R, kind) => Object.entries(R).filter(([k]) => k.startsWith(kind)).sort((a, b) => b[1].n - a[1].n)[0];
const famOf = (r) => (r?.faces?.[0]?.[0] || "TikTok Sans 500").replace(/ \d+$/, "");
const generic = (fam) => (/Playfair|Serif|Garamond|Lora|Merriweather/i.test(fam) ? "serif" : "sans-serif");
const isReels = (A) => Object.values(A.posts).every((p) => /reel|clip|video/i.test(p.kind || ""));
const roleOf = (l) => l.role || (l.boxed ? "body-box" : "body-plain");
const geo = (l) => l.ocr || l.ink;
const ACRONYMS = new Set(["COM", "ARR", "COVID", "CEO", "MBA", "USA", "AI", "IC"]);

function blocksOf(lines) {
  const out = [];
  for (const l of lines) {
    const b = out[out.length - 1];
    const prev = b?.lines[b.lines.length - 1];
    if (b && roleOf(prev) === roleOf(l) && geo(l).y - (geo(prev).y + geo(prev).h) < geo(l).h * 1.1) b.lines.push(l);
    else out.push({ role: roleOf(l), lines: [l] });
  }
  return out;
}
/* The hook: the words on a carousel's first slide, one block a line. */
function hookOf(A, p) {
  const lines = A.fits?.[p.slides[0]]?.lines || [];
  const t = blocksOf(lines).map((b) => b.lines.map((l) => l.text).join(" ")).join("\n");
  return t || (p.caption || "").split("\n")[0];
}

function overlay(file) {
  const f = AN()?.fits?.[file];
  if (!f?.lines?.length) return "";
  const R = (1000 * f.h) / f.w;
  let k = 0;
  const d = () => `style="--d:${Math.min(0.9, 0.05 + k++ * 0.045).toFixed(2)}s"`;
  const parts = [`<rect class="veil" x="0" y="0" width="1000" height="${R}" fill="rgba(0,0,0,.22)"/>`, `<line class="g" pathLength="1" x1="500" y1="0" x2="500" y2="${R}" stroke="rgba(255,255,255,.75)" stroke-width="1" ${d()}/>`];
  const taken = [], blocks = blocksOf(f.lines);
  for (const b of blocks) {
    const boxes = b.lines.map((l) => l.box || geo(l));
    taken.push({ x: Math.min(...boxes.map((r) => r.x)) * 1000, y: Math.min(...boxes.map((r) => r.y)) * R, w: (Math.max(...boxes.map((r) => r.x + r.w)) - Math.min(...boxes.map((r) => r.x))) * 1000, h: (Math.max(...boxes.map((r) => r.y + r.h)) - Math.min(...boxes.map((r) => r.y))) * R });
  }
  for (const b of blocks) {
    const c = ROLE[b.role]?.c || "#6355ff";
    const boxes = b.lines.map((l) => l.box || geo(l));
    const x0 = Math.min(...boxes.map((r) => r.x)) * 1000 - 8, x1 = Math.max(...boxes.map((r) => r.x + r.w)) * 1000 + 8;
    const y0 = Math.min(...boxes.map((r) => r.y)) * R - 8, y1 = Math.max(...boxes.map((r) => r.y + r.h)) * R + 8;
    parts.push(`<rect class="g" pathLength="1" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="10" stroke="${c}" stroke-width="2.5" ${d()}/>`);
    for (const l of b.lines) { const g = geo(l); parts.push(`<line class="g" pathLength="1" x1="${g.x * 1000}" x2="${(g.x + g.w) * 1000}" y1="${l.baseline * R}" y2="${l.baseline * R}" stroke="${c}" stroke-width="1.5" opacity=".9" ${d()}/>`); }
    const label = `${Math.round(median(b.lines.map((l) => l.sizePx1080)))}px`;
    const w = label.length * 20 + 30, hh = 48;
    const lx = Math.min(Math.max(8, (x0 + x1) / 2 - w / 2), 992 - w);
    const hit = (y) => y < 4 || y + hh > R - 4 || taken.some((t) => lx < t.x + t.w && lx + w > t.x && y < t.y + t.h + 6 && y + hh + 6 > t.y);
    const ly = [y0 - hh - 6, y1 + 6].find((y) => !hit(y));
    if (ly != null) { taken.push({ x: lx, y: ly, w, h: hh }); parts.push(`<g class="t" ${d()}><rect x="${lx}" y="${ly}" width="${w}" height="${hh}" rx="${hh / 2}" fill="${c}"/><text class="lbl" x="${lx + w / 2}" y="${ly + 33}" fill="#fff" text-anchor="middle" style="font-size:32px">${esc(label)}</text></g>`); }
    if (b.lines.length > 1) {
      const lh = b.lines[1].lineHeight || median(b.lines.map((l) => l.lineHeight));
      const ya = b.lines[0].baseline * R, yb = b.lines[1].baseline * R, right = x1 + 70 < 1000, bx = right ? x1 + 18 : x0 - 18;
      parts.push(`<path class="g" pathLength="1" d="M${bx - 8} ${ya}H${bx}V${yb}H${bx - 8}" transform="${right ? "" : `translate(${2 * bx} 0) scale(-1 1)`}" stroke="${c}" stroke-width="2" ${d()}/>`);
      if (lh) parts.push(`<g class="t" ${d()}><text class="lbl" x="${right ? bx + 10 : bx - 10}" y="${(ya + yb) / 2 + 10}" fill="#fff" text-anchor="${right ? "start" : "end"}" style="font-size:28px;paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:6px">${lh.toFixed(2)}</text></g>`);
    }
  }
  return `<svg class="ov" viewBox="0 0 1000 ${R}" preserveAspectRatio="none" aria-hidden="true">${parts.join("")}</svg>`;
}
function setOverlay(on) { state.overlay = on; $("#ex")?.classList.toggle("analysis", on); }
const sortedPosts = (A) => Object.entries(A.posts).sort((a, b) => (b[1].date || "").localeCompare(a[1].date || ""));

function examples(A) {
  const posts = sortedPosts(A);
  const legend = Object.entries(ROLE).filter(([k]) => A.roles?.[k]).map(([, r]) => `<span><i style="background:${r.c}"></i>${r.name}</span>`).join("") + `<span><i style="background:#bbb"></i>Centre line</span>`;
  const reels = isReels(A), what = reels ? "reels" : "carousels";
  return `<h2 id="examples" data-toc>${pos()} ${what}</h2>
    <p class="sub">${pos()} ${posts.length} latest ${reels ? "reels, as key frames" : "text carousels, as posted"}. Turn on the overlay to see each text block, its size at 1080px and its line height.</p>
    <div class="bar-row"><label class="switch"><input type="checkbox" ${state.overlay ? "checked" : ""} onchange="setOverlay(this.checked)">Overlay</label><div class="legend">${legend}</div></div>
    <div id="ex" class="${state.overlay ? "analysis" : ""}">${posts.map(([id, p]) => carousel({
      kicker: `${who(cur.h)}<span>${esc(dateOf(p.date))} · ${p.slides.length} ${reels ? "frames" : "slides"}</span>`,
      actions: `<a class="btn" href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noreferrer">Instagram ↗</a>`,
      title: hookOf(A, p),
      slides: p.slides.map((f, i) => slide(EXF(f), i + 1, overlay(f), /reel|clip|video/i.test(p.kind || "") ? "tall" : "")).join(""),
      after: caption(p.caption),
    })).join("")}</div>`;
}

/* Every number in the style section comes from analysis.json: the lines read off his slides and the fonts fitted over them. */
function johnStats(A) {
  const posts = sortedPosts(A);
  const slides = posts.flatMap(([, p]) => p.slides);
  const per = slides.map((s) => A.fits?.[s]?.lines || []);
  const lines = per.flat();
  const centred = lines.filter((l) => Math.abs(geo(l).x + geo(l).w / 2 - 0.5) < 0.05).length;
  const ys = lines.map((l) => geo(l).y + geo(l).h / 2);
  const thirds = [ys.filter((y) => y < 1 / 3).length, ys.filter((y) => y >= 1 / 3 && y < 2 / 3).length, ys.filter((y) => y >= 2 / 3).length];
  const capsWords = {};
  let capsSlides = 0;
  for (const ls of per) {
    let hit = false;
    for (const l of ls) for (const w of l.text.match(/\b[A-Z]{3,}\b/g) || []) if (!ACRONYMS.has(w)) { capsWords[w] = (capsWords[w] || 0) + 1; hit = true; }
    if (hit) capsSlides++;
  }
  const fitted = lines.filter((l) => l.score >= 0.7);
  return {
    posts: posts.length, slides: slides.length, lines: lines.length, fitted: fitted.length,
    centred, thirds, capsSlides, capsWords: Object.keys(capsWords),
    wordsPerLine: median(lines.map((l) => l.text.split(/\s+/).length)),
    linesPerSlide: median(per.map((ls) => ls.length)),
    slidesPer: posts.map(([, p]) => p.slides.length),
    boxed: lines.filter((l) => l.boxed).length,
  };
}

const FIT_FACES = ["TikTok Sans", "Inter", "Figtree", "Plus Jakarta Sans", "Montserrat", "Poppins", "DM Sans", "Playfair Display"];
function roleCss(r) {
  const top = r.faces?.[0]?.[0] || "TikTok Sans 500", fam = famOf(r);
  const ws = (r.faces || []).filter(([f]) => f.replace(/ \d+$/, "") === fam).map(([f]) => +f.split(" ").pop());
  const w = ws.length > 1 && Math.max(...ws) - Math.min(...ws) === 100 ? (Math.max(...ws) + Math.min(...ws)) / 2 : +top.split(" ").pop() || 400;
  return {
    "font-family": `"${fam}", ${generic(fam)}`, "font-weight": w, "font-size": `${(r.sizeW[1] * 100).toFixed(2)}cqw`,
    "line-height": r.lineHeight ? r.lineHeight[1].toFixed(2) : null, "letter-spacing": `${r.track[1].toFixed(3)}em`,
    color: r.color, "background-color": r.box?.color || null, padding: r.box ? "var(--pad)" : null,
    "border-radius": r.box ? `${r.box.radius}em` : null, "text-shadow": r.shadow > 0 ? "0 1px 6px rgba(0,0,0,.35)" : null,
    "text-align": "center", "box-decoration-break": r.box ? "clone" : null,
  };
}
const CLEAN = (p) => state.clean?.[p]?.src || p;
/* Two lines of a role as they were written, for the small demos. */
function sampleLines(A, key) {
  for (const f of Object.values(A.fits || {})) for (const b of blocksOf(f.lines || [])) if (b.role === key && b.lines.length > 1 && b.lines.every((l) => l.text.length < 40)) return b.lines.slice(0, 2).map((l) => l.text);
  return ["The words, set the way", "they set them"];
}
const trackWord = (t) => (t < -0.01 ? "Tight" : t > 0.01 ? "Loose" : "Close to the default");

function styles(A, d) {
  const R = A.roles || {}, S = johnStats(A), me = P();
  const [bk, bb] = topRole(R, "body") || [], [, hb] = topRole(R, "heading") || [];
  const bp = R["body-plain"] || R["body-photo"];
  const [boxK, boxR] = Object.entries(R).filter(([, r]) => r.box).sort((a, b) => b[1].n - a[1].n)[0] || [];
  const wins = A.faceWins || [], totalWins = wins.reduce((n, [, c]) => n + c, 0);
  const roleN = Object.entries(R).map(([k, r]) => [k, r.n]);
  const roleTotal = roleN.reduce((n, [, c]) => n + c, 0);
  const t = d?.look?.textStyle || {}, s = d?.look?.style || {};
  const caps = S.capsWords.slice(0, 6).join(", ");
  const bandH = S.thirds.map((n) => n / S.lines);
  const lhDemo = sampleLines(A, bk), boxDemo = boxK ? sampleLines(A, boxK) : [];
  const bfam = famOf(bb);
  return `<h2 id="style" data-toc>${pos()} style, measured</h2>
    <p class="sub">Read off ${pos().toLowerCase()} ${S.slides} slides: ${S.lines} lines of text. Fonts were set over each line and scored by how much of the ink they cover. ${S.fitted} lines matched closely (overlap 0.7 or more); the type numbers come from those.</p>
    <div class="bento">
      <div class="tile s3 dark"><p class="k">Typeface <span>share of fitted lines</span></p>
        <div class="aa" style="font-family:'${esc(wins[0]?.[0] || bfam)}',${generic(wins[0]?.[0] || "")}">Aa</div><div class="big">${esc(wins[0]?.[0] || "—")}</div>
        <div class="hbars">${wins.map(([f, n], i) => `<div><span>${esc(f)}</span><i class="${i ? "dim" : ""}" style="width:${(100 * n) / wins[0][1]}%"></i><small>${n} · ${pct(n, totalWins)}</small></div>`).join("")}</div>
        ${me.tfNote ? `<p>${esc(me.tfNote)}</p>` : wins[1] && wins[1][1] > wins[0][1] * 0.6 ? `<p>No single face: ${esc(wins[0][0])} and ${esc(wins[1][0])} each carry a role of their own.</p>` : ""}</div>
      <div class="tile s3"><p class="k">Match <span>ink overlap, best font vs the slide</span></p>
        <div class="rings">${Object.entries(R).map(([k, r]) => ring(r.score, roleName(k), ROLE[k]?.c)).join("")}</div>
        <p>1.0 would be pixel-identical. Lines under 0.7 are left out of the numbers.</p></div>
      <div class="tile s2"><p class="k">Size <span>at 1080px</span></p>
        <div class="big">${num(bb?.sizePx[1] ?? 0)}<small>px body</small></div>
        <p>${bb ? `${(bb.sizeW[1] * 100).toFixed(1)}% of the width. Middle half: ${bb.sizePx[0]}–${bb.sizePx[2]}px.` : ""}${hb ? ` Headings ${hb.sizePx[1].toFixed(0)}px.` : ""}</p></div>
      <div class="tile s2"><p class="k">Line height</p>
        <div class="big">${num(bb?.lineHeight?.[1] ?? 0, 2)}</div>
        <div class="lh-demo" style="font-family:'${esc(bfam)}',${generic(bfam)};line-height:${bb?.lineHeight?.[1] ?? 1.4}">${lhDemo.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>
      <div class="tile s2"><p class="k">Letter spacing</p>
        <div class="big">${num(bb?.track[1] ?? 0, 3)}<small>em</small></div>
        <p>${bb ? trackWord(bb.track[1]) : ""}.${bp && bp !== bb ? ` On the photo: ${bp.track[1].toFixed(3)}em.` : ""}</p></div>
      <div class="tile s3"><p class="k">Where the text goes <span>${S.lines} lines</span></p>
        <div class="stack">${Object.entries(R).map(([k, r]) => `<i style="flex:${r.n};background:${ROLE[k]?.c || "#999"}"></i>`).join("")}</div>
        <div class="keys">${roleN.map(([k, n]) => `<span><i style="background:${ROLE[k]?.c || "#999"}"></i>${esc(roleName(k))} ${pct(n, roleTotal)}</span>`).join("")}</div>
        <div class="mini">${bandH.map((v, i) => `<i class="${v === Math.max(...bandH) ? "hi" : ""}" style="height:${Math.max(6, v * 100)}%" title="${["Top", "Middle", "Bottom"][i]} third: ${pct(S.thirds[i], S.lines)}"></i>`).join("")}</div>
        <p>Top, middle, bottom third: ${S.thirds.map((n) => pct(n, S.lines)).join(" · ")}. ${pct(S.centred, S.lines)} of lines are centred on the slide.</p></div>
      ${boxR ? `<div class="tile s3"><p class="k">The box <span>${esc(roleName(boxK))}</span></p>
        <div style="padding:14px 0 6px;text-align:center"><span style="font:${roleCss(boxR)["font-weight"]} 15px/${boxR.lineHeight?.[1]?.toFixed(2) || 1.4} '${esc(famOf(boxR))}',${generic(famOf(boxR))};letter-spacing:${boxR.track[1]}em;background:${esc(boxR.box.color || "#fff")};color:${esc(boxR.color || "#111")};padding:.3em .45em;border-radius:${boxR.box.radius ?? 0}em;box-shadow:0 0 0 1px #eee;box-decoration-break:clone;-webkit-box-decoration-break:clone">${boxDemo.map(esc).join("<br>")}</span></div>
        <dl class="kv"><dt>Fill</dt><dd>${sw(boxR.box.color)}</dd><dt>Text</dt><dd>${sw(boxR.color)}</dd><dt>Corners</dt><dd>${boxR.box.radius}em</dd><dt>Padding</dt><dd>${boxR.box.padY}em × ${boxR.box.padX}em (ink to edge)</dd>${bp ? `<dt>On the photo</dt><dd>${sw(bp.color)}${bp.shadow > 0 ? " with a soft shadow" : ""}</dd>` : ""}</dl></div>`
      : `<div class="tile s3"><p class="k">Colours <span>by role</span></p>
        <dl class="kv">${Object.entries(R).map(([k, r]) => `<dt>${esc(roleName(k))}</dt><dd>${sw(r.color)}${r.shadow > 0 ? " · soft shadow" : ""}</dd>`).join("")}</dl>
        <p>No text sits in a box.</p></div>`}
      <div class="tile s2"><p class="k">Rhythm</p>
        <div class="big">${num(S.wordsPerLine)}<small>words a line</small></div>
        <p>${S.linesPerSlide} lines a slide (median). ${isReels(A) ? "Reels" : "Carousels"} of ${S.slidesPer.join(", ")} ${isReels(A) ? "frames" : "slides"}.</p></div>
      <div class="tile s2"><p class="k">Capitals for stress</p>
        <div class="big">${num(S.capsSlides)}<small>of ${S.slides} slides</small></div>
        <p>${caps ? `${esc(caps)}.` : "No words set in capitals."}${me.capsNote ? ` ${esc(me.capsNote)}` : ""}</p></div>
      <div class="tile s2"><p class="k">Boxed lines</p>
        <div class="big">${num((100 * S.boxed) / S.lines, 0, "%")}</div>
        <p>${S.boxed} of ${S.lines} lines sit in a box. The rest sit on the photo or a plain page.</p></div>
      ${me.habits ? `<div class="tile s6"><p class="k">Habits</p><ul class="motifs">${me.habits.map(([b, x]) => `<li><b>${esc(b)}</b>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    </div>
    <h3 id="fitter" data-toc data-l2>Fit it yourself</h3>
    <p class="note">${pos()} slide with the same words typed over it. Change the font or its settings and watch the overlap score.</p>
    ${fitterHtml(A)}
    ${d?.look ? `<h3 id="saved" data-toc data-l2>Assembly's saved look against the measurement</h3>
    <table class="t"><tr><th></th><th>Saved look</th><th>Measured</th></tr>
      <tr><td>Face</td><td>${esc(`${t.font?.family || t.fontFamily || "—"} ${t.font?.weight || ""}`)}</td><td>${bb ? esc(`${bfam} ${roleCss(bb)["font-weight"]}`) : "—"}</td></tr>
      <tr><td>Heading size</td><td>${s.size ? `${(s.size * 1080).toFixed(0)}px` : "—"}</td><td>${hb ? `${hb.sizePx[1].toFixed(0)}px` : "—"}</td></tr>
      <tr><td>Body size</td><td>${t.size ? `${(t.size * 1080).toFixed(0)}px` : "—"}</td><td>${bb ? `${bb.sizePx[1].toFixed(0)}px` : "—"}</td></tr>
      <tr><td>Line height</td><td>${t.lineHeight ?? "—"}</td><td>${bb?.lineHeight ? bb.lineHeight[1].toFixed(2) : "—"}</td></tr>
      <tr><td>Letter spacing</td><td>${t.letterSpacing ?? "—"}em</td><td>${bb ? bb.track[1].toFixed(3) : "—"}em</td></tr>
      <tr><td>Box corner</td><td>${t.boxRadius ?? "—"}em</td><td>${boxR ? boxR.box.radius : "—"}em</td></tr></table>` : ""}
    ${styleCard(A, S)}`;
}

/* The slide drawn live in the style card: a hand-picked one for John, otherwise the slide whose blocks cover the most roles. */
function specSlide(A) {
  const me = P();
  if (me.spec) return { bg: CLEAN(EXF(me.spec)), blocks: null, file: me.spec };
  let best = null;
  for (const [file, f] of Object.entries(A.fits || {})) {
    const bs = blocksOf(f.lines || []), chars = bs.reduce((n, b) => n + b.lines.reduce((m, l) => m + l.text.length, 0), 0);
    if (!bs.length || bs.length > 4 || chars > 180) continue;
    const score = new Set(bs.map((b) => b.role)).size * 10 + Math.min(chars, 120) / 12 + bs.reduce((n, b) => n + Math.min(...b.lines.map((l) => l.score || 0)), 0);
    if (!best || score > best.score) best = { file, bs, score };
  }
  if (!best) return null;
  return { bg: `${cur.h}/exact/plates/${best.file.replace(/\.(png|jpe?g)$/, ".jpg")}`, blocks: best.bs, file: best.file };
}

function styleCard(A, S) {
  const R = A.roles || {}, me = P();
  const [, bb] = topRole(R, "body") || [], [, hb] = topRole(R, "heading") || [];
  const [boxK, boxR] = Object.entries(R).filter(([, r]) => r.box).sort((a, b) => b[1].n - a[1].n)[0] || [];
  const wins = A.faceWins || [], total = wins.reduce((n, [, c]) => n + c, 0);
  const third = ["top", "middle", "bottom"][S.thirds.indexOf(Math.max(...S.thirds))];
  const [mainK] = Object.entries(R).sort((a, b) => b[1].n - a[1].n)[0] || [];
  const lede = me.lede || `${wins[0] ? `${wins[0][0]} on ${pct(wins[0][1], total)} of the lines that matched` : "Fonts not matched yet"}${wins[1] ? `, then ${wins[1][0]}` : ""}.${mainK ? ` Most of the text is ${roleName(mainK).toLowerCase()}, ${pct(S.centred, S.lines)} of it centred, most often in the ${third} third.` : ""}`;
  const spec = specSlide(A);
  state.spec = spec;
  return `<section class="card-style">
      <div><h2 id="the-style" data-toc>The @${esc(cur.h)} Style</h2>
        <p class="lede">${esc(lede)}</p>
        <dl>
          <dt>Font</dt><dd>${wins[0] ? `${esc(wins[0][0])} · ${pct(wins[0][1], total)} of fitted lines` : "—"}</dd>
          <dt>Body</dt><dd>${bb ? `${esc(famOf(bb))} · ${bb.sizePx[1].toFixed(0)}px at 1080${bb.lineHeight ? ` · line height ${bb.lineHeight[1].toFixed(2)}` : ""} · ${bb.track[1].toFixed(3)}em` : "—"}</dd>
          <dt>Heading</dt><dd>${hb ? `${esc(famOf(hb))} · ${hb.sizePx[1].toFixed(0)}px` : "—"}</dd>
          <dt>Box</dt><dd>${boxR ? `${sw(boxR.box.color)} · ${boxR.box.radius}em corners · ${esc(roleName(boxK).toLowerCase())}` : "None"}</dd>
          <dt>Layout</dt><dd>${pct(S.centred, S.lines)} of lines centred · ${pct(Math.max(...S.thirds), S.lines)} in the ${third} third</dd>
          <dt>Rhythm</dt><dd>${S.wordsPerLine} words a line · ${S.linesPerSlide} lines a slide · ${Math.min(...S.slidesPer)}–${Math.max(...S.slidesPer)} ${isReels(A) ? "frames" : "slides"}</dd>
          <dt>Stress</dt><dd>Capitals on ${S.capsSlides} of ${S.slides} slides</dd>
        </dl></div>
      ${spec ? `<div class="slide" id="jspec" style="background-image:url('${esc(src(spec.bg))}');justify-content:${spec.blocks ? justifyOf(spec.blocks) : "flex-start"};gap:4cqw;padding:8% 6%"></div>` : ""}
    </section>
    ${spec ? `<p class="note">The slide is drawn live with the measured CSS over ${pos().toLowerCase()} photo, with ${pos().toLowerCase()} words removed from it first.</p>` : ""}`;
}
const justifyOf = (bs) => { const y = median(bs.flatMap((b) => b.lines.map((l) => geo(l).y))); return y < 0.38 ? "flex-start" : y > 0.62 ? "flex-end" : "center"; };

/* CSS padding is measured from the font's content box, theirs from the ink: take the difference once the font is in. */
async function fixPadding() {
  const R = AN()?.roles || {};
  for (const [, r] of Object.entries(R)) {
    if (!r.box) continue;
    const rules = roleCss(r), f = `${rules["font-weight"]} 100px ${rules["font-family"]}`;
    await document.fonts.load(f).catch(() => {});
    const g = document.createElement("canvas").getContext("2d");
    g.font = f;
    const m = g.measureText("Hdgy");
    const content = (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 100, ink = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100;
    r.cssPad = `${Math.max(0, r.box.padY - (content - ink) / 2).toFixed(2)}em ${Math.max(0, r.box.padX - 0.03).toFixed(2)}em`;
  }
  const spec = $("#jspec");
  if (!spec) return;
  const inline = (k) => { const r = R[k]; if (!r) return ""; return Object.entries(roleCss(r)).filter(([, v]) => v != null).map(([p, v]) => `${p}:${p === "padding" ? r.cssPad : v}`).join(";"); };
  const bs = state.spec?.blocks;
  spec.innerHTML = bs
    ? bs.map((b) => `<div style="text-align:center;${R[b.role]?.box ? "line-height:0" : ""}"><span style="${esc(inline(b.role))}">${b.lines.map((l) => esc(l.text)).join("<br>")}</span></div>`).join("")
    : `<div style="text-align:center"><span style="${esc(inline("heading-box"))}">4. Be hyper-obsessed</span></div><div style="text-align:center;line-height:0"><span style="${esc(inline("body-box"))}">If you study all the greats (Kobe, Steve Jobs,<br>Oprah), you realize that they're all beyond<br>obsessive about their craft.</span></div>`;
  gsap.from($$("span", spec), { opacity: 0, y: 10, duration: T(0.6), ease: "expo.out", stagger: T(0.08) });
}

/* The font fitter */
const FIT = () => ((state.fits ??= {})[cur.h]);
function fitterHtml(A) {
  const files = Object.values(A.posts).flatMap((p) => p.slides).filter((f) => A.fits[f]?.lines?.length);
  if (!files.length) return `<p class="empty">No slide with fitted text.</p>`;
  state.fits ??= {};
  state.fits[cur.h] ??= { file: files.includes(P().fit) ? P().fit : files[0], role: "body", mode: "tint", alpha: 0.7 };
  const Fi = FIT();
  const knob = (id, label, min, max, step) => `<label>${label}<b id="v-${id}"></b><input type="range" id="k-${id}" min="${min}" max="${max}" step="${step}" oninput="fitSet('${id}', +this.value)"></label>`;
  return `<div class="thumbs">${files.map((f) => `<img src="${esc(src(EXF(f)))}" data-f="${esc(f)}" class="${f === Fi.file ? "on" : ""}" onclick="fitPick('${esc(f)}')" alt="">`).join("")}</div>
    <div class="fitter"><canvas id="fitc"></canvas>
    <div class="knobs">
      <div><span class="note" style="margin:0">Overlap with ${pos().toLowerCase()} ink (1 = exact)</span><div class="score" id="fit-score">…</div></div>
      <div class="seg" id="fit-role"><button type="button" onclick="fitRole('heading')">Heading</button><button type="button" onclick="fitRole('body')">Body</button></div>
      <label>Font<select id="k-face" onchange="fitSet('face', this.value)">${FIT_FACES.map((f) => `<option>${esc(f)}</option>`).join("")}</select></label>
      ${knob("weight", "Weight", 300, 800, 10)}${knob("size", "Size (px at 1080)", 14, 120, 0.5)}${knob("track", "Letter spacing (em)", -0.08, 0.06, 0.002)}${knob("lh", "Line height", 0.8, 1.8, 0.005)}
      <div class="seg" id="fit-mode"><button type="button" onclick="fitMode('tint')">Tint</button><button type="button" onclick="fitMode('outline')">Outline</button><button type="button" onclick="fitMode('off')">${pos()} only</button></div>
      ${knob("alpha", "Overlay strength", 0.1, 1, 0.05)}
      <button class="btn" type="button" onclick="fitPick(FIT().file)">Reset to measured</button>
    </div></div>`;
}
const fitKey = (l) => roleOf(l).split("-")[0];
function fitDefaults(file) {
  const lines = AN().fits[file].lines, out = {};
  for (const key of ["heading", "body"]) {
    const ls = lines.filter((l) => fitKey(l) === key);
    if (!ls.length) continue;
    const good = ls.filter((l) => l.score >= 0.7), use = good.length ? good : ls, faces = {};
    for (const l of use) faces[l.face] = (faces[l.face] || 0) + 1;
    const face = Object.entries(faces).sort((a, b) => b[1] - a[1])[0]?.[0];
    out[key] = { face: FIT_FACES.includes(face) ? face : "TikTok Sans", weight: median(use.map((l) => l.weight)) || 500, size: median(use.map((l) => l.sizePx1080)), track: median(use.map((l) => l.track)) ?? -0.02, lh: median(ls.map((l) => l.lineHeight)) || 1.43 };
  }
  return out;
}
const fitImg = {};
async function fitPick(file) {
  const Fi = FIT(), key = `${cur.h}/${file}`;
  Fi.file = file; Fi.p = fitDefaults(file);
  if (!Fi.p[Fi.role]) Fi.role = Object.keys(Fi.p)[0];
  $$(".thumbs img").forEach((el) => el.classList.toggle("on", el.dataset.f === file));
  if (!fitImg[key]) {
    const im = new Image(); im.src = src(EXF(file)); await im.decode();
    const c = new OffscreenCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    fitImg[key] = { im, px: g.getImageData(0, 0, c.width, c.height).data, W: c.width, H: c.height };
  }
  fitUi(); fitDraw();
}
function fitUi() {
  const Fi = FIT(), p = Fi.p[Fi.role];
  $$("#fit-role button").forEach((b) => { const k = b.textContent.toLowerCase(); b.classList.toggle("on", k === Fi.role); b.disabled = !Fi.p[k]; b.style.opacity = b.disabled ? 0.35 : 1; });
  $$("#fit-mode button").forEach((b, i) => b.classList.toggle("on", ["tint", "outline", "off"][i] === Fi.mode));
  $$(".seg").forEach((s) => segMove(s));
  const set = (id, v, txt) => { const k = $(`#k-${id}`); if (k) k.value = v; const o = $(`#v-${id}`); if (o) o.textContent = txt; };
  $("#k-face").value = p.face;
  set("weight", p.weight, p.weight); set("size", p.size, `${(+p.size).toFixed(1)}px`); set("track", p.track, `${(+p.track).toFixed(3)}em`); set("lh", p.lh, (+p.lh).toFixed(3)); set("alpha", Fi.alpha, `${Math.round(Fi.alpha * 100)}%`);
}
function fitSet(k, v) { const Fi = FIT(); if (k === "alpha") Fi.alpha = v; else Fi.p[Fi.role][k] = v; fitUi(); fitDraw(); }
function fitRole(r) { if (FIT().p[r]) { FIT().role = r; fitUi(); } }
function fitMode(m) { FIT().mode = m; fitUi(); fitDraw(); }
let fitQueued = false;
function fitDraw() {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(async () => {
    fitQueued = false;
    const Fi = FIT(), S = Fi && fitImg[`${cur.h}/${Fi.file}`], cv = $("#fitc");
    if (!S || !cv) return;
    for (const p of Object.values(Fi.p)) await document.fonts.load(`${p.weight} 40px "${p.face}"`).catch(() => {});
    cv.width = S.W; cv.height = S.H;
    const g = cv.getContext("2d");
    g.drawImage(S.im, 0, 0);
    const placed = [];
    for (const b of blocksOf(AN().fits[Fi.file].lines)) {
      const p = Fi.p[fitKey(b.lines[0])], size = (p.size * S.W) / 1080;
      b.lines.forEach((l, i) => { const r = l.score >= 0.6 ? l.ink : geo(l); placed.push({ l, p, size, x: (r.x + r.w / 2) * S.W, y: b.lines[0].baseline * S.H + i * p.lh * size }); });
    }
    const font = (q) => `${q.p.weight} ${q.size}px "${q.p.face}"`;
    const inkX = (ctx, q) => { ctx.textAlign = "left"; const m = ctx.measureText(q.l.text); return q.x - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2; };
    if (Fi.mode !== "off") for (const q of placed) {
      g.font = font(q); g.letterSpacing = `${q.p.track * q.size}px`;
      const x = inkX(g, q);
      if (Fi.mode === "tint") { g.fillStyle = `rgba(255,0,110,${Fi.alpha})`; g.fillText(q.l.text, x, q.y); }
      else { g.strokeStyle = `rgba(255,0,110,${Math.max(0.4, Fi.alpha)})`; g.lineWidth = Math.max(1, q.size / 40); g.strokeText(q.l.text, x, q.y); }
    }
    const lum = (i) => 0.2126 * S.px[i] + 0.7152 * S.px[i + 1] + 0.0722 * S.px[i + 2];
    let sum = 0, n = 0;
    for (const q of placed) {
      if (fitKey(q.l) !== Fi.role) continue;
      const o = geo(q.l), pad = o.h * S.H * 0.3;
      const x0 = Math.max(0, Math.floor(o.x * S.W - pad)), y0 = Math.max(0, Math.floor(o.y * S.H - pad));
      const w = Math.min(S.W - x0, Math.ceil(o.w * S.W + 2 * pad)), h = Math.min(S.H - y0, Math.ceil(o.h * S.H + 2 * pad));
      if (w <= 0 || h <= 0) continue;
      const c = new OffscreenCanvas(w, h), cg = c.getContext("2d", { willReadFrequently: true });
      cg.font = font(q); cg.letterSpacing = `${q.p.track * q.size}px`; cg.fillStyle = "#000";
      cg.fillText(q.l.text, inkX(cg, q) - x0, q.y - y0);
      const a = cg.getImageData(0, 0, w, h).data;
      // Dark ink on a box or a light page; light ink on a photo or a dark page.
      const dark = q.l.darkInk ?? q.l.boxed;
      let both = 0, either = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = ((y0 + y) * S.W + x0 + x) * 4, L = lum(i);
        const his = dark ? L < 120 : L > 222 && Math.max(S.px[i], S.px[i + 1], S.px[i + 2]) - Math.min(S.px[i], S.px[i + 1], S.px[i + 2]) < 40;
        const ours = a[(y * w + x) * 4 + 3] > 110;
        if (his && ours) both++; if (his || ours) either++;
      }
      if (either) { sum += both / either; n++; }
    }
    const el = $("#fit-score");
    if (el) el.textContent = n ? (sum / n).toFixed(2) : "—";
  });
}

/* The photo library a creator's generations were picked from (_gens/state.json libraries). */
function genLibrary(h) {
  const l = state.gens?.libraries?.[h];
  if (!l?.photos) return "";
  const n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
  const from = l.cleaned ? `: ${n(l.cleaned, "photo")} from ${h === "jayhoovy" ? "his" : "their"} posts with the text removed${l.photos > l.cleaned ? `, and ${n(l.photos - l.cleaned, "other")}` : ""}` : "";
  return `<p class="note">Picked from a library of ${n(l.photos, "photo")}${from}.</p>`;
}

/* Generations: carousels Assembly wrote from a prompt, through the real chat pipeline. */
function generations(A, d) {
  const h = cur.h, gens = (state.gens?.jobs || []).filter((j) => j.handle === h && (!j.status || j.status === "done"));
  // John's first three runs came from the old pipeline; once new runs exist they replace them.
  const fromPrompt = h !== "jayhoovy" || gens.length ? "" : (d?.generated || []).map((g, i) => {
    const r = d.real?.[i], full = r && A.posts[r.post];
    const his = full ? full.slides.map((f) => EXF(f)) : r?.slides || [];
    const actions = [
      g.captions?.length ? modalBtn("Slide text", "Slide text Stanley wrote", `<ol>${g.captions.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>`) : "",
      g.context ? modalBtn("Instructions", "Instructions sent with the prompt", `<pre>${esc(g.context)}</pre>`) : "",
      his.length ? modalBtn("His post on this", r?.title || "His carousel", `<div class="rail" data-group>${his.map((x, k) => slide(x, k + 1)).join("")}</div>`) : "",
    ].join("");
    return carousel({ kicker: `${who("stanley", "Assembly")}<span>${g.slides.length} slides · ${g.seconds}s</span>`, actions, title: g.captions?.[0] || cap1(g.prompt), prompt: g.prompt, slides: g.slides.map((x, k) => slide(x, k + 1)).join("") });
  }).join("");
  const queued = gens.map((j) => carousel({ kicker: `${who("stanley", "Assembly")}<span>${j.slides.length} slides · ${j.seconds}s</span>`, actions: j.reply ? modalBtn("Stanley's reply", "What Stanley said", `<p>${esc(j.reply)}</p>`) : "", title: (j.texts || []).find(Boolean)?.split("\n")[0] || cap1(j.prompt), prompt: j.prompt, slides: j.slides.map((f, k) => slide(`${j.handle}/gens/${j.id}/${f}`, k + 1)).join("") })).join("");
  const exact = sortedPosts(A).map(([id, p]) => {
    const rows = A.exact?.[id] || [];
    if (!rows.length) return "";
    const lanes = `<div class="lane">${who(h, "theirs")}</div><div class="lane">${who("stanley", "redraw")}</div>`;
    const cols = rows.map((r, i) => `${slide(r.his, i + 1)}${r.ours ? slide(r.ours, i + 1) : `<figure class="sl blank">No text</figure>`}`).join("");
    return `<article class="car" data-group><div class="car-k"><span>${esc(dateOf(p.date))} · ${rows.length} slides</span></div><h3 class="car-t sm">${esc(hookOf(A, p))}</h3><div class="par">${lanes}${cols}</div></article>`;
  }).join("");
  return `${study(h)}<h2 id="generations" data-toc>Generations</h2>
    <p class="sub">New carousels typed into Assembly as prompts, the way ${h === "jayhoovy" ? "he" : "they"} would ask. Stanley wrote the words, picked the photos and set them in this look.</p>${genLibrary(h)}
    ${fromPrompt}${queued}${fromPrompt || queued ? "" : `<p class="empty">None finished yet: the queue is still running on the sandbox.</p>`}
    ${exact ? `<h3 id="redraws" data-toc data-l2>Redraws of ${pos().toLowerCase()} slides</h3>
    <p class="note">A check on the renderer, not a generation: ${pos().toLowerCase()} own words drawn by Assembly at the measured sizes, over the photo with the text painted out.</p>
    ${exact}` : ""}`;
}

/* The studies are Markdown written by the model, so raw HTML in them is shown as text, never run. */
const md = (text) => marked.parse(String(text).replace(/</g, "&lt;"));

/* The format Stanley writes in for them, and the close reading it came from. */
function study(h) {
  const s = state.studies?.[h];
  if (!s) return "";
  const f = s.format, r = (x) => (x ? (x[0] === x[1] ? `${x[0]}` : `${x[0]}–${x[1]}`) : "—");
  const shape = f ? `<dl class="fmt">
      <dt>Slides</dt><dd>${r(f.slides)}</dd>
      <dt>Cover</dt><dd>a ${r(f.cover?.hookWords)} word hook, then ${r(f.cover?.lines)} short line${f.cover?.lines?.[1] === 1 ? "" : "s"}</dd>
      <dt>Headline</dt><dd>${f.headline ? `${r(f.headline.words)} words${f.headline.numbered ? ", numbered" : ""}` : "none"}</dd>
      <dt>Points</dt><dd>${r(f.points?.count)} a slide, ${r(f.points?.words)} words each, ${f.points?.boxed ? "in a box" : "on the photo"}</dd>
      <dt>Placement</dt><dd>${esc({ around: "headline at the top, points in the photo's empty areas", top: "together at the top", bottom: "together at the bottom", quiet: "together where the photo is quietest" }[f.place] || f.place)}</dd>
      <dt>Close</dt><dd>${r(f.close?.lines)} line${f.close?.lines?.[1] === 1 ? "" : "s"}${f.close?.ask ? `, ending “${esc(f.close.ask)}”` : ""}</dd>
    </dl>${f.notes?.length ? `<ul class="fmt-notes">${f.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}` : "";
  return `<h2 id="study" data-toc>The format Stanley writes in</h2>
    <p class="sub">A close reading of every slide, by the strongest model we have (Fable): voice, structure, type, colour and where the words sit. The format below is what Assembly was given for the generations that follow.</p>
    ${shape}${modalBtn("Read the full study", `@${h}: the full study`, `<div class="md">${md(s.md)}</div>`)}`;
}

function stanleyRead(r) {
  if (!r?.posts?.length) return "";
  const said = (f) => { const t = f?.title || {}; return [t.face && `${t.face}${t.bold ? " bold" : ""}`, t.backdrop && t.backdrop !== "none" && `${t.backdrop} box`, t.align, ...(f?.habits || []).slice(0, 1)].filter(Boolean).join(" · "); };
  return `<h2 id="read" data-toc>What Stanley reads from his posts</h2>
    <div class="lib-grid" data-group>${r.posts.map((p) => `<figure>${p.images?.[0] ? slide(p.images[0]) : ""}<figcaption>${esc(said(p.finding))}</figcaption></figure>`).join("")}</div>`;
}

/* One creator's deep tab. d: what the study wrote about them (John's data.json, or the account's manifest entry). */
function deepView(h, d) {
  cur = { h };
  const A = AN();
  if (!A) return `<h1>${esc(nameOf(h))}</h1><p class="empty">Loading…</p>`;
  const S = johnStats(A), me = P(h), reels = isReels(A);
  const bio = me.bio || (d?.summary ? `${esc(d.summary.split(/(?<=[.;])\s/)[0])} ${modalBtn("More", `@${h}`, `<p>${esc(d.summary)}</p>`)}` : "");
  return `<div class="head">${state.avatars?.[h] ? `<img class="av" src="${esc(src(EXF("avatar.png", h)))}" alt="">` : avTxt(h)}<div><h1>${esc(nameOf(h))}</h1><p><a href="https://www.instagram.com/${esc(h)}/" target="_blank" rel="noreferrer">@${esc(h)}</a>${me.bio ? ` · ${esc(me.bio)}` : ""} · ${S.posts} ${reels ? "reels" : "carousels"}, ${S.slides} ${reels ? "frames" : "slides"} studied</p></div></div>
    ${!me.bio && bio ? `<p class="sub" style="margin-top:12px">${bio}</p>` : ""}
    ${examples(A)}${styles(A, d)}${generations(A, d)}${h === "jayhoovy" ? stanleyRead(state.read) : ""}${library(h)}`;
}
const john = (d) => deepView("jayhoovy", d);
let fitFontsLinked = false;
function afterDeep() {
  if (!fitFontsLinked) {
    fitFontsLinked = true;
    for (const f of FIT_FACES.filter((f) => f !== "TikTok Sans")) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, "+")}:wght@${f === "Poppins" ? "300;400;500;600;700;800" : f === "Plus Jakarta Sans" ? "200..800" : f === "Figtree" ? "300..900" : f === "Playfair Display" ? "400..900" : "100..900"}&display=swap`;
      document.head.appendChild(l);
    }
  }
  fixPadding();
  if ($("#fitc") && FIT()) fitPick(FIT().file);
}
const afterJohn = afterDeep;
