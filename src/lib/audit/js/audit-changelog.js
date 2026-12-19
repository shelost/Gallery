/* Changelog: every release of the Ovid engine, newest first, from one JSON document in the private store
   (audit/_changelog.json, written by scripts/audit-release.mjs). Each release says what changed in plain
   words, with the same carousel before and after as two strips of slides. The Jobs page tags each job with
   the release it was made on: the newest release out before the job started. */

const cl = { doc: undefined };
const clReleases = () => (Array.isArray(cl.doc?.releases) ? cl.doc.releases : []).slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
function clLoad() {
  return getJson("_changelog.json").then((d) => (cl.doc = d || { releases: [] }), () => (cl.doc = { releases: [] }));
}
/* The release a job was made on. */
function versionAt(ms) {
  return clReleases().find((r) => Date.parse(r.at) <= ms)?.version || "";
}

const clDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
const clTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
function clStrip(side, label) {
  if (!side?.slides?.length) return "";
  const shots = side.slides.map((f, i) => `<figure class="sl"><img loading="lazy" decoding="async" src="${esc(src(`${side.handle}/gens/${side.id}/${f}`))}" alt="${esc(label)} slide ${i + 1}"></figure>`).join("");
  return `<div class="cl-side"><p class="cl-lab">${esc(label)}<span>${esc(nameOf(side.handle))}${side.note ? ` · ${esc(side.note)}` : ""}</span></p><div class="cl-strip">${shots}</div></div>`;
}
function clRelease(r, i) {
  return `<article class="cl-r${i === 0 ? " latest" : ""}" id="v${esc(r.version)}">
    <aside class="cl-when"><span class="cl-v">v${esc(r.version)}</span><time datetime="${esc(r.at)}">${esc(clDate(r.at))}<br>${esc(clTime(r.at))}</time></aside>
    <div class="cl-body">
      <h2 data-toc data-toc-title="v${esc(r.version)}">${esc(r.title)}</h2>
      ${r.summary ? `<p class="cl-sum">${esc(r.summary)}</p>` : ""}
      ${r.changes?.length ? `<ul class="cl-ch">${r.changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      ${r.numbers ? `<p class="cl-num">${esc(r.numbers)}</p>` : ""}
      ${r.before || r.after ? `<div class="cl-ba">${clStrip(r.before, "Before")}${clStrip(r.after, "After")}</div>` : ""}
      ${r.example ? `<div class="cl-ba">${clStrip(r.example, "Example")}</div>` : ""}
    </div>
  </article>`;
}
function changelogView() {
  if (cl.doc === undefined) return `<section class="cl wide"><div class="eg-state"><i class="eg-spin"></i><p>Loading the changelog…</p></div></section>`;
  const rs = clReleases();
  return `<section class="cl wide"><div class="cl-in">
    <header class="cl-head"><h1>Changelog</h1><p class="sub">Every update to the Ovid engine, newest first. The same carousel before and after each change.</p></header>
    ${rs.length ? rs.map(clRelease).join("") : `<p class="empty">No releases yet.</p>`}
  </div></section>`;
}
function changelogAfter() {
  if (cl.doc === undefined) clLoad().then(() => state.tab === "changelog" && draw(false, true));
}
