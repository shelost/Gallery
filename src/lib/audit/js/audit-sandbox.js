/* Sandbox carousels drawn from their live drafts by the Assembly editor's own renderer (audit-render.js,
   bundled from sahasra's scripts/assembly-audit/render-entry.ts): a row fills in slide by slide while
   Stanley writes it, the expanded view edits it in Assembly's own carousel editor (audit-editor.js), and the
   arrow saves its slides as PNGs.
   Carousels from before drafts were kept show their screenshots and offer to run again. */
const RENDER = () => (window.__auditRender ??= import("/audit/js/audit-render.js"));
const drafts = {}; // "<handle>/<id>" -> the draft, once fetched
const shots = new Map(); // a slide's draft + width -> Promise<object URL>
const PH = 7; // grey slides a carousel starts with, the usual length

/* Drawing a slide takes the main thread ~13 ms, so the list's slides are drawn one per idle moment rather
   six at once: scrolling and animations keep their frames. The editor's large slide (1080) goes straight away. */
let renderChain = Promise.resolve();
const idle = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 150 }) : setTimeout(ok, 16)));
function renderSoon(draft, i, width) {
  if (width >= 1080) return RENDER().then((r) => r.renderSlide(draft, i, width));
  const job = renderChain.then(idle).then(() => RENDER()).then((r) => r.renderSlide(smallPhotos(draft, i), i, width));
  renderChain = job.catch(() => {});
  return job;
}
/* A list slide is drawn 540 wide, so it is drawn from an 800px copy of its photo rather than the original
   (often 1-2 MB). Only the address changes: the renderer keys faces and subjects by path, which stays the same. */
const smallPhoto = (u) => (typeof u === "string" && THUMBABLE.test(u) ? `${u}?w=800` : u);
function smallPhotos(draft, i) {
  const sl = draft.slides[i];
  if (!sl?.photoUri || !THUMBABLE.test(sl.photoUri)) return draft;
  const slides = draft.slides.slice();
  slides[i] = { ...sl, photoUri: smallPhoto(sl.photoUri) };
  return { ...draft, slides };
}
function slideUrl(draft, i, width = 540) {
  const key = `${width}|${draft.aspectRatio || ""}|${JSON.stringify(draft.slides[i])}`;
  if (!shots.has(key)) {
    shots.set(key, renderSoon(draft, i, width).then((b) => URL.createObjectURL(b)));
    if (shots.size > 500) {
      const [k, v] = shots.entries().next().value;
      shots.delete(k);
      v.then((u) => setTimeout(() => URL.revokeObjectURL(u), 3e4), () => {});
    }
  }
  return shots.get(key);
}
const jobKey = (j) => `${j.handle}/${j.id}`;
/* A cloud carousel comes with its words not yet placed (nothing in the cloud can measure text): the
   editor's own placement runs here, once its fonts are in, then it draws like any other. */
async function placed(d) {
  if (!d?.slides || !d.cloud || d.cloud.placed) return d;
  const r = await RENDER();
  const out = await r.settle(d, d.cloud.place, d.cloud.subjects || []);
  return { ...out, cloud: { ...d.cloud, placed: true } };
}
async function draftOf(j) {
  const k = jobKey(j);
  if (!(k in drafts)) drafts[k] = j.carousel ? await placed(await getJson(`${j.handle}/gens/${j.id}/carousel.json`)) : null;
  return drafts[k];
}

/* Fill a rail with a draft's slides; while it is still being written, grey slides stand for the rest. */
function fillRail(rail, draft, writing) {
  const n = draft?.slides?.length || 0;
  const want = writing ? Math.max(PH, n + 1) : n;
  const figs = $$("figure", rail);
  for (let i = figs.length; i < want; i++) {
    rail.insertAdjacentHTML("beforeend", `<figure class="sl lv ph" data-i="${i}"><img alt="" decoding="async"><span class="n">${i + 1}</span></figure>`);
    if (figs.length) slideAdded(rail.lastElementChild);
  }
  $$("figure", rail).slice(want).forEach((f) => f.remove());
  for (let i = 0; i < n; i++) {
    const fig = $$("figure", rail)[i];
    slideUrl(draft, i).then((u) => {
      const img = $("img", fig);
      if (img.getAttribute("src") === u) return;
      img.onload = () => { if (fig.classList.contains("ph")) slideArrived(fig); fig.classList.remove("ph"); };
      // The drawn slide replaces the saved picture's thumbnails (srcset would win over src).
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      delete img.dataset.full;
      img.src = u;
    }, () => fig.classList.add("bad"));
  }
}

