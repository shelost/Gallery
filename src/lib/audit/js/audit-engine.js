/* Engine: draws an engine description (one JSON document from /audit/engine, kept in the private store)
   as a map. Four kinds of node: steps that do work, places the engine reads and writes, the pages where a
   person comes in, and the accounts posts come from and go to. Each step says where it runs and shows the
   marks of what it calls; a step that isn't live yet is drawn apart, dashed. Groups draw a quiet box round
   their steps, and every step shows, live, how many jobs are at it now. Nothing about any particular
   engine lives here: the document supplies the nodes, their places on a loose grid (x, y), the arrows and
   the words. Wide screens get the map; narrow ones a list, group by group. */

const eg = { doc: undefined, sel: null, mode: "", width: 0, tl: null, dot: null, cls: 0, lastFocus: null, live: {} };

/* ---------- Data ---------- */
function egLoad() {
  if (eg.loading) return eg.loading;
  eg.loading = fetch("/audit/engine", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { error: r.status }), () => ({ error: "offline" }))
    .then((d) => { eg.doc = d; eg.loading = null; return d; });
  return eg.loading;
}
const egStages = () => eg.doc?.stages || [];
const egShown = () => egStages().filter((s) => !s.hidden);
const egStage = (id) => egStages().find((s) => s.id === id);
const egGroups = () => eg.doc?.groups || [];
const egGroup = (id) => egGroups().find((g) => g.id === id);
const egKind = (s) => s.kind || "action";
/* What travels along an arrow, drawn as a glyph on it. */
const EG_IO = { photo: "image", photos: "images", carousel: "gallery-horizontal-end", slides: "layers", text: "type", prompt: "message-square", profile: "user-round", look: "palette", format: "layout-template", facts: "brain", file: "file-text", feedback: "message-square", post: "send" };
const EG_KIND_ICON = { place: "database", surface: "app-window", account: "globe" };

/* ---------- Markup ---------- */
function engineView() {
  return `<section class="eg wide" data-eg><div class="eg-in">${egBody()}</div></section>`;
}
function egBody() {
  const d = eg.doc;
  if (d === undefined) return `<div class="eg-state"><i class="eg-spin"></i><p>Loading the engine…</p></div>`;
  if (!d || d.error) {
    const signedOut = d?.error === 404 || d?.error === 401;
    return `<div class="eg-state"><b>${signedOut ? "Sign in to see the engine" : "The engine didn’t load"}</b><p>${signedOut ? "Your session may have ended. Reload the page and enter the password again." : "Check your connection, then try again."}</p><button class="btn" type="button" data-eg-retry>Try again</button></div>`;
  }
  if (!egStages().length) return `<div class="eg-state"><b>Nothing here yet</b><p>No engine description has been written to the store.</p></div>`;
  const planned = egShown().some((s) => s.planned);
  return `<header class="eg-head">
      <h1 data-toc data-toc-title="Map">${esc(d.title || "Engine")}</h1>
      ${d.subtitle ? `<p class="sub">${esc(d.subtitle)}</p>` : ""}
      <div class="eg-meta">
        <span class="eg-now" data-eg-now><i></i><span>Checking what’s running</span></span>
        <span class="eg-key"><span><i class="k-a"></i>Step</span><span><i class="k-p"></i>Place</span><span><i class="k-s"></i>Where you come in</span>${planned ? `<span><i class="k-x"></i>Coming</span>` : ""}</span>
        ${d.tour?.length ? `<button class="eg-play" type="button" data-eg-play>${egGlyph("play")}Trace a run</button>` : ""}
      </div>
    </header>
    <div class="eg-flow" data-eg-flow></div>
    ${egInterfacesHtml()}
    ${egClassesHtml()}`;
}

/* A step's marks: the platforms it runs on and the models it calls, each the brand's own logo. */
const egMarks = (s, max = 4) => (s.marks || []).slice(0, max).map((m) => `<span class="eg-mk" title="${esc([m.name, m.model].filter(Boolean).join(" · "))}">${egBrand(m.logo, m.name)}</span>`).join("");
/* Which model a step calls (audit-models.js), as short annotation under its marks: one line, or a Mac line and a
   Cloud line where the two engines differ. The full ids are in the title and the step's panel. */
