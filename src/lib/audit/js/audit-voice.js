/* Voice (voice.json): how they write, judged in layers, and the little things it noticed. Read from the private store at runtime; nothing of theirs is in this repo. */

/* voice.json is asked for once per creator; when it lands, each part of the page drawn from it is drawn again where it stands. */
function voiceLoad(h) {
  if (h in (state.voice ??= {})) return;
  state.voice[h] = undefined;
  getJson(`${h}/voice.json`).then((v) => {
    state.voice[h] = v;
    const redraw = { little: littleView, voice: voiceView, cloud: cloudView };
    for (const el of $$("[data-voice]")) if (el.dataset.h === h) el.outerHTML = thumbify(redraw[el.dataset.voice](h));
    if (cur?.h === h && state.view === "analysis") cloudMount(h);
  });
}

const vAt = (h, kind) => `data-voice="${kind}" data-h="${esc(h)}"`;
const vHolds = (x) => (x ? `${x.n} of ${x.of} ${x.unit}` : "");
const vModel = (m) => ({ "claude-opus-5.5": "Claude Opus", "gpt-5.5": "GPT-5.5", "gemini-3.1-pro-preview": "Gemini Pro", "claude-sonnet-5.5": "Claude Sonnet", "gpt-5.4": "GPT-5.4" })[String(m).split("/").pop()] || String(m).split("/").pop();
const vQuote = (e) => `<li><q>${esc(e.quote)}</q><small>${e.source === "caption" ? "caption" : e.source === "card" ? "their card" : `slide${e.slide ? ` ${e.slide}` : ""}`} · <a href="https://www.instagram.com/p/${esc(e.carousel)}/" target="_blank" rel="noreferrer">${esc(e.carousel)}</a></small></li>`;
const vQuotes = (ev) => (ev?.length ? `<ul class="v-q">${ev.map(vQuote).join("")}</ul>` : "");
const vRange = (d) => (!d ? "—" : d.p25 === d.p75 ? `${d.median}` : `${Math.round(d.p25)}–${Math.round(d.p75)}`);

/* The little things, as a bento: each tile shows the slides it was drawn from and opens to its evidence.
   Tiles come in blocks that fill the four columns exactly (a big one beside two tall ones, then two wide, then
   the first block mirrored), so the grid stays tidy however many there are; a short last block widens to fill its row. */