/* ---------- Rows ---------- */
const SB_ICON = {
  open: `<svg viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  zip: `<svg viewBox="0 0 16 16"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  note: `<svg viewBox="0 0 16 16"><path d="M2.75 3.75a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7l-2.75 2.5v-2.5h-.5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  remove: `<svg viewBox="0 0 16 16"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.55 8.5h5.9l.55-8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  again: `<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
const iconBtn = (act, icon, label) => `<button type="button" class="ib" data-act="${act}" aria-label="${label}" title="${label}">${SB_ICON[icon]}</button>`;
function genRow(j, fresh, who) {
  const g = state.grades?.[gradeKey(j)];
  const shots = j.slides.map((f, i) => `<figure class="sl lv" data-i="${i}"><img loading="lazy" decoding="async" src="${esc(src(`${j.handle}/gens/${j.id}/${f}`))}" alt=""><span class="n">${i + 1}</span></figure>`).join("");
  return `<article class="mj-row ${fresh ? "fresh" : ""}" data-job="${esc(j.id)}" data-h="${esc(j.handle)}" data-flip-id="${rowFid(j.handle, j.id)}">
    <div class="mj-s rail" data-act="open">${shots}</div>
    <aside class="mj-m">${who ? whoTag(j.handle) : ""}<p class="mj-p">${esc(cap1(j.prompt))}</p>
      <div class="mj-x">${g?.grade ? `<span class="mj-g">${g.grade}/5</span>` : ""}${(() => { const v = versionAt(madeAt(j)); return v ? `<a class="mj-ver" href="/carousel/changelog#v${esc(v)}" title="Made on engine v${esc(v)}">v${esc(v)}</a>` : ""; })()}${j.carousel ? "" : `<span class="mj-baked" title="Made before drafts were kept: its slides are pictures">Pictures</span>`}<span class="sp"></span>${iconBtn("feedback", "note", "Leave feedback").replace("<button", '<button aria-expanded="false"')}${iconBtn("open", "open", "Open")}${iconBtn("zip", "zip", "Download slides as PNGs")}${iconBtn("again", "again", j.carousel ? "Run again" : "Run again as a live carousel")}<i class="mj-x-sep"></i>${iconBtn("remove", "remove", "Remove from Jobs")}</div>
      ${fbHtml()}${notesHtml(j)}
    </aside></article>`;
}
/* Whose carousel a row is, on the Jobs page where every creator's share one list. */
const whoTag = (h) => `<a class="mj-who" href="${esc(pathOf(h, "sandbox"))}">${avatarImg(h)}<span>${esc(nameOf(h))}</span></a>`;
/* The creator the sandbox rows are for: one on their Sandbox page, every creator (null) on Jobs. */
const scopeH = () => (state.tab === "jobs" ? null : cur?.h);
/* On Jobs a failed request stays for three hours, so one bad afternoon does not bury what is running. */
const inScope = (q, h = scopeH()) => (h ? q.handle === h : q.status !== "failed" || Date.now() - Date.parse(q.endedAt || q.at) < 108e5);
/* The Mac sandbox's own requests, in the order its runner takes them (src/lib/audit/queue-order.js, the same rule):
   a prompt typed on this page before anything a script queued, then a batch re-run (`redo`) after the rest, oldest first. */
const onMac = (q) => q.engine !== "cloud";
const macOnline = () => !!state.mac && Date.now() - Date.parse(state.mac.at) < 9e4;
const isManual = (q) => q?.source === "manual";
const takeOrder = (a, b) => isManual(b) - isManual(a) || !!a.redo - !!b.redo || (a.at || "").localeCompare(b.at || "");
const macWaiting = () => state.queue.filter((q) => onMac(q) && q.status === "queued").sort(takeOrder);
function macQueued(q) {
  if (!macOnline()) return "Queued on the Mac · its sandbox is offline";
  const n = macWaiting().findIndex((w) => w.id === q.id) + 1, max = state.mac.max;
  return `Queued on the Mac · ${n > 1 ? `${n - 1} ahead` : "next"}${max ? `, it writes ${max} at a time` : ""}`;
}
/* What the Mac has, for the status line beside the cloud's: nothing when it has no requests. */
function macLine() {
  const run = state.queue.filter((q) => onMac(q) && q.status === "running").length, wait = macWaiting().length;
  if (!run && !wait) return "";
  return ` · Mac: ${[run && `${run} writing`, wait && `${wait} waiting`].filter(Boolean).join(", ")}${macOnline() ? "" : " (offline)"}`;
}
/* Asked for and not back yet: grey slides at once, then the carousel as Stanley writes it. */
function pendingRows(h) {
  const mine = state.queue.filter((q) => inScope(q, h) && q.status !== "done").sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  return mine.map((q) => {
    const st = q.status === "running" ? runningLine(q) : q.status === "failed" ? `Didn't finish: ${esc(q.error || "the sandbox stopped")}` : q.engine === "cloud" ? "Waiting for a free worker" : macQueued(q);
    // A failed request is one line with its reason, not a row of empty slides.
    if (q.status === "failed") return `<article class="mj-row pend failed" data-q="${esc(q.id)}" data-st="failed" data-flip-id="${fid(`q-${q.id}`)}"><p class="mj-fail">${h ? "" : `${esc(nameOf(q.handle))} · `}<b>${esc(cap1(q.prompt))}</b> ${st}</p></article>`;
    return `<article class="mj-row pend ${esc(q.status)}" data-q="${esc(q.id)}" data-st="${esc(q.status)}" data-flip-id="${fid(`q-${q.id}`)}"${q.plan ? ' data-plan="1"' : ""}><div class="mj-s rail">${Array.from({ length: q.plan?.slides || PH }, (_, i) => phSlide(i)).join("")}</div>
      <aside class="mj-m">${h ? "" : whoTag(q.handle)}<p class="mj-p">${esc(cap1(q.prompt))}</p>${q.plan ? angleHtml(q) : ""}<div class="mj-x"><span class="mj-st">${st}</span></div>${q.status === "running" ? `<div class="mj-eta"><i style="--p:${etaPart(q).toFixed(3)}"></i></div>` : ""}</aside></article>`;
  }).join("");
}
/* How long a carousel takes, from the runs already done: the time until Stanley's first draft
   (planning) and the whole run. Recent requests give both; older carousels give only the whole. */
