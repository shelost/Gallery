/* Voice (voice.json): how they write, judged in layers, and the little things it noticed. Read from the private store at runtime; nothing of theirs is in this repo. */

function voiceSections(h) {
  if (!(h in (state.voice ??= {}))) {
    state.voice[h] = undefined;
    getJson(`${h}/voice.json`).then((v) => {
      state.voice[h] = v;
      for (const el of $$("[data-voice]")) if (el.dataset.h === h) el.outerHTML = el.dataset.voice === "little" ? littleView(h) : voiceView(h);
    });
  }
  return `<section class="blk"><h2 id="little-h" data-toc>The little things</h2>${littleView(h)}</section>
    <section class="blk"><h2 id="voice-h" data-toc>Voice</h2>${voiceView(h)}</section>`;
}

const vAt = (h, kind) => `data-voice="${kind}" data-h="${esc(h)}"`;
const vHolds = (x) => (x ? `${x.n} of ${x.of} ${x.unit}` : "");
const vModel = (m) => ({ "claude-opus-5.5": "Claude Opus", "gpt-5.5": "GPT-5.5", "gemini-3.1-pro-preview": "Gemini Pro", "claude-sonnet-5.5": "Claude Sonnet", "gpt-5.4": "GPT-5.4" })[String(m).split("/").pop()] || String(m).split("/").pop();
const vQuote = (e) => `<li><q>${esc(e.quote)}</q><small>${e.source === "caption" ? "caption" : e.source === "card" ? "their card" : `slide${e.slide ? ` ${e.slide}` : ""}`} · <a href="https://www.instagram.com/p/${esc(e.carousel)}/" target="_blank" rel="noreferrer">${esc(e.carousel)}</a></small></li>`;
const vQuotes = (ev) => (ev?.length ? `<ul class="v-q">${ev.map(vQuote).join("")}</ul>` : "");
const vRange = (d) => (!d ? "—" : d.p25 === d.p75 ? `${d.median}` : `${Math.round(d.p25)}–${Math.round(d.p75)}`);

function littleView(h) {
  const v = state.voice?.[h];
  if (v === undefined) return `<div ${vAt(h, "little")}><p class="empty">Loading…</p></div>`;
  const items = v?.littleThings || [];
  if (!items.length) return `<div ${vAt(h, "little")}><p class="empty">${v ? "Too few carousels to say." : "Not studied yet."}</p></div>`;
  const KIND = { habit: "Habit", effort: "Effort", change: "Over time", goal: "Inferred", word: "Words" };
  return `<ol ${vAt(h, "little")} class="lt">${items.map((t) => `<li><details>
      <summary><span class="lt-k${t.inference ? " inf" : ""}">${KIND[t.kind] || "Habit"}</span><span class="lt-t">${esc(t.text)}</span></summary>
      <div class="lt-ev">
        ${t.quote ? vQuotes([t.quote]) : ""}
        ${t.detail ? `<p>${esc(t.detail)}</p>` : ""}
        <p class="lt-m">${t.holds ? `${vHolds(t.holds)} · ` : ""}${t.carousels.map((id) => `<a href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noreferrer">${esc(id)}</a>`).join(" ")}${t.slides?.length ? ` · slides ${t.slides.map((s) => esc(s.split("#")[1] || s)).join(", ")}` : ""}</p>
        <p class="lt-m">Seen by ${esc(vModel(t.by))}; ${esc(vModel(t.check?.model))} ${t.check?.verdict === "supported" ? "agreed" : "agreed in part"}${t.check?.note ? `: ${esc(t.check.note)}` : ""}</p>
      </div></details></li>`).join("")}</ol>`;
}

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
