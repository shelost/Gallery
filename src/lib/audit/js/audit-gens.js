/* Generations on /audit: carousels typed into Assembly on the sandbox for each account, the queue
   live (queued, running with its current step, done, failed), a prompt box to run more, and a
   "run again" on every one. Served at /audit/js/audit-gens.js; the queue is audit-gens.ts. Uses
   the page's own helpers (esc, src, img), looked up when called. */
const gens = { jobs: [], accounts: [], timer: 0, sig: {} };
const GEN_NAMES = { jayhoovy: "John Hu", "parth_jairam.exe": "Parth Jairam" };
const genAgo = (t) => {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
};

async function genPoll() {
  clearTimeout(gens.timer);
  try {
    // A fixed copy of the queue's finished runs: this page has no generator behind it.
    const r = await fetch("/audit/files/_gens/state.json");
    if (r.ok) Object.assign(gens, await r.json());
  } catch {}
  genPaint();
}

function genCard(j) {
  const dir = `${j.handle}/gens/${j.id}/`;
  const line = gens.jobs.filter((x) => x.status === "queued");
  const place = line.indexOf(j) + 1;
  const head = `<div class="gen-h"><q>${esc(j.prompt)}</q>${genPill(j, place)}</div>`;
  if (j.status === "done") {
    return `${head}<div class="gen-rail">${(j.slides || []).map((f, i) => `<div class="gen-sl" style="--i:${i}">${img(dir + f)}</div>`).join("")}</div>
      <div class="gen-f"><span>${j.slides.length} slides · ${j.seconds}s</span></div>
      ${j.texts?.length ? `<details><summary>Slide text</summary><ol class="caps">${j.texts.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></details>` : ""}
      ${j.reply ? `<details><summary>What Stanley said</summary><p class="note" style="white-space:pre-wrap">${esc(j.reply)}</p></details>` : ""}`;
  }
  const ghosts = `<div class="gen-rail ghost">${Array.from({ length: 5 }, (_, i) => `<div class="gen-sl" style="--i:${i}"></div>`).join("")}</div>`;
  if (j.status === "failed") {
    return `${head}<p class="gen-err">${esc(j.error || "Failed")}</p><div class="gen-f"><span></span><button type="button" onclick="genAgain('${j.id}')">Try again</button></div>`;
  }
  // Waiting in line stays one slim row; the skeleton is for the one being made.
  if (j.status === "queued") return head.replace("</div>", `<button type="button" class="rm" onclick="genCancel('${j.id}')">Remove</button></div>`);
  return `${head}${ghosts}<div class="gen-f"><span></span></div>`;
}
function genPill(j, place) {
  if (j.status === "running") return `<span class="pill run"><i class="spin"></i>${esc(j.stage || "Starting")} · <span data-since="${j.startedAt}">${genAgo(j.startedAt)}</span></span>`;
  if (j.status === "queued") return `<span class="pill wait"><i class="dot"></i>${place > 1 ? `Queued · ${place - 1} ahead` : "Next up"}</span>`;
  if (j.status === "failed") return `<span class="pill bad">Failed</span>`;
  return `<span class="pill ok">Done</span>`;
}

/* The section on an account's tab. Cards are drawn once and then only when they change. */
function genSection(handle) {
  return `<section class="part gens" id="gens" data-h="${esc(handle)}"><h2>Generations</h2>
    <p class="sub">Carousels typed into Assembly's Home on the local sandbox, the way a user asks, through the real chat, model, photo picking and renderer. ${handle === "jayhoovy" ? "The sandbox is a copy of his account, so this is exactly what Assembly makes for him." : "The sandbox is a copy of John's account; for this run the page is shown their look, their photos and their own words, and Stanley is told whom it writes for."}</p>
    <p class="gen-sum" id="gen-sum"></p>
    <div class="gen-grid" id="gen-grid"></div></section>`;
}
function genPaint() {
  const sec = document.getElementById("gens");
  if (sec) {
    const h = sec.dataset.h;
    const mine = gens.jobs.filter((j) => j.handle === h).slice().reverse();
    const grid = document.getElementById("gen-grid");
    const n = (s) => mine.filter((j) => j.status === s).length;
    document.getElementById("gen-sum").innerHTML = mine.length
      ? `${n("done")} done${n("running") ? ` · <b>${n("running")} running</b>` : ""}${n("queued") ? ` · ${n("queued")} queued` : ""}${n("failed") ? ` · ${n("failed")} failed` : ""}`
      : "None yet.";
    const ids = new Set(mine.map((j) => j.id));
    for (const el of [...grid.children]) if (!ids.has(el.dataset.id)) el.remove();
    let prev = null;
    for (const j of mine) {
      const place = j.status === "queued" ? gens.jobs.filter((x) => x.status === "queued").indexOf(j) : -1;
      const sig = `${j.status}|${j.stage}|${place}|${j.slides?.length}`;
      let el = grid.querySelector(`[data-id="${j.id}"]`);
      if (!el) {
        el = document.createElement("article");
        el.className = "gen enter";
        el.dataset.id = j.id;
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("enter")));
      }
      if (gens.sig[j.id] !== sig || !el.innerHTML) {
        el.dataset.status = j.status;
        el.innerHTML = genCard(j);
        gens.sig[j.id] = sig;
      }
      const want = prev ? prev.nextSibling : grid.firstChild;
      if (want !== el) grid.insertBefore(el, want);
      prev = el;
    }
  }
  genDock();
  genNavDots();
}
/* Every tab: a small dock with what's running, and a dot on each account that has work in line. */
function genDock() {
  let dock = document.getElementById("gen-dock");
  const run = gens.jobs.filter((j) => j.status === "running");
  const wait = gens.jobs.filter((j) => j.status === "queued");
  if (!dock) {
    dock = document.createElement("div");
    dock.id = "gen-dock";
    document.body.appendChild(dock);
  }
  dock.classList.toggle("on", run.length + wait.length > 0);
  if (!run.length && !wait.length) return;
  dock.innerHTML = `<div class="dock-h"><i class="spin"></i><b>Generating</b><span>${run.length} running · ${wait.length} queued</span></div>${run
    .map((j) => `<a href="#${esc(j.handle)}" class="dock-row"><span>${esc(GEN_NAMES[j.handle] || `@${j.handle}`)}</span><small>${esc(j.stage || "Starting")} · <span data-since="${j.startedAt}">${genAgo(j.startedAt)}</span></small><em style="--p:${genProgress(j)}"></em></a>`)
    .join("")}`;
}
/* Rough progress from the step a run is on, for the bar under it. */
function genProgress(j) {
  const s = j.stage || "";
  const m = s.match(/Saving slide (\d+) of (\d+)/);
  if (m) return 0.7 + (0.3 * +m[1]) / +m[2];
  return { Starting: 0.03, "Signing in to the sandbox": 0.08, "Opening Assembly": 0.15, "Typing the prompt": 0.2, "Stanley is writing": 0.4, "Laying out the slides": 0.6 }[s] ?? 0.1;
}
function genNavDots() {
  const busy = new Set(gens.jobs.filter((j) => j.status === "running" || j.status === "queued").map((j) => j.handle));
  for (const a of document.querySelectorAll("#nav a")) {
    const h = a.getAttribute("href").slice(1);
    a.classList.toggle("busy", busy.has(h));
  }
}
setInterval(() => {
  for (const el of document.querySelectorAll("[data-since]")) el.textContent = genAgo(+el.dataset.since);
}, 1000);