const egModelOf = (s) => (typeof EG_MODELS === "undefined" ? null : EG_MODELS.find((m) => m.ids.includes(s.id)) || EG_MODELS.find((m) => m.labels.includes(String(s.label || "").toLowerCase())));
const egShort = (id) => String(id).split("/").pop();
function egModelLines(s) {
  const m = egModelOf(s);
  if (!m) return [];
  if (m.none) return [{ text: `No model, ${m.none}`, full: `No model: ${m.none}` }];
  if (m.same) return [{ text: egShort(m.same), full: [m.same, m.fallback && `falling back to ${m.fallback}`, m.note].filter(Boolean).join(". ") }];
  const out = [];
  if (m.mac && m.only !== "cloud") out.push({ who: "Mac", text: egShort(m.mac), full: m.macNote || m.mac });
  if (m.cloud && m.only !== "mac") out.push({ who: "Cloud", text: egShort(m.cloud), idle: m.cloudIdle, full: [m.cloud, m.cloudNote].filter(Boolean).join(" · ") });
  return out;
}
const egModels = (s) => {
  const ls = egModelLines(s);
  return ls.length ? `<span class="eg-mdl">${ls.map((l) => `<small title="${esc((l.who ? `${l.who}: ` : "") + l.full)}">${l.who ? `<i>${l.who}</i>` : ""}${esc(l.text)}${l.idle ? `<span class="eg-idle"> · not called yet</span>` : ""}</small>`).join("")}</span>` : "";
};
function egIcon(s) {
  if (s.logo) return egBrand(s.logo, s.label);
  return egGlyph(s.icon || EG_KIND_ICON[egKind(s)] || "sparkles");
}
function egNode(s) {
  const k = egKind(s);
  const sub = k === "surface" ? s.url?.replace(/^https?:\/\//, "") : s.runs || s.sub;
  const lead = k === "action" ? "" : `<span class="eg-ic">${egIcon(s)}</span>`;
  const marks = k === "action" && s.marks?.length ? `<span class="eg-mks">${egMarks(s)}</span>` : "";
  const models = k === "action" ? egModels(s) : "";
  return `<button type="button" class="eg-n k-${k}${s.planned ? " planned" : ""}" data-eg-id="${esc(s.id)}" aria-label="${esc(s.label)}${s.planned ? " (coming)" : ""}: details">
    ${lead}<b>${esc(s.label)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${marks}${models}${s.planned ? `<em class="eg-pl">Coming</em>` : ""}<em class="eg-live" aria-hidden="true"></em></button>`;
}

/* ---------- The map ---------- */
const EG_ROW = 100, EG_TALL = 80, EG_PAD = 26;
function egBuild(animate) {
  const flow = $("[data-eg-flow]");
  if (!flow) return;
  const W = flow.clientWidth;
  eg.width = W;
  eg.mode = W >= 760 ? "graph" : "list";
  egStopRide();
  if (eg.mode === "list") { egBuildList(flow, animate); return egLive(true); }
  const stages = egShown();
  const maxX = Math.max(1, ...stages.map((s) => +s.x || 0));
  const colW = (W - EG_PAD * 2) / (maxX + 1);
  const nodeW = Math.round(Math.min(170, colW - 22));
  const top0 = 20;
  flow.className = "eg-flow graph";
  flow.innerHTML = `<div class="eg-gs"></div><svg class="eg-edges" aria-hidden="true">
      <defs>${[["eg-ar", "#c4c4cc"], ["eg-ar-on", "#5b4cff"]].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8.5 5 1 8.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>`).join("")}</defs>
      <g class="eg-paths"></g><g class="eg-labels"></g><circle class="eg-dot" r="4.5" cx="-20" cy="-20"/></svg>
    <div class="eg-ios"></div>${stages.map(egNode).join("")}`;
  const pos = {};
  const widthOf = (s) => (egKind(s) === "account" ? Math.min(nodeW, 112) : nodeW);
  for (const s of stages) $(`.eg-n[data-eg-id="${CSS.escape(s.id)}"]`, flow).style.width = `${widthOf(s)}px`;
  // Rows are spaced for a step of EG_TALL; a taller one (a step naming two models) spaces every row out by the difference.
  const tallest = Math.max(0, ...$$(".eg-n", flow).map((el) => el.offsetHeight));
  const rowH = EG_ROW + Math.max(0, tallest - EG_TALL);
  for (const s of stages) {
    const el = $(`.eg-n[data-eg-id="${CSS.escape(s.id)}"]`, flow);
    const w = widthOf(s);
    const left = EG_PAD + (+s.x || 0) * colW + (colW - nodeW) / 2 + (nodeW - w) / 2, top = top0 + (+s.y || 0) * rowH;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${w}px` });
    pos[s.id] = { l: left, t: top, w, h: el.offsetHeight || 52 };
  }
  // Group boxes: drawn round their members, a label and one line on top.
  const boxes = {};
  $(".eg-gs", flow).innerHTML = egGroups().map((g) => {
    const ms = stages.filter((s) => s.group === g.id).map((s) => pos[s.id]);
    if (!ms.length) return "";
    const l = Math.min(...ms.map((p) => p.l)) - 14, t = Math.min(...ms.map((p) => p.t)) - 36;
    const r = Math.max(...ms.map((p) => p.l + p.w)) + 14, b = Math.max(...ms.map((p) => p.t + p.h)) + 14;
    boxes[g.id] = { l, t, w: r - l, h: b - t };
    const tag = g.open ? "button" : "div";
    return `<${tag} class="eg-g${g.open ? " open" : ""}" data-eg-g="${esc(g.id)}"${g.open ? ` type="button" data-eg-open="${esc(g.open)}"` : ""} style="left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px"><b>${esc(g.label)}</b>${g.summary ? `<span>${esc(g.summary)}</span>` : ""}</${tag}>`;
  }).join("");
  const H = Math.round(Math.max(...Object.values(pos).map((p) => p.t + p.h + 34)));
  flow.style.height = `${H}px`;
  const svg = $(".eg-edges", flow);
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const paths = $(".eg-paths", flow), labels = $(".eg-labels", flow), ios = $(".eg-ios", flow);
  const NS = "http://www.w3.org/2000/svg";
  for (const e of eg.doc.edges || []) {
    let a = pos[e.from] || boxes[e.from], b = pos[e.to] || boxes[e.to];
    if (!a || !b) continue;
    // A group as an arrow's end: its edge, straight above or below the step at the other end.
    if (boxes[e.from] && pos[e.to]) { const cx = Math.max(a.l + 24, Math.min(a.l + a.w - 24, b.l + b.w / 2)); a = { l: cx - 1, t: a.t, w: 2, h: a.h }; }
    if (boxes[e.to] && pos[e.from]) { const cx = Math.max(b.l + 24, Math.min(b.l + b.w - 24, a.l + a.w / 2)); b = { l: cx - 1, t: b.t, w: 2, h: b.h }; }
    let d;
    if (e.loop) {
      // Back up the map: out of one side of the later step, round the outside, into the same side of the earlier one.
      const right = e.side === "right", sy = a.t + a.h / 2, ty = b.t + b.h / 2;
      const sx = right ? a.l + a.w : a.l, tx = right ? b.l + b.w + 3 : b.l - 3, out = right ? Math.max(sx, tx) + 52 : Math.max(6, Math.min(sx, tx) - 52);
      d = `M${sx} ${sy} C${out} ${sy}, ${out} ${ty}, ${tx} ${ty}`;
    } else if (b.t > a.t + a.h - 4) {
      const sx = a.l + a.w / 2, sy = a.t + a.h, tx = b.l + b.w / 2, ty = b.t - 3, k = Math.max(22, (ty - sy) * 0.5);
      d = `M${sx} ${sy} C${sx} ${sy + k}, ${tx} ${ty - k}, ${tx} ${ty}`;
    } else {
      const right = b.l > a.l, sx = right ? a.l + a.w : a.l, sy = a.t + a.h / 2, tx = right ? b.l - 3 : b.l + b.w + 3, ty = b.t + b.h / 2, k = Math.max(20, Math.abs(tx - sx) * 0.45);
      d = `M${sx} ${sy} C${sx + (right ? k : -k)} ${sy}, ${tx - (right ? k : -k)} ${ty}, ${tx} ${ty}`;
    }
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    const planned = egStage(e.from)?.planned || egStage(e.to)?.planned || e.planned;
    p.setAttribute("class", `eg-e${e.loop ? " loop" : ""}${planned ? " planned" : ""}`);
    p.dataset.from = e.from;
    p.dataset.to = e.to;
    paths.append(p);
    const len = p.getTotalLength(), m = p.getPointAtLength(len * (e.at ?? 0.5));
    if (e.io && EG_IO[e.io]) ios.insertAdjacentHTML("beforeend", `<i class="eg-io" data-from="${esc(e.from)}" data-to="${esc(e.to)}" style="left:${m.x}px;top:${m.y}px" title="${esc(e.label || e.io)}">${egGlyph(EG_IO[e.io])}</i>`);
    if (e.label) {
      const t = document.createElementNS(NS, "text");
      const left = e.labelSide === "left";
      const gap = e.io ? 16 : 7;
      t.setAttribute("x", left ? m.x - gap : m.x + gap);
      if (left) t.setAttribute("text-anchor", "end");
      t.setAttribute("y", m.y + 3.5);
      t.setAttribute("class", `eg-l${e.loop ? " loop" : ""}`);
      t.dataset.from = e.from;
      t.dataset.to = e.to;
      t.textContent = e.label;
      labels.append(t);
    }
  }
  if (eg.sel) egSelect(eg.sel, true);
  egLive(true);
  if (animate) egEnter(flow);
}