const midSecs = (xs) => median(xs.filter((x) => x > 0)) || 0;
function typical() {
  const done = state.queue.filter((q) => q.status === "done" && q.startedAt && q.endedAt);
  const total = midSecs(done.map((q) => (Date.parse(q.endedAt) - Date.parse(q.startedAt)) / 1000)) || midSecs((state.gens?.jobs || []).map((j) => Number(j.seconds))) || 150;
  const plan = midSecs(done.map((q) => (q.liveAt ? (Date.parse(q.liveAt) - Date.parse(q.startedAt)) / 1000 : 0))) || Math.round(total * 0.6);
  return { total, plan };
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const elapsed = (q) => Math.max(0, (Date.now() - Date.parse(q.startedAt || q.at)) / 1000);
/* What a request is doing now, in a few words. */
function stageOf(q) {
  if (q.status === "queued") return q.engine === "cloud" ? "Waiting for a cloud worker" : macQueued(q);
  if (!q.live) return q.plan ? `Planned ${q.plan.slides} slides` : "Planning";
  return q.slides ? `Writing slide ${q.slides + 1}` : "Writing the slides";
}
function runningLine(q) {
  const { total, plan } = typical(), t = elapsed(q), left = Math.max(0, total - t);
  const stage = q.live || q.plan ? stageOf(q) : `Planning, usually ~${clock(plan)}`;
  return `${stage} · ${clock(t)}${left > 5 ? ` · about ${Math.ceil(left / 60)} min left` : " · finishing"}`;
}
/* How far along: slides written out of the usual count once they are coming, else time against the usual run. */
const etaPart = (q) => Math.min(0.97, Math.max(q.slides ? q.slides / PH : 0, elapsed(q) / typical().total));
setInterval(() => { if ((state.tab === "jobs" || state.view === "sandbox") && state.queue.some((q) => inScope(q) && (q.status === "running" || q.status === "queued"))) sandboxPending(); }, 1000);

const liveSeen = {};
function drawLive(q) {
  const rail = $(`[data-q="${CSS.escape(q.id)}"] .rail`);
  if (!rail || !q.live || liveSeen[q.id] === q.live) return;
  liveSeen[q.id] = q.live;
  getJson(`${q.handle}/gens/${q.jobId}/live.json`).then(placed).then((d) => d?.slides && assemble(q, rail, d)).catch(() => {});
}

/* ---------- A carousel being assembled, as in the editor, from what the run has really done ----------
   Nothing here is staged: each beat is a change the runner reported. The plan lands (the rail takes its
   slide count, the angle shows under the prompt), then each new draft is compared with the one shown,
   slide by slide: a photo that was picked drops into its slide, and each line Stanley wrote or moved
   appears where it was placed, in the editor's selection frame for a moment. Every layer is the editor's
   own renderer; when a beat ends the slide is one picture again. A newer draft that comes mid-beat stacks
   on top and plays from there, so nothing waits and nothing jumps. */
const phSlide = (i) => `<figure class="sl lv ph" data-i="${i}"><img alt=""><span class="n">${i + 1}</span></figure>`;
const angleHtml = (q) => `<p class="mj-angle">${esc(q.plan.claim)}</p>`;
/* A strong ease-out, as cubic-bezier(.23, 1, .32, 1) reads: every beat starts at once and settles. */
const asmEase = (t) => 1 - Math.pow(1 - t, 3.2);

/* The rail holds `want` slides: empty ones come in at the end, empty extras go. Slides with something on them stay. */
function railSlots(rail, want, animate) {
  const figs = $$("figure", rail);
  const added = [];
  for (let i = figs.length; i < want; i++) {
    rail.insertAdjacentHTML("beforeend", phSlide(i));
    added.push(rail.lastElementChild);
  }
  const extra = figs.slice(want).filter((f) => f.classList.contains("ph") && !$(".asm", f));
  if (!animate || RM) {
    extra.forEach((f) => f.remove());
    return;
  }
  // The new ones arrive as one short wave, gaps shrinking; the empties that aren't needed leave together.
  added.forEach((f, k) => gsap.fromTo(f, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.22, ease: asmEase, delay: Math.min(0.12, 0.05 * Math.sqrt(k)), clearProps: "opacity,transform" }));
  extra.forEach((f) => gsap.to(f, { opacity: 0, scale: 0.96, duration: 0.16, ease: asmEase, onComplete: () => f.remove() }));
}

/* The plan arriving: the slide count it set, and its angle under the prompt. */
function planIn(row, q) {
  if (!q.plan || row.dataset.plan) return;
  row.dataset.plan = "1";
  const rail = $(".rail", row);
  const drawn = $$("figure", rail).filter((f) => $(".asm", f)).length;
  railSlots(rail, Math.max(q.plan.slides, drawn), true);
  $(".mj-p", row)?.insertAdjacentHTML("afterend", angleHtml(q));
  const a = $(".mj-angle", row);
  if (a && !RM) gsap.fromTo(a, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.24, ease: asmEase, clearProps: "opacity,transform" });
}

/* What a slide shows, to tell a new draft from the last: its photo, and each line with its look and place. */
const asmShown = {}; // "<request id>:<slide>" -> { photo, texts: Map(id -> key) }
const asmGen = new WeakMap(); // figure -> the newest beat started on it
const lineKey = (t) => JSON.stringify([t.text, t.textStyle, t.transform]);
const linesOf = (sl) => new Map((sl.textItems || []).filter((t) => String(t.text || "").trim()).map((t) => [t.id, lineKey(t)]));
const withLines = (draft, i, keep) => ({ ...draft, slides: draft.slides.map((s, j) => (j === i ? { ...s, textItems: (s.textItems || []).filter((t) => keep(t)) } : s)) });

function asmLayer(box, url, clip) {
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  img.src = url;
  if (clip) img.style.clipPath = clip;
  box.append(img);
  return img;
}
const insetOf = (b, pad = 0.015) => `inset(${Math.max(0, (b.cy - b.h / 2 - pad) * 100)}% ${Math.max(0, (1 - b.cx - b.w / 2 - pad) * 100)}% ${Math.max(0, (1 - b.cy - b.h / 2 - pad) * 100)}% ${Math.max(0, (b.cx - b.w / 2 - pad) * 100)}%)`;

