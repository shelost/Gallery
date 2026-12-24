/* /slides/internal/quality: a before-and-after take on carousel quality, one feedback point at a time. For each point,
   who asked and when, an early carousel that shows the problem beside a recent one (the same reel where there
   is one), a verdict and its evidence, and what is still open; above them, the quality gate's pass rates.
   Nothing of the report is in this repo: its words, the carousels it names and the numbers are one document in
   the private store (audit/quality-report/report.json), read at runtime behind the password. Slides are drawn
   as everywhere else on the site: a run's saved screenshots where it has them, else its carousel.json drawn by
   the renderer (draftOf and fillRail, audit-sandbox.js). */

const qr = { doc: undefined };
const QR_VERDICT = { fixed: "Fixed", partly: "Partly fixed", not: "Not fixed" };
const QR_CHECKS = { voice: "Voice", coherence: "Coherence", layout: "Layout", look: "Look", photos: "Photos" };

function qrLoad() {
  if (qr.loading) return qr.loading;
  return (qr.loading = getJson("quality-report/report.json").then((d) => (qr.doc = d && typeof d === "object" ? d : null), () => (qr.doc = null)));
}
const qrName = (h) => qr.doc?.names?.[h] || nameOf(h);
const qrPct = (n, d) => (d ? Math.round((100 * n) / d) : 0);
const qrList = (x) => (Array.isArray(x) ? x : []);
/* An item's status since the report was written (what shipped, what it waits on): one small grey line. */
const qrStatus = (s) => (s ? `<p class="qr-st">${esc(s)}</p>` : "");