function egBuildList(flow, animate) {
  flow.className = "eg-flow list";
  flow.style.height = "";
  const order = [...egShown()].sort((a, b) => (+a.y || 0) - (+b.y || 0) || (+a.x || 0) - (+b.x || 0));
  let last = null;
  flow.innerHTML = order.map((s) => {
    const g = egGroup(s.group);
    const key = g ? g.id : egKind(s);
    const head = key !== last ? `<p class="eg-ph">${esc(g ? g.label : egKind(s) === "account" ? "Accounts" : "Where you come in")}${g?.summary ? `<span>${esc(g.summary)}</span>` : ""}</p>` : "";
    last = key;
    return head + egNode(s);
  }).join("");
  if (eg.sel) egSelect(eg.sel, true);
  if (animate && !RM) gsap.from($$(".eg-n, .eg-ph", flow), { opacity: 0, y: 10, duration: 0.6, ease: "expo.out", stagger: 0.02, clearProps: "opacity,transform" });
}

/* Arrival: the groups settle first, then the steps row by row; each arrow draws itself as its row lands. */
function egEnter(flow) {
  if (RM) return;
  eg.tl?.kill();
  const nodes = $$(".eg-n", flow);
  const rowOf = (el) => +egStage(el?.dataset.egId)?.y || 0;
  const tl = (eg.tl = gsap.timeline({ defaults: { ease: "expo.out" } }));
  tl.from($$(".eg-g", flow), { opacity: 0, duration: 0.8, stagger: 0.05, ease: "power2.out", clearProps: "opacity" }, 0);
  gsap.set(nodes, { opacity: 0, y: 8 });
  for (const el of nodes) tl.to(el, { opacity: 1, y: 0, duration: 0.6, clearProps: "opacity,transform" }, 0.05 + rowOf(el) * 0.045);
  for (const p of $$(".eg-e", flow)) {
    const len = p.getTotalLength();
    const at = 0.25 + rowOf($(`.eg-n[data-eg-id="${CSS.escape(p.dataset.from)}"]`, flow)) * 0.045;
    if (p.classList.contains("loop") || p.classList.contains("planned")) { tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out", clearProps: "opacity" }, at + 0.3); continue; }
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(p, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", onComplete: () => gsap.set(p, { clearProps: "strokeDasharray,strokeDashoffset" }) }, at);
  }
  tl.fromTo($$(".eg-io, .eg-l", flow), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.008, ease: "power1.out", clearProps: "opacity" }, 0.7);
}

/* ---------- Live: how many jobs are at each step right now ----------
   A step's `live` names what to count:
   - `step:<id>`: a creator whose pipeline (_progress.json) is at that step now;
   - `queue:<status>[:mac|cloud][:planning|writing]`: requests in the jobs queue (_queue on the Mac,
     the Board in the cloud). A running request that has drawn no slide yet is planning; one that has,
     writing. One creator counts once per step. The page's own poll calls this. */
const egCloudy = (i) => i.engine === "cloud";
function egCounts() {
  const prog = (typeof state !== "undefined" && state.progress) || {};
  const queue = (typeof state !== "undefined" && state.queue) || [];
  const pick = (src) => {
    const [kind, a, ...rest] = src.split(":");
    if (kind === "step") return Object.entries(prog).filter(([, r]) => r?.steps?.[a]?.status === "running").map(([h]) => `h:${h}`);
    if (kind !== "queue") return [];
    const where = rest.find((x) => x === "mac" || x === "cloud"), phase = rest.find((x) => x === "planning" || x === "writing");
    return queue
      .filter((i) => i.status === a && (!where || (where === "cloud") === egCloudy(i)) && (!phase || (phase === "writing") === !!i.live))
      .map((i) => `q:${i.id}`);
  };
  const out = {};
  for (const s of egStages()) if (s.live?.length) out[s.id] = new Set(s.live.flatMap(pick)).size;
  const open = queue.filter((i) => i.status === "queued" || i.status === "running");
  const piping = Object.values(prog).filter((r) => Object.values(r?.steps || {}).some((x) => x.status === "running")).length;
  return { out, mac: open.filter((i) => !egCloudy(i)).length + piping, cloud: open.filter(egCloudy).length };
}
const egJobs = (n) => `${n} ${n === 1 ? "job" : "jobs"}`;
function egLive(quiet) {
  if (!eg.doc?.stages) return;
  const { out, mac, cloud } = egCounts();
  for (const el of $$(".eg-n[data-eg-id]")) {
    const id = el.dataset.egId, n = out[id] || 0, was = eg.live[id] || 0, b = $(".eg-live", el);
    if (!b) continue;
    b.textContent = n ? String(n) : "";
    el.classList.toggle("busy", n > 0);
    el.title = n ? `${egJobs(n)} here now` : "";
    if (!quiet && n !== was && n > 0 && !RM) gsap.fromTo(b, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  }
  eg.live = out;
  const now = $("[data-eg-now]");
  if (now) {
    now.classList.toggle("on", mac + cloud > 0);
    $("span", now).textContent = mac + cloud ? [mac && `${egJobs(mac)} on the Mac`, cloud && `${egJobs(cloud)} in the cloud`].filter(Boolean).join(" · ") : "Nothing running";
  }
}

/* ---------- Selection: the step lifts, its arrows light, the rest steps back ---------- */
function egSelect(id, instant) {
  const flow = $("[data-eg-flow]");
  if (!flow) return;
  const linked = new Set([id]);
  for (const p of $$(".eg-e", flow)) {
    const on = id && (p.dataset.from === id || p.dataset.to === id);
    p.classList.toggle("on", !!on);
    if (on) { linked.add(p.dataset.from); linked.add(p.dataset.to); }
  }
  for (const t of $$(".eg-l, .eg-io", flow)) t.classList.toggle("on", !!id && (t.dataset.from === id || t.dataset.to === id));
  flow.classList.toggle("has-sel", !!id);
  for (const n of $$(".eg-n", flow)) {
    const me = n.dataset.egId === id, near = linked.has(n.dataset.egId) || linked.has(egStage(n.dataset.egId)?.group);
    n.classList.toggle("sel", me);
    n.setAttribute("aria-expanded", me ? "true" : "false");
    gsap.to(n, { y: me ? -2 : 0, opacity: !id || near ? 1 : 0.36, duration: instant ? 0 : T(0.45), ease: "expo.out", overwrite: "auto" });
  }
}

/* Stop a ride: a pulse cut short must not leave its ring on a step. */
function egStopRide() {
  if (!eg.dot) return;
  eg.dot.kill();
  eg.dot = null;
  gsap.set($$(".eg-n"), { clearProps: "boxShadow" });
}

/* Keep a step in view while the tour moves through it. */
function egFollow(el) {
  const r = el?.getBoundingClientRect();
  if (!r || (r.top > 90 && r.bottom < innerHeight - 40)) return;
  gsap.to(window, { scrollTo: { y: scrollY + r.top + r.height / 2 - innerHeight / 2, autoKill: true }, duration: T(0.8), ease: "power2.inOut", overwrite: "auto" });
}
/* A dot rides the given arrows one after another; each step it reaches rings once. */
function egRide(pairs, { follow = false } = {}) {
  const flow = $("[data-eg-flow].graph");
  egStopRide();
  if (!flow || RM || !pairs.length) return;
  const dot = $(".eg-dot", flow);
  const tl = (eg.dot = gsap.timeline({ onComplete: () => gsap.to(dot, { opacity: 0, duration: 0.3 }) }));
  tl.set(dot, { opacity: 1 });
  for (const [from, to] of pairs) {
    const p = $(`.eg-e[data-from="${CSS.escape(from)}"][data-to="${CSS.escape(to)}"]`, flow);
    if (!p) continue;
    const len = p.getTotalLength(), o = { t: 0 };
    const n = $(`.eg-n[data-eg-id="${CSS.escape(to)}"]`, flow);
    if (follow) tl.add(() => egFollow(n));
    tl.to(o, {
      t: 1, duration: Math.min(0.9, 0.35 + len / 900), ease: "power1.inOut",
      onUpdate: () => { const pt = p.getPointAtLength(o.t * len); dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y); },
    });
    if (n) tl.fromTo(n, { boxShadow: "0 0 0 0 rgba(91,76,255,.4)" }, { boxShadow: "0 0 0 10px rgba(91,76,255,0)", duration: 0.55, ease: "power2.out", clearProps: "boxShadow" }, ">-0.05");
  }
}
function egTour() {
  const t = eg.doc?.tour || [];
  egFollow($(`.eg-n[data-eg-id="${CSS.escape(t[0] || "")}"]`));
  egRide(t.slice(1).map((to, i) => [t[i], to]), { follow: true });
}

/* ---------- The details panel ---------- */
function egPanelEl() {
  let p = $("#eg-panel");
  if (p) return p;
  document.body.insertAdjacentHTML("beforeend", `<div id="eg-scrim" aria-hidden="true"></div><aside id="eg-panel" role="dialog" aria-modal="false" aria-labelledby="eg-p-title" tabindex="-1"><div class="egp-in"></div></aside>`);
  return $("#eg-panel");
}
const egList = (xs) => `<ul class="egp-ul">${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
const egUrl = (u) => (/^https?:\/\//.test(u) ? u : `https://${u}`);
function egPanelHtml(s) {
  const all = egShown(), i = all.indexOf(s), prev = all[i - 1], next = all[i + 1];
  const tm = s.time || {}, g = egGroup(s.group) || egGroups().find((x) => x.open === s.id);
  const k = egKind(s), n = eg.live[s.id] || 0;
  const kindWord = { action: "Step", place: "Place", surface: "Where you come in", account: "Account" }[k];
  const sec = (title, body) => (body ? `<h4>${title}</h4>${body}` : "");
  return `<div class="egp-h"><span class="egp-ph">${esc(g ? g.label : kindWord)}</span><button type="button" class="egp-x" data-eg-close aria-label="Close">${egGlyph("x")}</button></div>
    <h2 id="eg-p-title">${esc(s.label)}${s.planned ? ` <em class="eg-pl">Coming</em>` : ""}</h2>
    ${s.short ? `<p class="egp-short">${esc(s.short)}</p>` : ""}
    ${n ? `<p class="egp-live"><i></i>${egJobs(n)} here now</p>` : ""}
    ${s.url ? `<a class="egp-url" href="${esc(egUrl(s.url))}" target="_blank" rel="noopener">${esc(s.url.replace(/^https?:\/\//, ""))}<span aria-hidden="true">↗</span></a>` : ""}
    ${s.runs || s.where?.runs ? `<div class="egp-runs"><span>Runs</span><p><b>${esc(s.runs || "")}</b>${s.where?.runs ? `<small>${esc(s.where.runs)}</small>` : ""}</p></div>` : ""}
    ${egModelLines(s).length ? `<div class="egp-runs egp-models"><span>Model</span><p>${egModelLines(s).map((l) => `<b>${l.who ? `${l.who}: ` : ""}${esc(l.full)}</b>`).join("")}</p></div>` : ""}
    ${s.marks?.length ? `<ul class="egp-marks">${s.marks.map((m) => `<li>${egBrand(m.logo, m.name)}<span><b>${esc(m.name)}</b>${m.role ? `<small>${esc(m.role)}</small>` : ""}</span>${m.model ? `<code>${esc(m.model)}</code>` : ""}</li>`).join("")}</ul>` : ""}
    <dl class="egp-dl">
      ${s.text ? `<dt>Text</dt><dd>${esc(s.text)}</dd>` : ""}
      ${s.store ? `<dt>Kept in</dt><dd>${esc(s.store)}</dd>` : ""}
      ${s.where?.path ? `<dt>Code</dt><dd><code>${esc(s.where.path)}</code>${s.where.repo ? `<small>${esc(s.where.repo)}</small>` : ""}</dd>` : ""}
      ${s.language ? `<dt>Written in</dt><dd>${esc(s.language)}</dd>` : ""}
      ${tm.text ? `<dt>Time</dt><dd>${esc(tm.text)}<small>${tm.kind === "measured" ? "Measured" : "Estimate"}${tm.note ? `. ${esc(tm.note)}` : ""}</small></dd>` : ""}
      ${s.method ? `<dt>Call</dt><dd><code>${esc(s.method)}</code></dd>` : ""}
      ${s.plannedNote ? `<dt>Not live</dt><dd>${esc(s.plannedNote)}</dd>` : ""}
    </dl>
    ${sec("In", s.input?.length ? egList(s.input) : "")}
    ${sec("Out", s.output?.length ? egList(s.output) : "")}
    ${sec("Touches", (s.touchpoints || []).length ? `<ul class="egp-tp">${s.touchpoints.map((t) => `<li><b>${esc(t.name)}</b>${t.note ? `<small>${esc(t.note)}</small>` : ""}</li>`).join("")}</ul>` : "")}
    <div class="egp-nav">${prev ? `<button type="button" data-eg-go="${esc(prev.id)}"><span aria-hidden="true">←</span> ${esc(prev.label)}</button>` : "<span></span>"}${next ? `<button type="button" data-eg-go="${esc(next.id)}">${esc(next.label)} <span aria-hidden="true">→</span></button>` : ""}</div>`;
}
const egNarrow = () => innerWidth < 760;
function egOpen(id, from) {
  const s = egStage(id);
  if (!s) return;
  const p = egPanelEl(), inner = $(".egp-in", p), was = p.classList.contains("on");
  const order = egShown(), dir = was && eg.sel ? Math.sign(order.indexOf(s) - order.findIndex((x) => x.id === eg.sel)) || 1 : 0;
  if (!was) eg.lastFocus = from || document.activeElement;
  eg.sel = id;
  egSelect(id);
  // Arrows that lead into the step carry a dot to it.
  egRide((eg.doc.edges || []).filter((e) => e.to === id && !e.loop).map((e) => [e.from, e.to]));
  if (was) {
    gsap.timeline()
      .to(inner, { opacity: 0, x: -8 * dir, duration: T(0.12), ease: "power2.in" })
      .add(() => { inner.innerHTML = egPanelHtml(s); p.scrollTop = 0; })
      .fromTo(inner, { opacity: 0, x: 10 * dir }, { opacity: 1, x: 0, duration: T(0.35), ease: "expo.out" });
    return;
  }
  inner.innerHTML = egPanelHtml(s);
  p.scrollTop = 0;
  p.classList.add("on");
  $("#eg-scrim").classList.add("on");
  gsap.killTweensOf([p, inner]);
  const narrow = egNarrow();
  gsap.fromTo(p, narrow ? { y: 40, opacity: 0, x: 0 } : { x: 28, opacity: 0, y: 0 }, { x: 0, y: 0, opacity: 1, duration: T(0.5), ease: "expo.out" });
  gsap.fromTo(inner.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.5), ease: "expo.out", stagger: T(0.02), delay: T(0.04), clearProps: "opacity,transform" });
  if (narrow) gsap.fromTo("#eg-scrim", { opacity: 0 }, { opacity: 1, duration: T(0.3) });
  $("[data-eg-close]", p)?.focus({ preventScroll: true });
}
function egClose(keepSel) {
  const p = $("#eg-panel");
  if (!p?.classList.contains("on")) return;
  const narrow = egNarrow();
  gsap.killTweensOf(p);
  gsap.to(p, { ...(narrow ? { y: 30 } : { x: 20 }), opacity: 0, duration: T(0.22), ease: "power2.in", onComplete: () => { p.classList.remove("on"); gsap.set(p, { clearProps: "transform,opacity" }); } });
  gsap.to("#eg-scrim", { opacity: 0, duration: T(0.2), onComplete: () => $("#eg-scrim")?.classList.remove("on") });
  egStopRide();
  const dot = $(".eg-dot");
  if (dot) gsap.set(dot, { opacity: 0 });
  if (!keepSel) { eg.sel = null; egSelect(null); }
  const back = eg.lastFocus;
  eg.lastFocus = null;
  if (back?.isConnected) back.focus({ preventScroll: true });
}

/* ---------- Types ---------- */
const EG_KW = /^(class|constructor|readonly|private|public|type|function|interface|extends|string|number|boolean|null|undefined|unknown|void|true|false)$/;
function egCode(src) {
  return String(src || "").split("\n").map((line) => {
    let out = "", rest = line;
    const c = rest.indexOf("//");
    let comment = "";
    if (c >= 0 && !/["'][^"']*\/\//.test(rest.slice(0, c + 2))) { comment = rest.slice(c); rest = rest.slice(0, c); }
    out += rest.replace(/("[^"]*"|'[^']*'|[A-Za-z_$][\w$]*|[^A-Za-z_$"']+)/g, (tok) => {
      if (/^["']/.test(tok)) return `<span class="s">${esc(tok)}</span>`;
      if (EG_KW.test(tok)) return `<span class="k">${esc(tok)}</span>`;
      if (/^[A-Z]/.test(tok)) return `<span class="t">${esc(tok)}</span>`;
      return esc(tok);
    });
    return out + (comment ? `<span class="c">${esc(comment)}</span>` : "");
  }).join("\n");
}
function egClassesHtml() {
  const cls = eg.doc?.classes || [];
  if (!cls.length) return "";
  eg.cls = Math.min(eg.cls, cls.length - 1);
  return `<h2 class="eg-h2" data-toc>Types</h2>
    <div class="eg-tabs" role="tablist">${cls.map((c, i) => `<button type="button" role="tab" class="${i === eg.cls ? "on" : ""}" aria-selected="${i === eg.cls}" data-eg-cls="${i}">${esc(c.name)}</button>`).join("")}</div>
    <div class="eg-cls" data-eg-clsbox>${egClassHtml(cls[eg.cls])}</div>`;
}
function egClassHtml(c) {
  return `<div class="eg-cls-h"><b>${esc(c.name)}</b><span>${esc(c.source || "")}</span></div>
    ${c.summary ? `<p class="eg-cls-s">${esc(c.summary)}</p>` : ""}
    <pre class="eg-code"><code>${egCode(c.code)}</code></pre>
    ${(c.members || []).length ? `<ul class="eg-mem">${c.members.map((m) => `<li${m.stage ? ` data-eg-open="${esc(m.stage)}" tabindex="0" role="button"` : ""}><code>${esc(m.sig)}</code><span>${esc(m.note || "")}</span>${m.stage ? `<i aria-hidden="true">→</i>` : ""}</li>`).join("")}</ul>` : ""}`;
}
function egPickClass(i) {
  const cls = eg.doc?.classes || [];
  if (!cls[i] || i === eg.cls) return;
  const box = $("[data-eg-clsbox]");
  eg.cls = i;
  for (const b of $$("[data-eg-cls]")) { const on = +b.dataset.egCls === i; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }
  if (!box) return;
  const h0 = box.offsetHeight;
  gsap.killTweensOf(box);
  gsap.timeline()
    .to(box, { opacity: 0, y: -4, duration: T(0.12), ease: "power2.in" })
    .add(() => {
      box.innerHTML = egClassHtml(cls[i]);
      gsap.set(box, { height: "auto" });
      const h1 = box.offsetHeight;
      gsap.fromTo(box, { height: h0 }, { height: h1, duration: T(0.4), ease: "expo.out", clearProps: "height" });
    })
    .fromTo(box, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.35), ease: "expo.out", clearProps: "transform" });
}

/* ---------- What it is built on ---------- */
function egInterfacesHtml() {
  const xs = eg.doc?.interfaces || [];
  if (!xs.length) return "";
  return `<h2 class="eg-h2" data-toc>Built on</h2>
    <ul class="eg-ifs">${xs.map((x) => `<li class="eg-if"><span class="eg-if-ic">${x.logo ? egBrand(x.logo, x.name) : egGlyph(x.icon || "globe")}</span><div><b>${esc(x.name)}</b>${x.kind ? `<small>${esc(x.kind)}</small>` : ""}<p>${esc(x.what || "")}</p></div><div class="eg-chips">${(x.stages || []).map((id) => egStage(id)).filter(Boolean).map((s) => `<button type="button" data-eg-open="${esc(s.id)}">${esc(s.label)}</button>`).join("")}</div></li>`).join("")}</ul>`;
}

/* ---------- Wiring ---------- */
function engineAfter() {
  if (eg.doc === undefined) {
    egLoad().then(() => {
      if (state.tab !== "engine" || eg.shown) return;
      const sec = $("[data-eg] .eg-in");
      if (!sec) return;
      sec.innerHTML = egBody();
      gsap.from(sec.children, { opacity: 0, y: 10, duration: T(0.5), ease: "expo.out", stagger: T(0.04), clearProps: "opacity,transform" });
      eg.shown = true;
      egBuild(true);
      egReveal();
      buildOutline();
    });
    return;
  }
  // A quiet redraw rebuilds in place; only arriving on the tab plays the entrance.
  const first = !eg.shown;
  eg.shown = true;
  egBuild(first);
  if (first) egReveal();
}
/* Lower sections rise in as they scroll into view (after the page's own reveal has reset ScrollTrigger). */
function egReveal() {
  if (RM) return;
  requestAnimationFrame(() => {
    const els = $$(".eg-h2, .eg-tabs, .eg-cls, .eg-if", $("[data-eg]") || document).filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 14 });
    ScrollTrigger.batch(els, { start: "top 94%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.04, overwrite: true, clearProps: "opacity,transform" }) });
  });
}
function engineLeave() {
  eg.shown = false;
  egClose();
  eg.tl?.kill();
  egStopRide();
}

document.addEventListener("click", (e) => {
  const t = e.target;
  if (state.tab !== "engine") return;
  if (t.closest(".egp-url")) return;
  const n = t.closest(".eg-n");
  if (n) return eg.sel === n.dataset.egId && $("#eg-panel.on") ? egClose() : egOpen(n.dataset.egId, n);
  const open = t.closest("[data-eg-open]");
  if (open) return egOpen(open.dataset.egOpen, open);
  const go = t.closest("[data-eg-go]");
  if (go) return egOpen(go.dataset.egGo);
  if (t.closest("[data-eg-close]")) return egClose();
  if (t.closest("[data-eg-play]")) { egClose(); return egTour(); }
  const c = t.closest("[data-eg-cls]");
  if (c) return egPickClass(+c.dataset.egCls);
  if (t.closest("[data-eg-retry]")) {
    eg.doc = undefined;
    eg.shown = false;
    const sec = $("[data-eg] .eg-in");
    if (sec) sec.innerHTML = egBody();
    return engineAfter();
  }
  if ($("#eg-panel.on") && !t.closest("#eg-panel") && !t.closest("#bar, #picker, #outline")) egClose();
});
addEventListener("keydown", (e) => {
  if (state.tab !== "engine") return;
  if (e.key === "Enter" && e.target.matches?.("[data-eg-open][role=button]")) return egOpen(e.target.dataset.egOpen, e.target);
  if (!$("#eg-panel.on")) return;
  if (e.key === "Escape") return egClose();
  if (e.target.closest?.("input, textarea")) return;
  const all = egShown(), i = all.findIndex((s) => s.id === eg.sel);
  if (e.key === "ArrowRight" && all[i + 1]) egOpen(all[i + 1].id);
  if (e.key === "ArrowLeft" && all[i - 1]) egOpen(all[i - 1].id);
});
let egResize = 0;
addEventListener("resize", () => {
  if (state.tab !== "engine") return;
  clearTimeout(egResize);
  egResize = setTimeout(() => {
    const flow = $("[data-eg-flow]");
    if (flow && Math.abs(flow.clientWidth - eg.width) > 4) egBuild(false);
  }, 120);
});
