/* Changelog: every release of the Ovid engine, newest first, from one JSON document in the private store
   (audit/_changelog.json, written by scripts/audit-release.mjs). Each release says what changed in plain
   words, with the same carousel before and after as two strips of slides. The Jobs page tags each job with
   the release it was made on: the newest release out before the job started. */

const cl = { doc: undefined };
const clReleases = () => (Array.isArray(cl.doc?.releases) ? cl.doc.releases : []).slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
function clLoad() {
  return getJson("_changelog.json").then((d) => (cl.doc = d || { releases: [] }), () => (cl.doc = { releases: [] }));
}
/* Each release's two-word name, shown beside its number here and on Create. A release can carry its own (`name`,
   set with scripts/audit-release.mjs --name); these name the ones from before that. */
const CL_NAMES = {
  "0.0.1": "Blank Slate",
  "0.0.2": "Tailor Made",
  "0.0.3": "Ovid Awakens",
  "0.0.4": "Master Plan",
  "0.0.5": "Red Pen",
  "0.0.6": "Clean Sweep",
  "0.0.7": "Inner Voice",
};
const clName = (v) => clReleases().find((r) => r.version === v)?.name || CL_NAMES[v] || "";
/* The release a job was made on. */
function versionAt(ms) {
  return clReleases().find((r) => Date.parse(r.at) <= ms)?.version || "";
}

const clDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
const clTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
function clStrip(side, label) {
  const files = (side?.files || (side?.slides || []).map((f) => `${side.handle}/gens/${side.id}/${f}`)).filter(Boolean);
  if (!files.length) return "";
  const shots = files.map((f, i) => `<figure class="sl"><img loading="lazy" decoding="async" src="${esc(src(f))}" alt="${esc(label)} slide ${i + 1}"></figure>`).join("");
  return `<div class="cl-side"><p class="cl-lab">${esc(label)}<span>${side.prompt ? esc(side.prompt) : ""}${side.prompt && side.note ? " · " : ""}${side.note ? esc(side.note) : ""}</span></p><div class="cl-strip">${shots}</div></div>`;
}
/* The key creators, in the same order in every release, so a creator's carousels line up version to version. */
const CL_ORDER = ["jayhoovy", "sugar.sparrow", "bakingforbusiness", "ranastudies_"];
const clShows = (r) => (r.shows || []).slice().sort((a, b) => CL_ORDER.indexOf(a.handle) - CL_ORDER.indexOf(b.handle));
function clRelease(r, i) {
  return `<article class="cl-r${i === 0 ? " latest" : ""}${r.major ? " major" : ""}" id="v${esc(r.version)}">
    <aside class="cl-when"><span class="cl-v">v${esc(r.version)}</span>${clName(r.version) ? `<span class="cl-name">${esc(clName(r.version))}</span>` : ""}${r.major ? `<span class="cl-major">Major release</span>` : ""}<time datetime="${esc(r.at)}">${esc(clDate(r.at))} <br>${esc(clTime(r.at))}</time></aside>
    <div class="cl-body">
      <h2 data-toc data-toc-title="v${esc(r.version)}${clName(r.version) ? ` ${esc(clName(r.version))}` : ""}">${esc(r.title)}</h2>
      ${r.summary ? `<p class="cl-sum">${esc(r.summary)}</p>` : ""}
      ${r.changes?.length ? `<ul class="cl-ch">${r.changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      ${r.numbers ? `<p class="cl-num">${esc(r.numbers)}</p>` : ""}
      ${r.before || r.after ? `<div class="cl-ba">${clStrip(r.before, "Before")}${clStrip(r.after, "After")}</div>` : ""}
      ${r.shows?.length ? `<div class="cl-ba">${clShows(r).map((x) => clStrip(x, nameOf(x.handle))).join("")}</div>` : ""}
    </div>
  </article>`;
}
function changelogView() {
  if (cl.doc === undefined) return `<section class="cl wide"><div class="eg-state"><i class="eg-spin"></i><p>Loading the changelog…</p></div></section>`;
  const rs = clReleases();
  return `<section class="cl wide"><div class="cl-in">
    <header class="cl-head"><h1>Changelog</h1></header>
    ${rs.length ? rs.map(clRelease).join("") : `<p class="empty">No releases yet.</p>`}
  </div></section>`;
}
function changelogAfter() {
  if (cl.doc === undefined) clLoad().then(() => state.tab === "changelog" && draw(false, true));
}