const LT_KIND = { habit: "Habit", effort: "Effort", change: "Over time", goal: "Inferred", word: "Words" };
const LT_BLOCKS = [["xl", "tall", "tall"], ["wide", "wide"], ["tall", "tall", "xl"], ["wide", "wide"]];
const LT_PICS = { xl: 3, tall: 1, wide: 1, full: 2 };
/* The pictures a little thing points at: its slides ("<post>#<n>"), then the covers of its carousels. */
function ltPics(h, t) {
  const posts = state.deep?.[h]?.posts || {};
  const at = (ref) => { const [id, n] = String(ref).split("#"); return posts[id]?.slides?.[(+n || 1) - 1]; };
  const files = [...(t.slides || []).map(at), ...(t.carousels || []).map((id) => posts[id]?.slides?.[0])].filter(Boolean);
  return [...new Set(files)].map((f) => EXF(f, h));
}
/* Each little thing with its tile size. In a block, the big tile goes to the one with the most pictures. */
function ltSizes(items) {
  const out = [];
  for (let i = 0, b = 0; i < items.length; b++) {
    const block = LT_BLOCKS[b % LT_BLOCKS.length], left = items.length - i;
    const sizes = left >= block.length ? block : left === 1 ? ["full"] : ["wide", "wide"];
    const group = items.slice(i, i + sizes.length);
    const xl = sizes.indexOf("xl");
    if (xl >= 0) {
      const best = group.reduce((m, t) => (t.pics.length > m.pics.length ? t : m), group[0]);
      const rest = group.filter((t) => t !== best);
      rest.splice(xl, 0, best);
      group.splice(0, group.length, ...rest);
    }
    group.forEach((t, k) => out.push([t, sizes[k]]));
    i += sizes.length;
  }
  return out;
}
function littleView(h) {
  const v = state.voice?.[h];
  if (v === undefined) return `<div ${vAt(h, "little")}><p class="empty">Loading…</p></div>`;
  const items = (v?.littleThings || []).map((t, i) => ({ ...t, i, pics: ltPics(h, t) }));
  if (!items.length) return `<div ${vAt(h, "little")}><p class="empty">${v ? "Too few carousels to say." : "Not studied yet."}</p></div>`;
  return `<div ${vAt(h, "little")} class="ltb-w"><div class="ltb">${ltSizes(items).map(([t, size]) => {
    const pics = t.pics.slice(0, LT_PICS[size]);
    return `<button type="button" class="ltb-t ltb-${size}${pics.length ? "" : " bare"}" data-lt="${t.i}">
      ${pics.length ? `<span class="ltb-p">${pics.map((p) => `<img loading="lazy" src="${esc(src(p))}" alt="">`).join("")}</span>` : ""}
      <span class="ltb-b"><span class="ltb-k${t.inference ? " inf" : ""}">${esc(LT_KIND[t.kind] || "Habit")}</span>
      <span class="ltb-x">${esc(t.text)}</span>${t.holds ? `<span class="ltb-h">${esc(vHolds(t.holds))}</span>` : ""}</span></button>`;
  }).join("")}</div></div>`;
}
/* A tile opens to what it rests on: every slide it points at, the quote, the detail, and who saw it and who checked. */
function ltOpen(tile) {
  const h = cur.h, t = state.voice?.[h]?.littleThings?.[+tile.dataset.lt];
  if (!t) return;
  const pics = ltPics(h, t);
  modal(LT_KIND[t.kind] || "Habit", `<div class="lt-mb">
    <p class="lt-mx">${esc(t.text)}</p>
    ${pics.length ? `<div class="rail lt-mr" data-group>${pics.map((p) => slide(p)).join("")}</div>` : ""}
    ${t.quote ? vQuotes([t.quote]) : ""}
    ${t.detail ? `<p>${esc(t.detail)}</p>` : ""}
    <p class="lt-m">${t.holds ? `${esc(vHolds(t.holds))} · ` : ""}${(t.carousels || []).map((id) => `<a href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noreferrer">${esc(id)}</a>`).join(" ")}</p>
    <p class="lt-m">Seen by ${esc(vModel(t.by))}; ${esc(vModel(t.check?.model))} ${t.check?.verdict === "supported" ? "agreed" : "agreed in part"}${t.check?.note ? `: ${esc(t.check.note)}` : ""}</p></div>`, tile, "wide lt-modal");
}
document.addEventListener("click", (e) => {
  const tile = e.target.closest(".ltb [data-lt]");
  if (tile) ltOpen(tile);
});

function voiceView(h) {
  const v = state.voice?.[h];
  if (v === undefined) return `<div ${vAt(h, "voice")}><p class="empty">Loading…</p></div>`;
  if (!v) return `<div ${vAt(h, "voice")}><p class="empty">Not studied yet.</p></div>`;
  const s = v.sample, R = v.slides?.roles, B = v.brief;
  const per = R && s.wordedSlides ? [["Cover", R.cover], ["Middle", R.body], ["Last", R.close]].filter(([, r]) => r.slides) : [];
  const dims = (list, title) => (list?.length ? `<h3>${title}</h3><div class="v-dims">${list.map(dimRow).join("")}</div>` : "");
  const pats = (area) => (v.voice?.patterns || []).filter((p) => (area === "captions" ? p.area === "captions" : p.area !== "captions"));
  const patList = (list) => (list.length ? `<ul class="v-pat">${list.map((p) => `<li${p.thin ? ' class="thin"' : ""}><details><summary>${esc(p.claim)}<small>${vHolds(p.holds)}${p.models?.length ? ` · ${plural(p.models.length, "model")}` : ""}</small></summary>${vQuotes(p.evidence)}</details></li>`).join("")}</ul>` : "");
  const rules = (list) => `<ul class="v-rules">${list.map((r) => `<li><details><summary>${esc(r.rule)}${r.holds ? `<small>${vHolds(r.holds)}</small>` : ""}</summary>${vQuotes(r.evidence)}</details></li>`).join("")}</ul>`;
  const sig = v.signature;
  return `<div ${vAt(h, "voice")} class="voice">
    <p class="v-sample"><b class="v-lv lv-${esc(s.level)}">${esc({ deep: "Deep", usable: "Usable", thin: "Thin", none: "None" }[s.level] || s.level)}</b>${plural(s.carousels, "carousel")} · ${plural(s.slides, "slide")} · ${s.wordedSlides} with their words · ${plural(s.captions, "caption")}${s.from ? ` · ${esc(dateOf(s.from))} to ${esc(dateOf(s.to))}` : ""}</p>
    ${s.notes?.length ? `<ul class="v-notes">${s.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    ${B?.summary ? `<p class="v-sum">${esc(B.summary)}</p>` : ""}
    ${per.length ? `<dl class="v-per">${per.map(([k, r]) => `<dt>${k}</dt><dd>${vRange(r.slideWords)}<small>words</small> ${vRange(r.slideLines)}<small>lines${r.slides < 3 ? `, from ${plural(r.slides, "slide")}` : ""}</small></dd>`).join("")}<dt>Slides</dt><dd>${vRange(v.slides.perCarousel.slides)}<small>a carousel</small></dd></dl>` : ""}
    ${B ? `<div class="v-brief">
      ${B.do?.length ? `<div><h3>Do</h3>${rules(B.do)}</div>` : ""}
      ${B.dont?.length ? `<div><h3>Never</h3>${rules(B.dont)}</div>` : ""}
      ${B.caption?.length ? `<div><h3>Captions</h3>${rules(B.caption)}</div>` : ""}
    </div>` : ""}
    ${sig?.slides?.words?.length || sig?.formulas?.length ? `<h3>Their words</h3><div class="v-words">
      ${sig.slides.words.slice(0, 14).map((w) => `<span title="${w.count} times in ${plural(w.carousels, "carousel")}">${esc(w.term)}<small>${w.count}</small></span>`).join("")}
      ${sig.formulas.slice(0, 6).map((f) => `<span class="f" title="${plural(f.carousels, "carousel")}">${esc(f.phrase)}<small>${f.carousels}</small></span>`).join("")}</div>` : ""}
    ${v.series?.length ? `<h3>By series</h3><div class="v-series">${v.series.map((x) => seriesRow(x)).join("")}</div>` : ""}
    ${dims(v.voice?.slides, "On the slides")}
    ${patList(pats("slides"))}
    ${dims(v.voice?.captions, "In captions")}
    ${patList(pats("captions"))}
    ${B?.unknown?.length ? `<details class="v-unk"><summary>Not settled <small class="count">${B.unknown.length}</small></summary><ul>${B.unknown.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></details>` : ""}
    <details class="v-facts"><summary>Counts <small class="count">${(v.facts || []).length}</small></summary><ol>${(v.facts || []).map((f) => `<li>${esc(f.text)}</li>`).join("")}</ol></details>
    <p class="v-meta">${(v.voice?.models || []).map(vModel).map(esc).join(", ")} · ${v.checks?.quotesKept ?? 0} quotes checked${v.checks?.quotesDropped ? `, ${v.checks.quotesDropped} dropped` : ""} · $${(v.cost?.usd ?? 0).toFixed(2)} · ${esc(dateOf(v.generatedAt))}</p>
  </div>`;
}

function dimRow(d) {
  const at = (x) => `${((x - 1) / 4) * 100}%`;
  const dots = Object.entries(d.scores || {}).map(([m, x]) => `<i style="left:${at(x)}" title="${esc(vModel(m))}: ${x}"></i>`).join("");
  return `<details class="v-dim${d.thin ? " thin" : ""}${d.agree ? "" : " split"}"><summary>
      <span class="v-dl">${esc(d.label)}</span>
      <span class="v-track"><small>${esc(d.poles[0])}</small><span class="v-bar">${dots}</span><small>${esc(d.poles[1])}</small></span>
    </summary>
    <div class="v-dx"><p>${esc(d.verdict)}</p>${d.disagreement ? `<p class="v-split">${esc(d.disagreement)}</p>` : ""}${vQuotes(d.evidence)}<p class="lt-m">${vHolds(d.holds)}${d.thin ? " · thin" : ""}</p></div></details>`;
}

/* One series' own voice, folded: its sample, its summary and its rules. */
function seriesRow(x) {
  const p = x.profile, s = p.sample, B = p.brief;
  const list = (rs) => `<ul class="v-rules">${rs.map((r) => `<li><details><summary>${esc(r.rule)}${r.holds ? `<small>${vHolds(r.holds)}</small>` : ""}</summary>${vQuotes(r.evidence)}</details></li>`).join("")}</ul>`;
  return `<details class="v-ser"><summary>${esc(x.name)}<small>${plural(s.carousels, "carousel")} · ${esc({ deep: "Deep", usable: "Usable", thin: "Thin", none: "None" }[s.level] || s.level)}</small></summary>
    ${B?.summary ? `<p class="v-sum">${esc(B.summary)}</p>` : ""}
    ${B ? `<div class="v-brief">${B.do?.length ? `<div><h3>Do</h3>${list(B.do)}</div>` : ""}${B.dont?.length ? `<div><h3>Never</h3>${list(B.dont)}</div>` : ""}</div>` : ""}</details>`;
}