async function assemble(q, rail, draft) {
  const n = draft.slides.length;
  railSlots(rail, Math.max(q.plan?.slides || 0, n, q.plan ? 0 : Math.max(PH, n + 1)), true);
  const figs = $$("figure", rail);
  let lead = -1;
  const beats = [];
  for (let i = 0; i < n; i++) {
    const fig = figs[i], sl = draft.slides[i], key = `${q.id}:${i}`;
    const was = asmShown[key];
    const photo = sl.photoUri || "";
    const lines = linesOf(sl);
    if (!was && !photo && !lines.size) continue; // a slide not started yet stays an empty slot
    const fresh = !$(".asm", fig); // a slide the page hasn't drawn yet (or a redrawn row)
    const photoNew = !was || was.photo !== photo;
    const newLines = [...lines].filter(([id, k]) => was?.texts.get(id) !== k).map(([id]) => id);
    const gone = was ? [...was.texts.keys()].some((id) => !lines.has(id)) : false;
    if (!fresh && !photoNew && !newLines.length && !gone) continue;
    asmShown[key] = { photo, texts: lines };
    // A row drawn again (another request changed) shows what it already showed, still.
    beats.push({ fig, i, still: fresh && was && !photoNew && !newLines.length && !gone, photoNew, newLines });
    lead = i;
  }
  if (!beats.length) return;
  const R = await RENDER();
  for (const b of beats) {
    const { fig, i } = b;
    const keep = new Set(b.newLines);
    const [full, base] = await Promise.all([slideUrl(draft, i), b.still || !keep.size ? null : slideUrl(withLines(draft, i, (t) => !keep.has(t.id)), i)]).catch(() => [null, null]);
    if (!full || !fig.isConnected) continue;
    const gen = (asmGen.get(fig) || 0) + 1;
    asmGen.set(fig, gen);
    let box = $(".asm", fig);
    if (!box) {
      fig.insertAdjacentHTML("afterbegin", `<div class="asm"></div>`);
      box = $(".asm", fig);
    }
    fig.classList.remove("ph");
    const tweens = [];
    const collapse = () => {
      if (asmGen.get(fig) !== gen) return; // a newer beat owns the slide now
      const last = asmLayer(box, full);
      [...box.children].forEach((c) => c !== last && c.tagName === "IMG" && c.remove());
    };
    if (b.still || RM) {
      // Reduced motion: each change simply appears, the slide as it now is.
      if (RM && !b.still) tweens.push(gsap.fromTo(asmLayer(box, full), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }));
      else asmLayer(box, full);
    } else {
      // The photo is the lead: it drops into its slide, the slide's other lines riding on it.
      const under = base || full;
      if (b.photoNew) tweens.push(gsap.fromTo(asmLayer(box, under), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.24, ease: asmEase }));
      else if (base) tweens.push(gsap.fromTo(asmLayer(box, base), { opacity: 0 }, { opacity: 1, duration: 0.14, ease: asmEase }));
      // Each new line lands where it was placed, just after its photo, with the editor's selection frame on it.
      const at = b.photoNew ? 0.1 : 0;
      const frames = R.textBoxes(draft, i);
      b.newLines.forEach((id, k) => {
        const f = frames.find((x) => x.id === id);
        if (!f) return;
        const delay = at + 0.06 * Math.sqrt(k);
        tweens.push(gsap.fromTo(asmLayer(box, full, insetOf(f)), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: asmEase, delay }));
        const sel = document.createElement("i");
        sel.className = "asm-sel";
        Object.assign(sel.style, { left: `${(f.cx - f.w / 2) * 100}%`, top: `${(f.cy - f.h / 2) * 100}%`, width: `${f.w * 100}%`, height: `${f.h * 100}%` });
        box.append(sel);
        gsap.timeline({ delay, onComplete: () => sel.remove() })
          .fromTo(sel, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: asmEase })
          .to(sel, { opacity: 0, duration: 0.18, ease: asmEase }, "+=0.6");
      });
    }
    if (tweens.length) Promise.all(tweens.map((t) => t.then())).then(collapse);
    else collapse();
  }
  // The slide being worked on is the selected one, as in the editor's filmstrip, and kept in view.
  figs.forEach((f, i) => f.classList.toggle("at", i === lead));
  const fig = figs[lead];
  // Not while someone is looking along it: a pointer on it, or a finger that swiped it in the last few seconds (audit-mobile.js).
  if (fig && !rail.matches(":hover") && !(Date.now() - (+rail.dataset.touched || 0) < 5000)) {
    const r = fig.getBoundingClientRect(), box = rail.getBoundingClientRect();
    if (r.left < box.left || r.right > box.right) rail.scrollTo({ left: rail.scrollLeft + r.left - box.left - 8, behavior: RM ? "auto" : "smooth" });
  }
}
/* Jobs: every request not back yet, one line each, so a glance says what the workers are doing. */
const waitLine = (q) => (q.status === "running" ? clock(elapsed(q)) : `waiting ${clock(elapsed(q))}`);
function runningTable() {
  const open = state.queue
    .filter((q) => q.status === "running" || q.status === "queued")
    .sort((a, b) => (a.status !== b.status ? (a.status === "running" ? -1 : 1) : a.status === "queued" ? takeOrder(a, b) : (a.at || "").localeCompare(b.at || "")));
  if (!open.length) return "";
  return `<table class="mj-tab"><thead><tr><th>Creator</th><th>Prompt</th><th>Stage</th><th>Progress</th><th class="t">Time</th></tr></thead><tbody>${open
    .map((q) => `<tr data-run="${esc(q.id)}" class="${esc(q.status)}"><td>${whoTag(q.handle)}</td><td class="p">${esc(cap1(q.prompt))}</td><td class="st">${esc(stageOf(q))}${onMac(q) && q.status === "running" ? '<span class="mac"> · Mac</span>' : ""}</td><td class="pr"><span class="mj-eta"><i style="--p:${(q.status === "running" ? etaPart(q) : 0).toFixed(3)}"></i></span></td><td class="t">${waitLine(q)}</td></tr>`)
    .join("")}</tbody></table>`;
}
function runningTick() {
  const box = $("#mj-run");
  if (!box) return;
  const open = state.queue.filter((q) => q.status === "running" || q.status === "queued");
  const rows = $$("tr[data-run]", box);
  if (rows.length !== open.length || !open.every((q) => rows.some((r) => r.dataset.run === q.id && r.className === q.status))) {
    box.innerHTML = runningTable();
    return;
  }
  for (const q of open) {
    const r = $(`tr[data-run="${CSS.escape(q.id)}"]`, box);
    $(".st", r).innerHTML = `${esc(stageOf(q))}${onMac(q) && q.status === "running" ? '<span class="mac"> · Mac</span>' : ""}`;
    $(".t", r).textContent = waitLine(q);
    $(".pr i", r).style.setProperty("--p", (q.status === "running" ? etaPart(q) : 0).toFixed(3));
  }
}
function sandboxPending() {
  runningTick();
  const box = $("#mj-pending");
  if (!box) return;
  const mine = state.queue.filter((q) => inScope(q) && q.status !== "done");
  const rows = $$("[data-q]", box);
  $("#mj-runner") && ($("#mj-runner").innerHTML = runnerLine());
  if (!(rows.length === mine.length && mine.every((q) => rows.some((r) => r.dataset.q === q.id && r.dataset.st === q.status)))) {
    flipAround(() => {
      box.innerHTML = pendingRows(scopeH());
      $("#mj-count") && ($("#mj-count").textContent = jobsCount());
    });
    for (const q of mine) delete liveSeen[q.id];
  }
  for (const q of mine) {
    const row = $(`[data-q="${CSS.escape(q.id)}"]`, box);
    const st = $(".mj-st", row);
    if (st && q.status === "running") st.textContent = runningLine(q);
    const bar = $(".mj-eta i", row);
    if (bar) bar.style.setProperty("--p", etaPart(q).toFixed(3));
    planIn(row, q);
    drawLive(q);
  }
  queueKeep();
}
/* Rows with a draft redraw from it as they scroll into view, so edits show and nothing is a stale picture. */
const rowSeen = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    rowSeen.unobserve(e.target);
    const j = jobOf(e.target.dataset.h, e.target.dataset.job);
    if (j?.carousel) draftOf(j).then((d) => d?.slides && fillRail($(".rail", e.target), d, false));
  }
}, { rootMargin: "400px" });
function sandboxRowsAfter() {
  for (const r of $$(".mj-row[data-job]")) rowSeen.observe(r);
  for (const q of state.queue) if (inScope(q)) drawLive(q);
  const i = $("#mj-in");
  if (i) grow(i);
}
const jobOf = (h, id) => (state.gens?.jobs || []).find((j) => j.handle === h && j.id === id);