async function genPost(path, body) {
  await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  genPoll();
}
function genAdd(form) {
  const prompt = form.prompt.value.trim();
  if (!prompt) return;
  genPost("/audit/api/gens", { handle: document.getElementById("gens").dataset.h, prompt, count: +form.count.value });
  form.prompt.value = "";
}
function genAgain(id) { genPost(`/audit/api/gens/${id}/retry`); }
function genCancel(id) { genPost(`/audit/api/gens/${id}/cancel`); }
function genAll(handle) {
  const prompts = [...new Set(gens.jobs.filter((j) => j.handle === handle).map((j) => j.prompt))];
  if (prompts.length) genPost("/audit/api/gens", { handle, prompts });
}
/* Called after every page draw. */
function genMount(tab, view) {
  gens.sig = {};
  if (!["fonts", "devices"].includes(tab)) {
    view.insertAdjacentHTML("beforeend", genSection(tab));
  }
  genPaint();
  if (!gens.started) {
    gens.started = true;
    genPoll();
  }
}

document.head.insertAdjacentHTML("beforeend", `<style>
  .gen-form { display: flex; gap: 8px; flex-wrap: wrap; margin: 18px 0 6px; }
  .gen-form input { flex: 1 1 320px; font: inherit; font-size: 14px; padding: 10px 14px; border: 1px solid #e4e4e4; border-radius: 10px; outline: none; transition: border-color .2s, box-shadow .2s; }
  .gen-form input:focus { border-color: #111; box-shadow: 0 0 0 3px rgba(17,17,17,.06); }
  .gen-form select { font: inherit; border: 1px solid #e4e4e4; border-radius: 10px; padding: 0 10px; background: #fff; }
  .gen-form button { font: inherit; font-weight: 500; border: 0; border-radius: 10px; padding: 10px 18px; background: #111; color: #fff; cursor: pointer; transition: transform .15s var(--ease-out, ease), opacity .2s; }
  .gen-form button:active { transform: scale(.97); }
  .gen-form .ghost-btn { background: #fff; color: #111; border: 1px solid #e4e4e4; }
  .gen-sum { color: #888; font-size: 13px; margin: 10px 0 0; min-height: 1.5em; }
  .gen-sum b { color: #111; font-weight: 500; }
  .gen-grid { display: grid; gap: 4px; margin-top: 8px; }
  .gen { padding: 16px 0; border-top: 1px solid #f0f0f0; transition: opacity .45s var(--ease-out, ease), transform .45s var(--ease-out, ease); }
  .gen.enter { opacity: 0; transform: translateY(10px); }
  .gen-h { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
  .gen-h q { font-weight: 500; quotes: "“" "”"; }
  .pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; border-radius: 999px; padding: 3px 10px; background: #f4f4f4; color: #666; font-variant-numeric: tabular-nums; }
  .pill.run { background: #111; color: #fff; }
  .pill.ok { background: #eef7f0; color: #1a7f37; }
  .pill.bad { background: #fdeeee; color: #c4352b; }
  .pill .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: genPulse 1.4s ease-in-out infinite; }
  .spin { width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid currentColor; border-right-color: transparent; animation: genSpin .8s linear infinite; flex: none; }
  .gen-rail { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; scroll-snap-type: x mandatory; scrollbar-width: thin; }
  .gen-sl { flex: none; width: 176px; aspect-ratio: 4 / 5; border-radius: 6px; overflow: hidden; background: #f2f2f2; scroll-snap-align: start; animation: genIn .5s var(--ease-out, ease) both; animation-delay: calc(var(--i) * 60ms); }
  .gen-sl img { width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in; }
  .ghost .gen-sl { animation: genIn .5s var(--ease-out, ease) both calc(var(--i) * 60ms); background: linear-gradient(100deg, #f2f2f2 30%, #fafafa 50%, #f2f2f2 70%) 0 0 / 300% 100%; animation-name: genIn, genShimmer; animation-duration: .5s, 1.6s; animation-iteration-count: 1, infinite; animation-timing-function: ease-out, linear; }
  .gen[data-status="queued"] { padding: 10px 0; }
  .gen[data-status="queued"] .gen-h { margin-bottom: 0; }
  .gen[data-status="queued"] .gen-h q { font-weight: 400; color: #555; }
  .gen-h .rm { margin-left: auto; font: inherit; font-size: 12px; border: 0; background: none; color: #999; cursor: pointer; }
  .gen-h .rm:hover { color: #111; }
  .gen-f { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #999; }
  .gen-f button { font: inherit; font-size: 12px; border: 0; background: none; color: #555; cursor: pointer; padding: 4px 0; }
  .gen-f button:hover { color: #111; }
  .gen-err { color: #c4352b; font-size: 13px; margin: 0 0 6px; }
  #gen-dock { position: fixed; right: 20px; bottom: 20px; z-index: 9; width: min(300px, calc(100vw - 40px)); background: rgba(255,255,255,.92); backdrop-filter: blur(12px); border: 1px solid #ececec; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.08); padding: 12px 14px; font-size: 13px; transform: translateY(16px) scale(.98); opacity: 0; pointer-events: none; transition: opacity .3s var(--ease-out, ease), transform .4s var(--ease-out, ease); }
  #gen-dock.on { opacity: 1; transform: none; pointer-events: auto; }
  .dock-h { display: flex; align-items: center; gap: 8px; }
  .dock-h span { margin-left: auto; color: #999; font-size: 12px; font-variant-numeric: tabular-nums; }
  .dock-row { display: grid; grid-template-columns: 1fr; gap: 2px; margin-top: 10px; color: inherit; text-decoration: none; }
  .dock-row small { color: #888; font-variant-numeric: tabular-nums; }
  .dock-row em { display: block; height: 2px; border-radius: 2px; background: #eee; position: relative; overflow: hidden; margin-top: 4px; }
  .dock-row em::after { content: ""; position: absolute; inset: 0; transform-origin: left; transform: scaleX(var(--p)); background: #111; transition: transform .8s var(--ease-out, ease); }
  nav a.busy::after { content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #6355ff; margin-left: 6px; vertical-align: 2px; animation: genPulse 1.4s ease-in-out infinite; }
  @keyframes genSpin { to { transform: rotate(360deg); } }
  @keyframes genPulse { 50% { opacity: .3; } }
  @keyframes genShimmer { to { background-position: -150% 0; } }
  @keyframes genIn { from { opacity: 0; transform: translateY(8px); } }
  @media (prefers-reduced-motion: reduce) { .spin, .pill .dot, nav a.busy::after, .ghost .gen-sl, .gen-sl { animation: none; } .gen, #gen-dock { transition: none; } }
</style>`);