function qrChip(verdict, qualifier) {
  const v = QR_VERDICT[verdict] ? verdict : "partly";
  return `<span class="qr-v qr-${v}">${esc(QR_VERDICT[v])}${qualifier ? `<i>${esc(qualifier)}</i>` : ""}</span>`;
}
/* A run's grade in a few words: the gate's version, and what failed. */
function qrGrade(g) {
  if (!g) return `<span class="qr-g">No grade on file</span>`;
  const when = g.live ? `Gate v${esc(g.v)}` : `Re-graded (v${esc(g.v)})`;
  if (g.passed) return `<span class="qr-g ok">${when} · passed all five</span>`;
  return `<span class="qr-g bad">${when} · failed ${esc(qrList(g.failed).map((c) => QR_CHECKS[c] || c).join(", ").toLowerCase())}</span>`;
}
/* One side of a before and after: screenshots as they were drawn, or the run's carousel drawn here. */
function qrSide(s, label) {
  if (!s) return `<div class="cl-side qr-side"><p class="cl-lab">${esc(label)}</p><p class="qr-none">No ${label === "Before" ? "earlier" : "later"} run to show for this point.</p></div>`;
  const meta = [qrName(s.handle), s.when, s.kind === "shots" ? "screenshots from the day" : ""].filter(Boolean).join(" · ");
  const reel = s.reel ? ` · <a href="https://www.instagram.com/reel/${esc(s.reel)}/" target="_blank" rel="noopener noreferrer">reel</a>` : "";
  const strip = s.kind === "shots"
    ? `<div class="cl-strip">${Array.from({ length: Math.max(1, Math.min(10, Number(s.n) || 0)) }, (_, i) => `<figure class="sl"><img src="${esc(src(`${s.handle}/gens/${s.id}/slide-${i + 1}.jpg`))}" alt="${esc(label)} slide ${i + 1}" data-z></figure>`).join("")}</div>`
    : `<div class="cl-strip qr-rail" data-h="${esc(s.handle)}" data-id="${esc(s.id)}"><p class="qr-wait">Drawing the slides…</p></div>`;
  return `<div class="cl-side qr-side">
    <p class="cl-lab">${esc(label)}<span>${esc(meta)}${reel}</span></p>
    ${strip}
    <p class="qr-note">${s.note ? `${esc(s.note)} ` : ""}${qrGrade(s.grade)}</p>
  </div>`;
}
function qrPoint(p, i) {
  const sources = qrList(p.sources).map(([what, date]) => `<li><span>${esc(date)}</span>${esc(what)}</li>`).join("");
  const sides = p.before || p.after ? `<div class="cl-ba">${qrSide(p.before, "Before")}${qrSide(p.after, "After")}</div>` : "";
  return `<article class="cl-r qr-p" id="${esc(p.id || `p${i}`)}">
    <aside class="cl-when">${qrChip(p.verdict, p.qualifier)}<span class="qr-who">${esc(p.who)}</span></aside>
    <div class="cl-body">
      <h2 data-toc data-toc-title="${esc(p.title)}">${esc(p.title)}</h2>
      ${qrStatus(p.status)}
      <p class="cl-sum">${esc(p.ask)}</p>
      ${sources ? `<ul class="qr-src">${sources}</ul>` : ""}
      ${sides}
      ${qrList(p.evidence).length ? `<h3 class="qr-h">Evidence</h3><ul class="cl-ch">${p.evidence.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
      ${p.still ? `<h3 class="qr-h">Still open</h3><p class="qr-open">${esc(p.still)}</p>` : ""}
    </div>
  </article>`;
}
/* A bar of passes out of runs. */
const qrBar = (n, d) => `<span class="qr-bar" role="img" aria-label="${n} of ${d} passed"><i style="width:${qrPct(n, d)}%"></i></span>`;
function qrToday(t) {
  if (!t) return "";
  const tiles = qrList(t.per).map(([h, runs, passed]) => `<div class="qr-tile"><span class="qr-tn">${esc(qrName(h))}</span><b>${esc(passed)}<span> of ${esc(runs)}</span></b>${qrBar(passed, runs)}</div>`).join("");
  return `<section class="qr-sec"><h2 data-toc>Today: ${esc(t.passed)} of ${esc(t.runs)} runs pass</h2>
    <p class="qr-lede">Remixes the gate graded as they were made on Dec 20, by creator.</p>
    <div class="qr-tiles">${tiles}</div></section>`;
}
function qrVersions(stats, checks) {
  const vs = qrList(stats?.byVersion);
  if (!vs.length) return "";
  const hs = Object.keys(vs[0].per || {});
  const head = `<tr><th>Gate</th><th>Runs</th><th>Passed</th><th class="qr-wbar"></th>${hs.map((h) => `<th>${esc(qrName(h).split(" ")[0])}</th>`).join("")}${checks.map((c) => `<th>${esc(QR_CHECKS[c] || c)}</th>`).join("")}</tr>`;
  const body = vs.map((v) => `<tr><td>${v.label ? `${esc(v.label)} <span class="qr-dim">(v7)</span>` : `v${esc(v.v)}`}</td><td>${esc(v.runs)}</td><td>${esc(v.passed)} <span class="qr-dim">${qrPct(v.passed, v.runs)}%</span></td><td class="qr-wbar">${qrBar(v.passed, v.runs)}</td>${hs.map((h) => `<td>${v.per[h][0] ? `${esc(v.per[h][1])}/${esc(v.per[h][0])}` : `<span class="qr-dim">–</span>`}</td>`).join("")}${checks.map((c) => `<td>${esc(v.fails?.[c] ?? "")}</td>`).join("")}</tr>`).join("");
  const periods = qrList(stats?.byPeriod).map((p) => `<li><span>${esc(p.k)}</span><b>${esc(p.passed)} of ${esc(p.graded)}</b>${qrBar(p.passed, p.graded)}</li>`).join("");
  return `<section class="qr-sec"><h2 data-toc>Pass rate by gate version</h2>
    <p class="qr-lede">Passed means all five checks clean. Creator cells are passes of runs; the check columns count failures.</p>
    <div class="qr-tw"><table class="qr-t">${head}${body}</table></div>
    ${periods ? `<h3 class="qr-h">By when the run was made</h3><ul class="qr-per">${periods}</ul>` : ""}
  </section>`;
}
function qrCreators(stats, checks) {
  const cs = qrList(stats?.byCreator);
  if (!cs.length) return "";
  const row = (c) => `<tr><td>${esc(qrName(c.h))}</td><td>${esc(c.live[1])}/${esc(c.live[0])}</td>${checks.map((k) => `<td>${esc(c.liveFails?.[k] ?? 0)}</td>`).join("")}<td>${esc(c.regrade[1])}/${esc(c.regrade[0])}</td>${checks.map((k) => `<td>${esc(c.regradeFails?.[k] ?? 0)}</td>`).join("")}</tr>`;
  return `<section class="qr-sec"><h2 data-toc>By creator</h2>
    <p class="qr-lede">Runs graded live on Dec 20, then older runs re-graded. Check columns count failures.</p>
    <div class="qr-tw"><table class="qr-t"><tr><th></th><th>Live passed</th>${checks.map((k) => `<th>${esc(QR_CHECKS[k])}</th>`).join("")}<th>Older passed</th>${checks.map((k) => `<th>${esc(QR_CHECKS[k])}</th>`).join("")}</tr>${cs.map(row).join("")}</table></div>
  </section>`;
}
function qrFocus(j) {
  if (!j) return "";
  return `<section class="qr-sec"><h2 data-toc>${esc(j.title || "")}</h2>
    <p class="qr-lede">${esc(j.lead)}</p>
    <dl class="qr-why">${qrList(j.reasons).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    ${j.close ? `<p class="qr-open">${esc(j.close)}</p>` : ""}
  </section>`;
}
function qrVerdicts(points, others) {
  const all = [...points.map((p) => [p.title, p.verdict, p.qualifier, p.id, p.status]), ...others.map((o) => [o.title, o.verdict, o.qualifier, "", o.status])];
  return `<section class="qr-sec"><h2 data-toc>Verdicts</h2><ul class="qr-vl">${all.map(([t, v, q, id, st]) => `<li>${qrChip(v, q)}<div>${id ? `<a href="#${esc(id)}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}${qrStatus(st)}</div></li>`).join("")}</ul></section>`;
}
function qualityView() {
  if (qr.doc === undefined) return `<section class="cl wide"><div class="eg-state"><i class="eg-spin"></i><p>Loading the report…</p></div></section>`;
  if (!qr.doc) return `<section class="cl wide"><div class="cl-in"><header class="cl-head"><h1>Quality</h1></header><p class="empty">The report isn't in the store yet.</p></div></section>`;
  const d = qr.doc, points = qrList(d.points), others = qrList(d.others), checks = qrList(d.checks);
  return `<section class="cl wide qr"><div class="cl-in">
    <header class="cl-head"><h1>${esc(d.title || "Quality")}</h1><p class="sub">${d.subtitle ? `${esc(d.subtitle)} ` : ""}As of ${esc(d.generated)}.${d.updated ? ` Statuses updated ${esc(d.updated)}.` : ""}</p></header>
    <div class="qr-sum">${qrList(d.summary).map((s) => `<p>${esc(s)}</p>`).join("")}</div>
    ${qrToday(d.today)}
    ${qrVersions(d.stats, checks)}
    ${qrCreators(d.stats, checks)}
    ${qrFocus(d.john)}
    ${qrVerdicts(points, others)}
    ${points.map(qrPoint).join("")}
    ${others.length ? `<section class="qr-sec"><h2 data-toc>Other feedback</h2><ul class="qr-vl qr-oth">${others.map((o) => `<li>${qrChip(o.verdict, o.qualifier)}<div><b>${esc(o.title)}</b><span>${esc(o.who)} · ${esc(o.date)}</span><p>${esc(o.note)}</p>${qrStatus(o.status)}</div></li>`).join("")}</ul></section>` : ""}
    ${d.caveat ? `<p class="qr-cav">${esc(d.caveat)}</p>` : ""}
  </div></section>`;
}
/* Each drawn strip gets its run's carousel, drawn by the renderer as on Remix. */
function qrFill() {
  for (const rail of $$("#view .qr-rail")) {
    if (rail.dataset.filled) continue;
    rail.dataset.filled = "1";
    draftOf({ handle: rail.dataset.h, id: rail.dataset.id, carousel: true }).then((d) => {
      if (!rail.isConnected) return;
      if (!d?.slides?.length) return void (rail.innerHTML = `<p class="qr-wait">This carousel couldn't be loaded.</p>`);
      rail.innerHTML = "";
      fillRail(rail, d, false);
      for (const img of $$("img", rail)) img.setAttribute("data-z", "");
    }, () => { if (rail.isConnected) rail.innerHTML = `<p class="qr-wait">This carousel couldn't be loaded.</p>`; });
  }
}
function qualityAfter() {
  if (qr.doc === undefined) return void qrLoad().then(() => state.tab === "quality" && draw(false, true));
  RENDER().catch(() => {});
  qrFill();
}
