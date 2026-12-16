/* Reels that read like carousels, on /audit: each reel as the frames where its on-screen text
   changes (parth_jairam.exe/data.json, picked from his public reels), in a rail like a carousel,
   with his caption. Served at /audit/js/audit-reels.js. */
const REELS = ["parth_jairam.exe"];
const reels = {};

async function reelsLoad(handle) {
  if (reels[handle] !== undefined) return reels[handle];
  const r = await fetch(`/audit/files/${handle}/data.json`, { cache: "no-store" }).catch(() => null);
  reels[handle] = r?.ok ? await r.json() : null;
  return reels[handle];
}
const reelTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const initials = (name) => (name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function reelsView(d) {
  if (!d) return `<h1>Reels</h1><p class="empty">No reels collected yet.</p>`;
  const list = d.reels || [];
  const frames = list.reduce((n, r) => n + (r.frames?.length || 0), 0);
  return `<div class="head"><span class="av av-txt">${esc(initials(d.name))}</span><div><h1>${esc(d.name || d.handle)}</h1><p class="sub" style="margin:0"><a href="${esc(d.url)}" target="_blank" rel="noreferrer" style="color:inherit">@${esc(d.handle)}</a> · ${list.length} reels, shown as the ${frames} frames where the text on screen changes</p></div></div>
    <p class="sub" style="margin-top:14px">${esc(d.about || "")}</p>
    <section class="part"><h2>Reels as carousels</h2>
    <p class="sub">Most carousel-like first: a reel whose headline and numbered points change on screen reads as slides; the talking reels come last. Each frame is the moment its text changed, with its time in the reel.</p>
    ${list
      .map(
        (r) => `<div class="post">
      <div class="post-h"><span class="who"><span class="av-sm">${esc(initials(d.name))}</span>${esc(d.name)} <small>his reel</small></span><b style="font-weight:500">${esc(r.title || r.code)}</b><span class="meta">${esc(dateOf(r.date))}${r.duration ? ` · ${reelTime(r.duration)}` : ""} · ${r.frames.length} frames</span><a class="ig" href="${esc(r.url)}" target="_blank" rel="noreferrer">Open on Instagram ↗</a></div>
      ${rail(r.frames.map((f, i) => `<div class="sl reel">${img(f.src)}<span class="n">${i + 1} · ${reelTime(f.t)}</span></div>`).join(""))}
      ${r.caption ? `<p class="capt clamp">${esc(r.caption)}</p><button class="more" type="button" onclick="const c=this.previousElementSibling;c.classList.toggle('clamp');this.textContent=c.classList.contains('clamp')?'More':'Less'">More</button>` : ""}
      ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}
    </div>`,
      )
      .join("")}</section>`;
}

async function reelsMount(tab, view) {
  if (!REELS.includes(tab)) return false;
  const d = await reelsLoad(tab);
  if (state.tab !== tab) return true;
  view.innerHTML = reelsView(d);
  return true;
}

document.head.insertAdjacentHTML("beforeend", `<style>
  .av-txt { display: grid; place-items: center; background: #111; color: #fff; font-weight: 600; font-size: 18px; width: 52px; height: 52px; border-radius: 50%; flex: none; }
  .av-sm { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: #111; color: #fff; font-size: 9px; font-weight: 600; }
  .sl.reel { width: 200px; aspect-ratio: 9 / 16; }
</style>`);