/* ---------- Prompt box: Enter (or ⌘/Ctrl+Enter) sends, Shift+Enter is a new line ---------- */
/* Grows with what's typed, easing from its old height to the new one. */
const grow = (t) => {
  const from = t.offsetHeight;
  t.style.height = "auto";
  const to = Math.min(t.scrollHeight, 200);
  t.style.height = `${from}px`;
  void t.offsetHeight;
  t.style.height = `${to}px`;
};
document.addEventListener("input", (e) => e.target.id === "mj-in" && grow(e.target));
document.addEventListener("keydown", (e) => {
  if (e.target.id !== "mj-in" || e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  $("#mj-form").requestSubmit();
});

/* Why the cloud said no, in words. */
const REFUSED = {
  "daily-cap": "Today's spending cap is reached. It resets at midnight UTC.",
  "visitor-busy": "You already have carousels being written. Try again when one finishes.",
  "visitor-hourly": "That's the hourly limit for one visitor. Try again in a little while.",
  "queue-full": "The queue is full right now. Try again in a minute.",
  "no-profile": "This creator isn't set up in the cloud yet.",
  offline: "The generator didn't answer. Try again in a minute.",
};
function refused(reason) {
  const el = $("#mj-runner");
  if (!el) return;
  el.innerHTML = `<i class="dot warn"></i>${esc(REFUSED[reason] || REFUSED.offline)}`;
  clearTimeout(refused.t);
  refused.t = setTimeout(() => (el.innerHTML = runnerLine()), 8000);
}
async function ask(h, prompt) {
  const r = await fetch("/audit/queue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: h, prompt }) }).then(
    async (x) => (x.ok ? x.json() : { refused: (await x.json().catch(() => ({}))).reason || "offline" }),
    () => ({ refused: "offline" }),
  );
  if (r?.refused) refused(r.refused);
  if (!r?.id) return null;
  state.queue = [r, ...state.queue];
  sandboxPending();
  liveBadge();
  return r;
}

/* ---------- PNG zip ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
/* A zip with each file stored as is (PNGs don't compress further). */
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.bytes), n = f.bytes.length;
    const h = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, name.length, 2]].forEach(([o, v, s]) => (s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true)));
    const c = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, name.length, 2], [42, off, 4]].forEach(([o, v, s]) => (s === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true)));
    parts.push(h, name, f.bytes);
    dir.push(c, name);
    off += 30 + name.length + n;
  }
  const size = dir.reduce((s, p) => s + p.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4]].forEach(([o, v, s]) => (s === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true)));
  return new Blob([...parts, ...dir, e], { type: "application/zip" });
}
async function jpgToPng(url) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const c = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight });
  c.getContext("2d").drawImage(img, 0, 0);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
