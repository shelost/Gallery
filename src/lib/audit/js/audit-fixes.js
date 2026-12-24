/* The Fix report page (fixes under BASE): the fix report. Every problem raised in one review, each with the words it was raised in, the slide
   before (the problem marked) and after, what was wrong, what changed, and where it stands. The words, statuses and
   pictures come from the private store through /audit/fixes (fix-report.js says what may leave it); this file only
   draws them. "Fixed" is said only of a live fix that says how it was checked. */
const fxr = { doc: undefined, loading: null };
function fixesLoad() {
  if (fxr.loading) return fxr.loading;
  /* A failed load is said as such and tried again on the next visit, never taken for an empty report. */
  return (fxr.loading = fetch("/audit/fixes", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null), () => null)
    .then((d) => { fxr.loading = null; fxr.doc = d && Array.isArray(d.items) ? d : null; }));
}
/* The four ways an item can stand. A live fix nobody checked is not called fixed. */
const fxState = (i) => (i.status === "live" ? (i.checked ? "fixed" : "unchecked") : i.status);
const FX_LABEL = { fixed: "Fixed, live", unchecked: "Live, not checked", built: "Built, not live", "not-fixed": "Not fixed" };
const FX_STATES = ["fixed", "unchecked", "built", "not-fixed"];
const fxCls = (st) => (FX_STATES.includes(st) ? st : "built");
const fxPill = (st) => `<span class="fx-st fx-${fxCls(st)}">${esc(FX_LABEL[st] || st)}</span>`;
/* A part says only where it is: whether it was checked is said once, for the whole problem. */
const FX_PART = { live: "Live", built: "Built, not live", "not-fixed": "Not fixed" };
const FX_KIND = { before: "Before, problem marked", after: "After", theirs: "Their own slide", ref: "" };
const fxWhen = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); };

function fxPics(pics) {
  if (!pics.length) return "";
  return `<div class="fx-pics" data-group>${pics.map((p) => `<figure class="fx-pic fx-${esc(p.kind)}${p.w && p.h && p.w > 2.2 * p.h ? " fx-wide" : ""}"${p.w && p.h && p.w > 2.2 * p.h ? ` style="max-width:${p.w}px"` : ""}><img src="${esc(src(p.src))}" alt="${esc(p.cap || FX_KIND[p.kind] || "")}"${p.w && p.h ? ` width="${p.w}" height="${p.h}"` : ""} data-z>
    <figcaption>${FX_KIND[p.kind] ? `<b>${esc(FX_KIND[p.kind])}</b>` : ""}${p.cap ? `<span>${esc(p.cap)}</span>` : ""}</figcaption></figure>`).join("")}</div>`;
}
function fxTable(t) {
  if (!t) return "";
  return `<div class="fx-tw"><table class="fx-t">${t.head.length ? `<thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>` : ""}
    <tbody>${t.rows.map((r) => `<tr>${r.map((c, k) => (k ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const fxList = (head, xs) => (xs.length ? `<h3>${esc(head)}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");

function fxItem(i, n) {
  const st = fxState(i);
  return `<article class="fx-i" id="fx-${esc(i.id)}">
    <header class="fx-h"><span class="fx-n">${n}</span><h2>${esc(i.title)}</h2>${fxPill(st)}</header>
    ${i.said.map((q) => `<blockquote class="fx-q">${esc(q)}</blockquote>`).join("")}
    ${fxPics(i.pics)}
    <div class="fx-b">
      ${i.wrong ? `<h3>What was wrong</h3><p>${esc(i.wrong)}</p>` : ""}
      ${fxList("What changed", i.changed)}
      ${i.parts.length ? `<h3>Where each part stands</h3><ul class="fx-parts">${i.parts.map((p) => `<li><span class="fx-st fx-${p.status === "live" ? "fixed" : fxCls(p.status)}">${esc(FX_PART[p.status] || p.status)}</span><span><b>${esc(p.name)}</b>${p.note ? ` ${esc(p.note)}` : ""}</span></li>`).join("")}</ul>` : ""}
      ${i.table ? `<h3>Measured</h3>${fxTable(i.table)}` : ""}
      ${fxList("Still differs", i.left)}
      ${i.why ? `<p class="fx-why"><b>${st === "built" ? "Not live because" : "Waiting on"}</b> ${esc(i.why)}</p>` : ""}
      ${i.checked ? `<p class="fx-ck"><b>Checked</b> ${esc(i.checked)}</p>` : st === "unchecked" ? `<p class="fx-why"><b>Not checked yet.</b> It is live, but nobody has looked at it on the live site.</p>` : ""}
      ${i.links.length ? `<p class="fx-links">${i.links.map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join("")}</p>` : ""}
    </div></article>`;
}

function fixesView() {
  if (fxr.doc === undefined) {
    /* Drawn again in place once it arrives, then scrolled to the problem the address names (#fx-<id>). */
    fixesLoad().then(() => { if (state.tab !== "fixes") return; draw(false, true); toAnchor(); });
    return `<section class="fx"><p class="empty">Loading…</p></section>`;
  }
  if (fxr.doc === null) { fxr.doc = undefined; return `<section class="fx"><h1>Fix report</h1><p class="empty">The report didn't load. Reload to try again.</p></section>`; }
  const d = fxr.doc, items = d.items;
  if (!items.length) return `<section class="fx"><h1>Fix report</h1><p class="empty">Nothing in the report yet.</p></section>`;
  const count = (s) => items.filter((i) => fxState(i) === s).length;
  const tally = ["fixed", "unchecked", "built", "not-fixed"].filter(count).map((s) => `<span>${fxPill(s)} ${count(s)}</span>`).join("");
  return `<section class="fx">
    <div class="fx-top"><h1>${esc(d.title || "Fix report")}</h1>
      <p class="sub">${d.updated ? `Updated ${esc(fxWhen(d.updated))}. ` : ""}${esc(d.intro || "")}</p>
      <p class="fx-tally">${tally}</p>
      <nav class="fx-toc" aria-label="Problems">${items.map((i, k) => `<a href="#fx-${esc(i.id)}"><span class="fx-n">${k + 1}</span>${esc(i.title)}<i class="fx-dot fx-${fxCls(fxState(i))}" aria-label="${esc(FX_LABEL[fxState(i)])}"></i></a>`).join("")}</nav>
    </div>
    ${items.map((i, k) => fxItem(i, k + 1)).join("")}
  </section>`;
}
