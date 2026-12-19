/* Engine: draws an engine description (one JSON document from /audit/engine, kept in the private store)
   as a node-and-arrow workflow, a details panel per step, its type definitions and its outside interfaces.
   Nothing about any particular engine lives here: the document supplies the steps, their places on a
   loose grid (x, y), the arrows, and the words. Wide screens get the graph; narrow ones a vertical list. */

const eg = { doc: undefined, sel: null, mode: "", width: 0, tl: null, dot: null, cls: 0, lastFocus: null };

/* ---------- Data ---------- */
function egLoad() {
  if (eg.loading) return eg.loading;
  eg.loading = fetch("/audit/engine", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { error: r.status }), () => ({ error: "offline" }))
    .then((d) => { eg.doc = d; eg.loading = null; return d; });
  return eg.loading;
}
const egStages = () => eg.doc?.stages || [];
const egStage = (id) => egStages().find((s) => s.id === id);
const egPhaseIx = (p) => Math.max(0, (eg.doc?.phases || []).indexOf(p));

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
  const kinds = new Set(egStages().map((s) => s.time?.kind));
  return `<header class="eg-head">
      <h1 data-toc data-toc-title="Workflow">${esc(d.title || "Engine")}</h1>
      ${d.subtitle ? `<p class="sub">${esc(d.subtitle)}</p>` : ""}
      <div class="eg-key">
        ${(d.phases || []).map((p, i) => `<span><i class="eg-c${i % 8}"></i>${esc(p)}</span>`).join("")}
        ${kinds.has("estimate") ? `<span class="eg-k2"><em class="eg-tag est">Estimate</em><em class="eg-tag ms">Measured</em></span>` : ""}
        ${egStages().some((s) => s.status && egTagKind(s) === "mac") ? `<span><em class="eg-tag mac">Not on Cloudflare yet</em></span>` : ""}
        ${egStages().some((s) => s.status && egTagKind(s) === "wip") ? `<span><em class="eg-tag wip">In progress</em></span>` : ""}
      </div>
      <div class="eg-acts">${d.tour?.length ? `<button class="btn eg-play" type="button" data-eg-play><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.2v7.6L10 6z" fill="currentColor"/></svg>Trace a run</button>` : ""}</div>
    </header>
    <div class="eg-flow" data-eg-flow></div>
    ${(d.notes || []).length ? `<div class="eg-notes">${d.notes.map((n) => `<p>${esc(n)}</p>`).join("")}</div>` : ""}
    ${egClassesHtml()}
    ${egInterfacesHtml()}`;
}

/* The steps' short place line under each name: where it runs and in what. */
const egPlace = (s) => [String(s.where?.runs || "").split(/[,(;:]/)[0].replace(/^Cloudflare /, "CF ").replace(/^The viewer's /, "").trim(), String(s.language || "").split(/[ (+]/)[0]].filter(Boolean).join(" · ");
/* A step still on the Mac (or another stopgap) until its cloud home is live: tagged apart from work in progress. */
const egTagKind = (s) => (/today/i.test(s.status || "") ? "mac" : "wip");

function egNode(s) {
  return `<button type="button" class="eg-n${s.status ? ` ${egTagKind(s)}` : ""}" data-eg-id="${esc(s.id)}" aria-label="${esc(s.label)}: details">
    <i class="eg-c${egPhaseIx(s.phase) % 8}"></i><b>${esc(s.label)}</b><small>${esc(egPlace(s))}</small>${s.status ? `<em class="eg-tag ${egTagKind(s)}" title="${esc(s.status)}">${esc(s.status)}</em>` : ""}</button>`;
}

/* ---------- The graph ---------- */
const EG_ROW = 78, EG_NODE_H = 48;
function egBuild(animate) {
  const flow = $("[data-eg-flow]");
  if (!flow) return;
  const W = flow.clientWidth;
  eg.width = W;
  eg.mode = W >= 720 ? "graph" : "list";
  egStopRide();
  if (eg.mode === "list") return egBuildList(flow, animate);
  const stages = egStages();
  const maxX = Math.max(1, ...stages.map((s) => +s.x || 0));
  const maxY = Math.max(0, ...stages.map((s) => +s.y || 0));
  const nodeW = Math.round(Math.min(184, Math.max(132, W * 0.155)));
  const colW = (W - nodeW - 24) / maxX;
  const H = Math.round(maxY * EG_ROW + EG_NODE_H + 30);
  flow.className = "eg-flow graph";
  flow.style.height = `${H}px`;
  flow.innerHTML = `<svg class="eg-edges" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <defs>${[["eg-ar", "#c9c9d0"], ["eg-ar-on", "#5b4cff"]].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8.5 5 1 8.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>`).join("")}</defs>
      <g class="eg-paths"></g><g class="eg-labels"></g><circle class="eg-dot" r="4.5" cx="-20" cy="-20"/></svg>
    ${stages.map(egNode).join("")}`;
  const pos = {};
  for (const s of stages) {
    const el = $(`.eg-n[data-eg-id="${CSS.escape(s.id)}"]`, flow);
    const left = 12 + (+s.x || 0) * colW, top = (+s.y || 0) * EG_ROW + 6;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${nodeW}px` });
    pos[s.id] = { l: left, t: top, w: nodeW, h: el.offsetHeight || EG_NODE_H };
  }
  const paths = $(".eg-paths", flow), labels = $(".eg-labels", flow);
  const NS = "http://www.w3.org/2000/svg";
  for (const e of eg.doc.edges || []) {
    const a = pos[e.from], b = pos[e.to];
    if (!a || !b) continue;
    let d;
    if (e.loop) {
      // Back up the graph: out of one side of the later step, round the outside, into the same side of the earlier one.
      const right = e.side === "right", sy = a.t + a.h / 2, ty = b.t + b.h / 2;
      const sx = right ? a.l + a.w : a.l, tx = right ? b.l + b.w + 3 : b.l - 3, out = right ? Math.max(sx, tx) + 70 : Math.min(sx, tx) - 70;
      d = `M${sx} ${sy} C${out} ${sy}, ${out} ${ty}, ${tx} ${ty}`;
    } else if (b.t > a.t + 4) {
      const sx = a.l + a.w / 2, sy = a.t + a.h, tx = b.l + b.w / 2, ty = b.t - 3, k = Math.max(26, (ty - sy) * 0.5);
      d = `M${sx} ${sy} C${sx} ${sy + k}, ${tx} ${ty - k}, ${tx} ${ty}`;
    } else {
      const right = b.l > a.l, sx = right ? a.l + a.w : a.l, sy = a.t + a.h / 2, tx = right ? b.l - 3 : b.l + b.w + 3, ty = b.t + b.h / 2, k = Math.abs(tx - sx) * 0.45;
      d = `M${sx} ${sy} C${sx + (right ? k : -k)} ${sy}, ${tx - (right ? k : -k)} ${ty}, ${tx} ${ty}`;
    }
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    p.setAttribute("class", `eg-e${e.loop ? " loop" : ""}`);
    p.dataset.from = e.from;
    p.dataset.to = e.to;
    paths.append(p);
    if (e.label) {
      const len = p.getTotalLength(), m = p.getPointAtLength(len * (e.loop ? 0.2 : 0.5));
      const t = document.createElementNS(NS, "text");
      // A loop's words sit just past its outward bend, outside the graph; other labels beside their arrow.
      t.setAttribute("x", e.loop ? m.x + (e.side === "right" ? 10 : -10) : m.x + 7);
      if (e.loop && e.side !== "right") t.setAttribute("text-anchor", "end");
      t.setAttribute("y", m.y + 3);
      t.setAttribute("class", `eg-l${e.loop ? " loop" : ""}`);
      t.dataset.from = e.from;
      t.dataset.to = e.to;
      t.textContent = e.label;
      labels.append(t);
    }
  }
  if (eg.sel) egMark(eg.sel, true);
  if (animate) egEnter(flow);
}

function egBuildList(flow, animate) {
  flow.className = "eg-flow list";
  flow.style.height = "";
  const d = eg.doc, stages = egStages();
  const order = [...stages].sort((a, b) => egPhaseIx(a.phase) - egPhaseIx(b.phase) || (+a.y || 0) - (+b.y || 0) || (+a.x || 0) - (+b.x || 0));
  let last = "";
  flow.innerHTML = order.map((s) => {
    const head = s.phase !== last ? `<p class="eg-ph"><i class="eg-c${egPhaseIx(s.phase) % 8}"></i>${esc(s.phase || "")}</p>` : "";
    last = s.phase;
    return head + egNode(s);
  }).join("") + ((d.edges || []).filter((e) => e.loop).map((e) => `<p class="eg-loop"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5V5h-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(egStage(e.from)?.label)} feeds ${esc(egStage(e.to)?.label)}${e.label ? `: ${esc(e.label)}` : ""}</p>`).join(""));
  if (eg.sel) egMark(eg.sel, true);
  if (animate && !RM) gsap.from($$(".eg-n, .eg-ph, .eg-loop", flow), { opacity: 0, y: 12, duration: 0.6, ease: "expo.out", stagger: 0.03, clearProps: "opacity,transform" });
}

/* Arrival: the steps settle row by row, each arrow draws itself from its step as that row lands. */
function egEnter(flow) {
  if (RM) return;
  eg.tl?.kill();
  const nodes = $$(".eg-n", flow);
  const rowOf = (el) => +egStage(el.dataset.egId)?.y || 0;
  const tl = (eg.tl = gsap.timeline({ defaults: { ease: "expo.out" } }));
  gsap.set(nodes, { opacity: 0, y: 10, scale: 0.98 });
  for (const el of nodes) tl.to(el, { opacity: 1, y: 0, scale: 1, duration: 0.6, clearProps: "opacity,transform" }, rowOf(el) * 0.07);
  for (const p of $$(".eg-e", flow)) {
    const len = p.getTotalLength();
    const at = rowOf($(`.eg-n[data-eg-id="${CSS.escape(p.dataset.from)}"]`, flow) || flow) * 0.07 + 0.22;
    if (p.classList.contains("loop")) { tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, at + 0.3); continue; }
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(p, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", onComplete: () => gsap.set(p, { clearProps: "strokeDasharray,strokeDashoffset" }) }, at);
  }
  tl.fromTo($$(".eg-l", flow), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.02, ease: "power1.out" }, 0.55);
}

/* ---------- Selection: the step lifts, its arrows light, the rest steps back ---------- */
function egMark(id, instant) {
  const flow = $("[data-eg-flow]");
  if (!flow) return;
  const linked = new Set([id]);
  for (const p of $$(".eg-e", flow)) {
    const on = id && (p.dataset.from === id || p.dataset.to === id);
    p.classList.toggle("on", !!on);
    if (on) { linked.add(p.dataset.from); linked.add(p.dataset.to); }
  }
  for (const t of $$(".eg-l", flow)) t.classList.toggle("on", !!id && (t.dataset.from === id || t.dataset.to === id));
  flow.classList.toggle("has-sel", !!id);
  for (const n of $$(".eg-n", flow)) {
    const me = n.dataset.egId === id, near = linked.has(n.dataset.egId);
    n.classList.toggle("sel", me);
    n.setAttribute("aria-expanded", me ? "true" : "false");
    gsap.to(n, { y: me ? -3 : 0, scale: me ? 1.03 : 1, opacity: !id || near ? 1 : 0.42, duration: instant ? 0 : T(0.45), ease: "expo.out", overwrite: "auto" });
  }
}

/* Stop a ride: a pulse cut short must not leave its ring on a step. */
function egStopRide() {
  if (!eg.dot) return;
  eg.dot.kill();
  eg.dot = null;
  gsap.set($$(".eg-n"), { clearProps: "boxShadow" });
}

/* A dot rides the given arrows one after another; each step it reaches lifts for a beat. */
const EG_BASE = "0 1px 2px rgba(20,20,40,.06), 0 0 0 .5px rgba(0,0,0,.09)";
/* Keep a step in view while the tour moves through it. */
function egFollow(el) {
  const r = el?.getBoundingClientRect();
  if (!r || (r.top > 90 && r.bottom < innerHeight - 40)) return;
  gsap.to(window, { scrollTo: { y: scrollY + r.top + r.height / 2 - innerHeight / 2, autoKill: true }, duration: T(0.8), ease: "power2.inOut", overwrite: "auto" });
}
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
    // The ring rides on top of the card's own hairline, so the card never loses its edge mid-pulse.
    if (n) tl.fromTo(n, { boxShadow: `${EG_BASE}, 0 0 0 0 rgba(91,76,255,.45)` }, { boxShadow: `${EG_BASE}, 0 0 0 9px rgba(91,76,255,0)`, duration: 0.55, ease: "power2.out", clearProps: "boxShadow" }, ">-0.05");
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
const egList = (xs) => (xs?.length ? `<ul class="egp-ul">${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="egp-none">None</p>`);
function egPanelHtml(s) {
  const all = egStages(), i = all.indexOf(s), prev = all[i - 1], next = all[i + 1];
  const tm = s.time || {};
  return `<div class="egp-h"><span class="egp-ph"><i class="eg-c${egPhaseIx(s.phase) % 8}"></i>${esc(s.phase || "")}</span><button type="button" class="egp-x" data-eg-close aria-label="Close">×</button></div>
    <h2 id="eg-p-title">${esc(s.label)}${s.status ? ` <em class="eg-tag ${egTagKind(s)}">${esc(s.status)}</em>` : ""}</h2>
    ${s.short ? `<p class="egp-short">${esc(s.short)}</p>` : ""}
    <dl class="egp-dl">
      ${s.where ? `<dt>Where</dt><dd><code>${esc(s.where.path || "")}</code><small>${esc([s.where.repo, s.where.runs].filter(Boolean).join(" · "))}</small></dd>` : ""}
      ${s.cloudNote ? `<dt>To the cloud</dt><dd>${esc(s.cloudNote)}</dd>` : ""}
      ${s.language ? `<dt>Written in</dt><dd>${esc(s.language)}</dd>` : ""}
      ${tm.text ? `<dt>Time</dt><dd>${esc(tm.text)} <em class="eg-tag ${tm.kind === "measured" ? "ms" : "est"}">${tm.kind === "measured" ? "Measured" : "Estimate"}</em>${tm.note ? `<small>${esc(tm.note)}</small>` : ""}</dd>` : ""}
      ${s.method ? `<dt>Engine call</dt><dd><code>${esc(s.method)}</code></dd>` : ""}
    </dl>
    <h4>Input</h4>${egList(s.input)}
    <h4>Output</h4>${egList(s.output)}
    <h4>Outside touchpoints</h4>
    ${(s.touchpoints || []).length ? `<ul class="egp-tp">${s.touchpoints.map((t) => `<li><b>${esc(t.name)}</b>${t.kind ? `<span>${esc(t.kind)}</span>` : ""}${t.note ? `<small>${esc(t.note)}</small>` : ""}</li>`).join("")}</ul>` : `<p class="egp-none">None</p>`}
    <div class="egp-nav">${prev ? `<button type="button" class="btn" data-eg-go="${esc(prev.id)}">← ${esc(prev.label)}</button>` : "<span></span>"}${next ? `<button type="button" class="btn" data-eg-go="${esc(next.id)}">${esc(next.label)} →</button>` : ""}</div>`;
}
const egNarrow = () => innerWidth < 720;
function egOpen(id, from) {
  const s = egStage(id);
  if (!s) return;
  const p = egPanelEl(), inner = $(".egp-in", p), was = p.classList.contains("on"), dir = was && eg.sel ? Math.sign(egStages().indexOf(s) - egStages().findIndex((x) => x.id === eg.sel)) || 1 : 0;
  if (!was) eg.lastFocus = from || document.activeElement;
  eg.sel = id;
  egMark(id);
  // Arrows that lead into the step carry a dot to it.
  egRide((eg.doc.edges || []).filter((e) => e.to === id && !e.loop).map((e) => [e.from, e.to]));
  if (was) {
    gsap.timeline()
      .to(inner, { opacity: 0, x: -10 * dir, duration: T(0.12), ease: "power2.in" })
      .add(() => { inner.innerHTML = egPanelHtml(s); p.scrollTop = 0; })
      .fromTo(inner, { opacity: 0, x: 12 * dir }, { opacity: 1, x: 0, duration: T(0.35), ease: "expo.out" });
    return;
  }
  inner.innerHTML = egPanelHtml(s);
  p.scrollTop = 0;
  p.classList.add("on");
  $("#eg-scrim").classList.add("on");
  gsap.killTweensOf([p, inner]);
  const narrow = egNarrow();
  gsap.fromTo(p, narrow ? { y: 40, opacity: 0, x: 0 } : { x: 36, opacity: 0, y: 0 }, { x: 0, y: 0, opacity: 1, duration: T(0.5), ease: "expo.out" });
  gsap.fromTo(inner.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: T(0.5), ease: "expo.out", stagger: T(0.025), delay: T(0.05), clearProps: "opacity,transform" });
  if (narrow) gsap.fromTo("#eg-scrim", { opacity: 0 }, { opacity: 1, duration: T(0.3) });
  $("[data-eg-close]", p)?.focus({ preventScroll: true });
}
function egClose(keepSel) {
  const p = $("#eg-panel");
  if (!p?.classList.contains("on")) return;
  const narrow = egNarrow();
  gsap.killTweensOf(p);
  gsap.to(p, { ...(narrow ? { y: 30 } : { x: 24 }), opacity: 0, duration: T(0.22), ease: "power2.in", onComplete: () => { p.classList.remove("on"); gsap.set(p, { clearProps: "transform,opacity" }); } });
  gsap.to("#eg-scrim", { opacity: 0, duration: T(0.2), onComplete: () => $("#eg-scrim")?.classList.remove("on") });
  egStopRide();
  const dot = $(".eg-dot");
  if (dot) gsap.set(dot, { opacity: 0 });
  if (!keepSel) { eg.sel = null; egMark(null); }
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
  return `<h2 class="eg-h2" data-toc>Class definition</h2>
    <p class="sub">The engine's public surface and the types that go in and out of it. Pick one; a method that runs a step opens that step.</p>
    <div class="eg-tabs" role="tablist">${cls.map((c, i) => `<button type="button" role="tab" class="${i === eg.cls ? "on" : ""}" aria-selected="${i === eg.cls}" data-eg-cls="${i}">${esc(c.name)}<small>${esc(c.kind || "")}</small></button>`).join("")}</div>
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

/* ---------- Outside interfaces ---------- */
function egInterfacesHtml() {
  const xs = eg.doc?.interfaces || [];
  if (!xs.length) return "";
  return `<h2 class="eg-h2" data-toc>Every outside interface</h2>
    <div class="eg-ifs">${xs.map((x) => `<div class="eg-if"><div><b>${esc(x.name)}</b>${x.kind ? `<span class="eg-kind">${esc(x.kind)}</span>` : ""}</div><p>${esc(x.what || "")}</p><div class="eg-chips">${(x.stages || []).map((id) => egStage(id)).filter(Boolean).map((s) => `<button type="button" data-eg-open="${esc(s.id)}"><i class="eg-c${egPhaseIx(s.phase) % 8}"></i>${esc(s.label)}</button>`).join("")}</div></div>`).join("")}</div>`;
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
  // A quiet redraw (the page's own polling) rebuilds in place; only arriving on the tab plays the entrance.
  const first = !eg.shown;
  eg.shown = true;
  egBuild(first);
  if (first) egReveal();
}
/* Lower sections rise in as they scroll into view (after the page's own reveal has reset ScrollTrigger). */
function egReveal() {
  if (RM) return;
  requestAnimationFrame(() => {
    const els = $$(".eg-h2, .eg-tabs, .eg-cls, .eg-if, .eg-notes", $("[data-eg]") || document).filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 16 });
    ScrollTrigger.batch(els, { start: "top 94%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.05, overwrite: true, clearProps: "opacity,transform" }) });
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
  const all = egStages(), i = all.findIndex((s) => s.id === eg.sel);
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