async function downloadZip(j, btn) {
  btn?.classList.add("busy");
  try {
    const d = await draftOf(j);
    const blobs = d?.slides ? await RENDER().then((r) => Promise.all(d.slides.map((_, i) => r.renderSlide(d, i, 1080)))) : await Promise.all(j.slides.map((f) => jpgToPng(src(`${j.handle}/gens/${j.id}/${f}`))));
    const files = await Promise.all(blobs.map(async (b, i) => ({ name: `slide-${String(i + 1).padStart(2, "0")}.png`, bytes: new Uint8Array(await b.arrayBuffer()) })));
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(zip(files)), download: `${j.handle}-${j.id}.zip` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
  } finally {
    btn?.classList.remove("busy");
  }
}

/* ---------- Expanded view: the carousel large, in Assembly's own carousel action box ----------
   A carousel with a draft opens in the action box Assembly edits carousels in, as it is: the ovid engine's
   editor (sahasra packages/ovid-engine/src/editor, which Assembly imports too), bundled into
   audit-editor.js by scripts/audit-editor/build.mjs. Slides, captions and their text bar, filmstrip,
   4:5, Text and Image tools, the photo panel, close, and Download where Assembly has Schedule.
   Carousels from before drafts were kept show their pictures and offer to run again. */
const EDITOR = () => (window.__auditEditor ??= Promise.all([
  import("/audit/js/audit-editor.js"),
  new Promise((ok) => {
    const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/audit/js/audit-editor.css" });
    l.onload = l.onerror = ok;
    document.head.append(l);
  }),
]).then(([m]) => m, (e) => { window.__auditEditor = null; throw e; }));
const cx = { j: null, d: null, i: 0, ed: null, side: null, dirty: false }; // side: the picture view's notes
function libraryPhotos(h) {
  const lib = state.libs?.[h] || {};
  return [...(lib.photos || []), ...(lib.converted || []), ...(lib.originals || []).filter((p) => !p.words)].map((p) => ({ key: p.src, name: p.name || "", url: src(p.src) }));
}
function cxShell(html) {
  let el = $("#cx");
  if (!el) {
    document.body.insertAdjacentHTML("beforeend", `<div id="cx" role="dialog" aria-modal="true"></div>`);
    el = $("#cx");
  }
  el.innerHTML = html;
  return el;
}
async function openCx(j, at = 0) {
  if (!state.libs?.[j.handle]) getJson(`${j.handle}/library/library.json`).then((l) => { if (l) { state.libs[j.handle] = l; cx.j === j && cx.ed?.update({ photos: libraryPhotos(j.handle) }); } });
  const d = await draftOf(j);
  flushSave();
  cxDrop();
  Object.assign(cx, { j, d: d && structuredClone(d), i: Math.min(at, (d?.slides?.length || j.slides.length) - 1), dirty: false });
  let el;
  /* Without the action box's bundle (it lives in the private store, put there by scripts/audit-editor/build.mjs), a draft opens in the picture view. */
  const box = cx.d ? await EDITOR().catch(() => null) : null;
  if (cx.j !== j) return;
  if (box) {
    el = cxShell(`<div class="cx-ed"></div>`);
    el.classList.add("ed");
    cx.side = null;
    const { mountActionBox } = box;
    cx.d.selectedSlideIndex = cx.i;
    const download = (busy) => ({ label: busy ? "Saving slides…" : "Download", icon: "download", busy, onClick: () => {
      cx.ed?.update({ action: download(true) });
      downloadZip(j).finally(() => cx.j === j && cx.ed?.update({ action: download(false) }));
    } });
    cx.ed = mountActionBox($(".cx-ed", el), {
      draft: cx.d,
      nodeId: `audit-${j.handle}-${j.id}`,
      photos: libraryPhotos(j.handle),
      keepPlacement: true,
      onChange: (next, user) => cxEdit(j, next, user),
      onUpload: (blob) => uploadPhoto(j, blob),
      action: download(false),
      onClose: closeCx,
    });
    layButton();
  } else {
    el = cxShell(`<div class="cx-main"><div class="cx-stage"><img alt=""></div><div class="cx-strip"></div></div><aside class="cx-side"></aside><button type="button" class="cx-x" aria-label="Close">×</button>`);
    el.classList.remove("ed");
    cx.side = $(".cx-side", el);
    cxDraw();
    cxSide();
    if (cx.d) layButton();
  }
  el.classList.add("on");
  document.documentElement.style.overflow = "hidden";
  if (cx.ed) {
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: T(0.22), ease: "power2.out" });
    gsap.fromTo(".cx-ed", { scale: 0.97 }, { scale: 1, duration: T(0.35), ease: "expo.out" });
  } else cxIn(el, cx.from);
}
/* Takes the editor down, once the carousel view has faded out or another carousel opens in it. */
function cxDrop() {
  cx.ed?.unmount();
  cx.ed = null;
}
/* The action box fades; the picture view goes back into the slide it came from. */
function closeCx() {
  const el = $("#cx");
  if (!el?.classList.contains("on") || !cx.j) return;
  layClose();
  flushSave();
  const row = $(`.mj-row[data-job="${CSS.escape(cx.j.id)}"]`);
  if (row && cx.ed) fillRail($(".rail", row), cx.d, false);
  const back = row && $(`figure[data-i="${cx.i}"]`, row);
  const editing = !!cx.ed;
  cx.j = null;
  const done = () => {
    if (cx.j) return; // another carousel opened meanwhile
    el.classList.remove("on");
    document.documentElement.style.overflow = "";
    cxDrop();
  };
  if (editing) gsap.to(el, { opacity: 0, duration: T(0.16), ease: "power2.in", onComplete: done });
  else cxOut(el, back || cx.from, done);
}
const cxCount = () => cx.j.slides.length;
/* A carousel from before drafts: its pictures, large, with the strip under them. */
function cxDraw() {
  const { j, i } = cx;
  $("#cx .cx-stage img").src = src(`${j.handle}/gens/${j.id}/${j.slides[i]}`);
  const strip = $("#cx .cx-strip");
  if ($$("figure", strip).length !== cxCount() || strip.dataset.job !== j.id) {
    strip.dataset.job = j.id;
    strip.innerHTML = thumbify(Array.from({ length: cxCount() }, (_, k) => `<figure class="sl" data-cx="${k}"><img alt="" src="${esc(src(`${j.handle}/gens/${j.id}/${j.slides[k]}`))}"></figure>`).join(""));
  }
  $$("figure", strip).forEach((f, k) => f.classList.toggle("on", k === i));
}
/* A carousel from before drafts: its prompt, Run again, grade and notes beside its pictures. */
function cxSide() {
  const { j } = cx;
  if (!j || !cx.side) return;
  const g = state.grades?.[gradeKey(j)] || {}, k = esc(gradeKey(j));
  cx.side.innerHTML = `<p class="cx-p">${esc(cap1(j.prompt))}</p>
    <div class="cx-acts">${iconBtn("zip", "zip", "Download slides as PNGs")}<button type="button" class="pill" data-act="again">Run again as a live carousel</button></div>
    <div class="grade" role="group" aria-label="Grade">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${g.grade >= n ? "on" : ""}" data-grade="${n}" data-key="${k}" aria-label="${n} of 5">${n}</button>`).join("")}</div>
    <textarea class="gen-note" data-key="${k}" placeholder="What's off? Slide, words, photo, placement." rows="2">${esc(g.note || "")}</textarea>
    <p class="cx-hint">This one was made before carousels kept their drafts, so its slides are pictures. Run it again to get one you can edit.</p>`;
}
/* Every change the editor makes is kept at once, and saved once they have changed the carousel
   themselves. Turning to another slide changes nothing worth saving, and what the editor tidies by
   itself as it opens (a caption pulled inside the margins) is never alone written over Stanley's draft. */
function cxEdit(j, next, user) {
  if (cx.j !== j) return;
  const before = cx.d;
  cx.d = next;
  drafts[jobKey(j)] = next;
  if (user && !cx.dirty) cx.dirty = next.slides !== before.slides || next.aspectRatio !== before.aspectRatio;
  if (cx.dirty) scheduleSave();
}
async function uploadPhoto(j, blob) {
  const r = await fetch(`/audit/photo?handle=${encodeURIComponent(j.handle)}&id=${encodeURIComponent(j.id)}`, { method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob });
  if (!r.ok) throw new Error((await r.text().catch(() => "")) || "That photo couldn't be saved.");
  return (await r.json()).url;
}
let saveTimer = 0, savePending = null;
function scheduleSave() {
  const { j, d } = cx;
  savePending = () => fetch("/audit/carousel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: j.handle, id: j.id, carousel: d }) })
    .then((r) => r.ok, () => false)
    .then((ok) => { if (cx.j === j) cx.ed?.update({ saveError: !ok }); });
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 700);
}
function flushSave() {
  clearTimeout(saveTimer);
  const go = savePending;
  savePending = null;
  if (go) go();
}

document.addEventListener("click", (e) => {
  const t = e.target;
  const act = t.closest("[data-act]");
  const row = t.closest(".mj-row[data-job]");
  if (act && (row || t.closest("#cx"))) {
    const j = row ? jobOf(row.dataset.h, row.dataset.job) : cx.j;
    if (!j) return;
    const a = act.dataset.act;
    if (a === "open") { cx.from = t.closest("figure") || $(".rail figure", row); return openCx(j, Number(t.closest("[data-i]")?.dataset.i || 0)); }
    if (a === "zip") return downloadZip(j, act);
    if (a === "again") {
      act.disabled = true;
      return ask(j.handle, j.prompt).then((r) => { act.disabled = false; if (r) { closeCx(); $("#mj-pending")?.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" }); } });
    }
  }
  if (!$("#cx.on") || $("#cx.ed")) return;
  if (t.closest(".cx-x") || t.id === "cx") return closeCx();
  const thumb = t.closest("[data-cx]");
  if (thumb) { cx.i = Number(thumb.dataset.cx); cxDraw(); }
});
document.addEventListener("keydown", (e) => {
  if (!$("#cx.on")) return;
  if (e.key === "Escape") return closeCx();
  // The editor turns its own slides with ← and →.
  if ($("#cx.ed") || e.target.closest("textarea, input")) return;
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  cx.i = (cx.i + step + cxCount()) % cxCount();
  cxDraw();
});

/* ---------- Motion for the summary: tiles settle in, figures count up; the folded analysis lays out when opened ---------- */
function summaryIn() {
  const tiles = $$(".sb .sb-t, .bento .tile");
  if (!tiles.length || RM) return;
  gsap.from(tiles, { opacity: 0, y: 12, scale: 0.985, duration: 0.5, ease: "expo.out", stagger: { each: 0.045, from: "start" }, clearProps: "opacity,transform" });
  for (const b of $$(".sb-num b, .sb-place b")) {
    const m = b.textContent.match(/^(-?\d+(?:\.\d+)?)(%?)$/);
    if (!m) continue;
    const to = Number(m[1]), dp = (m[1].split(".")[1] || "").length, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.1, ease: "power3.out", delay: 0.15, onUpdate: () => (b.textContent = `${o.v.toFixed(dp)}${m[2]}`) });
  }
}
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d.matches?.("details.more") || !d.open) return;
  afterDeep();
  gsap.from(d.children[1] ? [...d.children].slice(1) : [], { opacity: 0, y: 10, duration: T(0.5), ease: "expo.out", stagger: T(0.03) });
}, true);

/* ---------- Jobs: every creator's sandbox carousels in one list, as on Midjourney ----------
   One prompt bar with a creator picker; what is running or queued on top, filling in slide by slide
   as Stanley writes it; then the newest finished carousels, each marked with whose it is. */
const madeAt = (j) => (typeof j.createdAt === "number" ? j.createdAt : Date.parse(j.createdAt) || 0);
const SANDBOX_CREATORS = () => CREATORS.filter((h) => !REELS.includes(h));
function jobsCount() {
  const run = state.queue.filter((q) => q.status === "running").length, wait = state.queue.filter((q) => q.status === "queued").length;
  return [run && `${run} writing`, wait && `${wait} queued`].filter(Boolean).join(" · ") || "Nothing running";
}
/* Create's running and waiting rows sit above the finished carousels, and the queue arrives after the first paint. Until it
   does, the space they took last time is held open, so the carousels below don't jump down a screen when it lands. */
const QUEUE_H = "carousel:queue-h";
function queueHold() {
  if (state.queueIn) return "";
  let h = 0;
  try { h = +localStorage.getItem(QUEUE_H) || 0; } catch {}
  return h ? ` style="min-height:${Math.min(h, 4000)}px"` : "";
}
function queueKeep() {
  if (!state.queueIn || state.tab !== "jobs") return;
  const h = ($("#mj-run")?.offsetHeight || 0) + ($("#mj-pending")?.offsetHeight || 0);
  try { localStorage.setItem(QUEUE_H, String(h)); } catch {}
}
function jobsView() {
  const jobs = (state.gens?.jobs || []).filter((j) => !j.status || j.status === "done").sort((a, b) => madeAt(b) - madeAt(a)).slice(0, 60);
  const groups = [];
  for (const j of jobs) {
    const day = DAY(j.createdAt);
    (groups.at(-1)?.[0] === day ? groups.at(-1)[1] : groups[groups.push([day, []]) - 1][1]).push(j);
  }
  const pick = SANDBOX_CREATORS().includes(state.jobsFor) ? state.jobsFor : "jayhoovy";
  return `<section class="wide sbx jobs">
    <form class="mj-bar" id="mj-form" autocomplete="off">
      <textarea id="mj-in" name="prompt" rows="1" maxlength="600" placeholder="What should they post about?" aria-label="Prompt"></textarea>
      <div class="mj-foot"><label class="mj-pick"><span class="mj-pick-av">${avatarImg(pick)}</span><select id="mj-h" aria-label="Creator">${SANDBOX_CREATORS().map((h) => `<option value="${esc(h)}" ${h === pick ? "selected" : ""}>${esc(nameOf(h))}</option>`).join("")}</select></label><span class="sp"></span><kbd>↵</kbd>
      <button type="submit" class="mj-go" aria-label="Generate"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    </form>
    <div class="mj-under"><span class="mj-runner" id="mj-runner">${runnerLine()}</span></div>
    <p class="mj-sum" id="mj-count">${jobsCount()}</p>
    <div id="mj-run"${queueHold()}>${runningTable()}</div>
    <div id="mj-pending">${pendingRows(null)}</div>
    ${groups.map(([day, js]) => `<h3 class="mj-day" data-toc data-toc-title="${esc(day)}" data-flip-id="${fid(`d-${day}`)}">${esc(day)}</h3>${js.map((j) => genRow(j, false, true)).join("")}`).join("")}
  </section>`;
}
function jobsAfter() {
  sandboxRowsAfter();
  queueKeep();
  // A picture seen before is shown at once on a redraw; only a first arrival fades up.
  for (const img of $$('.mj-row[data-job] .mj-s img')) if (img.complete || jobsSeen.has(img.currentSrc || img.src)) img.classList.add("in");
}
/* Slides fade up as their pictures arrive, instead of popping into the grey; so does every thumbnail on the page. */
const jobsSeen = new Set();
const jobsShown = (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !(img.dataset.full || img.closest('.mj-row[data-job] .mj-s'))) return;
  jobsSeen.add(img.currentSrc || img.src);
  img.classList.add("in");
};
document.addEventListener("load", jobsShown, true);
document.addEventListener("error", jobsShown, true);
document.addEventListener("change", (e) => {
  if (e.target.id !== "mj-h") return;
  state.jobsFor = e.target.value;
  const av = $(".mj-pick-av");
  if (av) av.innerHTML = thumbify(avatarImg(state.jobsFor));
});
/* While Jobs is open: the queue keeps its rows live, and a carousel that finishes moves into the list. */
async function jobsPoll(prevQ) {
  const finished = state.queue.some((x) => x.status === "done" && prevQ.find((y) => y.id === x.id)?.status !== "done");
  if (finished) {
    const [gens] = await Promise.all([getJson("_gens/state.json"), loadJobEdits()]);
    if (gens) { state.gens = gens; applyJobEdits(); }
    if (state.tab !== "jobs") return;
    // The row that was filling in takes the finished carousel's id, so it glides into its place in the list.
    for (const q of state.queue) {
      const row = q.status === "done" && q.jobId && $(`[data-q="${CSS.escape(q.id)}"]`);
      if (row) row.dataset.flipId = rowFid(q.handle, q.jobId);
    }
    return jobsRedraw();
  }
  if (JSON.stringify(prevQ) !== JSON.stringify(state.queue)) sandboxPending();
}
