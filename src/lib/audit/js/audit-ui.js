/* Shared helpers for /audit: markup builders, the lightbox, the modal, and the motion (GSAP + Flip). */
gsap.registerPlugin(Flip, ScrollTrigger, ScrollToPlugin);
const F = "/audit/files/";
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = (d) => (RM ? 0 : d);
/* The shared motion timings (audit-tokens.css), in seconds, for gsap: a tween and a CSS transition of the same
   kind run the same length. ease (gsap's quint ease-out, the curve of --ease-out): entering, leaving and layout moves; io: something travelling on its own. */
const MOTION = (() => {
  const cs = getComputedStyle(document.documentElement);
  const s = (n, d) => { const v = parseFloat(cs.getPropertyValue(n)); return Number.isFinite(v) ? v : d; };
  return { press: s("--dur-press", 0.12), quick: s("--dur-1", 0.14), base: s("--dur-2", 0.22), layout: s("--dur-3", 0.32), sheet: s("--dur-4", 0.36), ease: "power4.out", io: "power3.inOut" };
})();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const src = (p) => (/^(https?:|\/|data:)/.test(p) ? p : F + String(p).replace(/\.png$/, ".jpg"));
const pct = (n, d, dp = 0) => (d ? `${((100 * n) / d).toFixed(dp)}%` : "—");
const median = (xs) => { const a = xs.filter((x) => x != null).sort((p, q) => p - q); const m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : null; };
const dateOf = (iso) => { if (!iso) return ""; const d = new Date(iso); return isNaN(d) ? String(iso) : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
const sw = (c) => (c ? `<span class="sw" style="background:${esc(c)}"></span>${esc(c)}` : "");
const cap1 = (s) => String(s || "").replace(/^\s*(make a carousel( about)?:?\s*)/i, "").replace(/^./, (c) => c.toUpperCase());
/* A carousel remade from one of the creator's reels (ovid-next's remix mode): "Remixed from reel", linking it.
   Only an Instagram reel url is drawn as a link; the cloud never sends the transcript. */
const REEL_URL = /^https:\/\/(www\.)?instagram\.com\/(reel|reels|p)\/[\w-]{5,40}\/?$/;
const shortCount = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const reelLink = (j, cls = "mj-reel") => {
  const r = j?.remix;
  if (r?.kind !== "reel" || !REEL_URL.test(String(r.url || ""))) return "";
  const plays = Number.isFinite(r.plays) ? ` · ${shortCount(r.plays)} plays` : "";
  return `<a class="${cls}" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" title="Open the reel this carousel was remade from">Remixed from reel${plays}</a>`;
};
async function get(path) {
  try { const r = await fetch(F + path, { cache: "no-cache" }); return r.ok ? await r.text() : null; } catch { return null; }
}
const getJson = (p) => get(p).then((t) => (t ? JSON.parse(t) : null));

/* Pictures come down at the size they are shown. Every picture of the audit's files the page draws gets a
   srcset of WebP thumbnails (the files route makes them, ?w=) and the original for large screens; the
   original stays in data-full for the lightbox and downloads. Off-screen ones wait until they're near. */
const THUMBABLE = /^\/audit\/files\/[^?"]+\.(jpe?g|png|webp)$/i;
const thumbSet = (u) => `${u}?w=96 96w, ${u}?w=400 400w, ${u}?w=800 800w, ${u} 2000w`;
function thumbify(html) {
  return html.replace(/<img\b([^>]*)>/g, (tag, attrs) => {
    if (/\b(srcset|data-full|data-nothumb)=/.test(attrs)) return tag;
    const u = attrs.match(/\bsrc="([^"]+)"/)?.[1];
    if (!u || !THUMBABLE.test(u)) return tag;
    const lazy = /\bloading=/.test(attrs) ? "" : ' loading="lazy"';
    const dec = /\bdecoding=/.test(attrs) ? "" : ' decoding="async"';
    // Explicit sizes: with sizes=auto, Chrome fetches the largest candidate before layout and then the right one.
    const sizes = /\bclass="av\b/.test(attrs) ? "48px" : "240px";
    return `<img${attrs}${lazy}${dec} data-full="${u}" srcset="${thumbSet(u)}" sizes="${sizes}">`;
  }).replace(/url\('(\/audit\/files\/[^')?]+\.(?:jpe?g|png|webp))'\)/gi, "url('$1?w=800')");
}
/* The original behind a picture, thumbnail or not. */
const fullOf = (img) => img?.dataset.full || img?.getAttribute("src") || "";

/* One slide, zoomable. */
/* Every slide and photo can be saved: the arrow in its corner downloads the file under a readable name. */
const DL_ICON = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const dlName = (p) => String(p).replace(/^\/?audit\/files\//, "").replace(/\//g, "-").replace(/\.png$/, ".jpg");
const dl = (p) => `<a class="dl" href="${esc(src(p))}" download="${esc(dlName(p))}" aria-label="Download" title="Download">${DL_ICON}</a>`;
/* Instagram's slide counter, "2/5" in a slide's top corner (audit-viewer.css .slide-n): over the slide on the page,
   never drawn into its picture, so Download and saved PNGs are without it. A one-slide carousel has none. `cls`
   "lg": the size for one big slide. */
const slideCount = (i, n, cls = "") => (n > 1 ? `<span class="slide-n${cls ? ` ${cls}` : ""}" aria-hidden="true">${i + 1}/${n}</span>` : "");
/* The counters of a row of slides whose length can change as it fills: the first `n` slides numbered, the rest
   (grey ones still to come) and every one of a row of one without. */
function countSlides(rail, n) {
  $$("figure", rail).forEach((fig, i) => {
    const want = n > 1 && i < n ? `${i + 1}/${n}` : "";
    let tag = $(".slide-n", fig);
    if (!want) return tag && (tag.hidden = true);
    if (!tag) { fig.insertAdjacentHTML("beforeend", slideCount(0, 2)); tag = $(".slide-n", fig); }
    tag.hidden = false;
    if (tag.textContent !== want) tag.textContent = want;
  });
}
const slide = (p, n, extra = "", cls = "") => `<figure class="sl ${cls}"><img loading="lazy" src="${esc(src(p))}" alt="" data-z>${extra}${n ? `<span class="n">${n}</span>` : ""}${dl(p)}</figure>`;
/* A carousel: kicker line, the hook as a big title, then its slides (rail, or a grid via Flip). */
function carousel({ kicker = "", title = "", prompt = "", slides = "", after = "", id = "", small = false, actions = "" }) {
  return `<article class="car" data-group ${id ? `id="${esc(id)}"` : ""}>
    <div class="car-k">${kicker}<span class="x">${actions}<button class="btn" type="button" data-layout>Grid</button></span></div>
    ${title ? `<h3 class="car-t${small ? " sm" : ""}">${esc(title)}</h3>` : ""}
    ${prompt ? `<p class="car-p">Prompt: <q>${esc(prompt)}</q></p>` : ""}
    <div class="rail">${slides}</div>${after}</article>`;
}
const caption = (c) => (c ? `<p class="capt" title="Click to expand">${esc(c)}</p>` : "");

/* Rail ↔ grid, animated with Flip. */
function toggleLayout(btn) {
  const car = btn.closest(".car");
  const items = $$(".rail > *", car);
  const state = Flip.getState(items);
  car.classList.toggle("grid");
  btn.classList.toggle("on", car.classList.contains("grid"));
  btn.textContent = car.classList.contains("grid") ? "Row" : "Grid";
  Flip.from(state, { duration: T(0.45), ease: "power3.inOut", stagger: T(0.008), absolute: false, scale: false });
}

/* Lightbox: the clicked image grows out of its slide (Flip) and goes back into it. */
const lb = { el: null, img: null, list: [], i: 0, from: null };
function lbOpen(imgEl) {
  lb.el ??= $("#lb"); lb.img ??= $("#lb img");
  const group = imgEl.closest("[data-group]") || imgEl.closest("section") || document;
  lb.list = $$("img[data-z]", group).filter((x) => x.src);
  lb.i = Math.max(0, lb.list.indexOf(imgEl));
  lb.from = imgEl;
  lbShow(imgEl);
  lb.el.classList.add("on");
  lb.el.setAttribute("aria-hidden", "false");
  lbCount();
  gsap.fromTo(".lb-bg", { opacity: 0 }, { opacity: 1, duration: T(0.25) });
  gsap.fromTo("#lb button, .lb-c, .lb-d", { opacity: 0 }, { opacity: 1, duration: T(0.2), delay: T(0.1) });
  imgEl.dataset.flipId = lb.img.dataset.flipId = "lb";
  const state = Flip.getState(imgEl, { props: "borderRadius" });
  Flip.from(state, { targets: lb.img, duration: T(0.45), ease: "expo.out", scale: true });
}
/* The thumbnail already on screen shows at once; the original takes its place as soon as it is in. */
function lbShow(img) {
  const full = fullOf(img), now = img.currentSrc || img.src;
  lb.img.src = now;
  if (!full || full === now) return;
  const hi = new Image();
  hi.decoding = "async";
  hi.src = full;
  hi.decode().then(() => { if (lb.list[lb.i] === img) lb.img.src = full; }, () => {});
}
function lbCount() {
  $(".lb-c").textContent = lb.list.length > 1 ? `${lb.i + 1} / ${lb.list.length}` : "";
  const a = $(".lb-d"), img = lb.list[lb.i];
  if (a && img) { a.href = fullOf(img); a.download = dlName(fullOf(img)); }
}
function lbClose() {
  if (!lb.el?.classList.contains("on")) return;
  const back = lb.list[lb.i];
  const done = () => { lb.el.classList.remove("on"); lb.el.setAttribute("aria-hidden", "true"); gsap.set(lb.img, { clearProps: "all" }); };
  gsap.to(".lb-bg, #lb button, .lb-c, .lb-d", { opacity: 0, duration: T(0.22) });
  const r = back?.getBoundingClientRect();
  if (back && r && r.bottom > 0 && r.top < innerHeight) Flip.fit(lb.img, back, { duration: T(0.36), ease: "expo.inOut", scale: true, onComplete: done });
  else gsap.to(lb.img, { opacity: 0, scale: 0.96, duration: T(0.25), onComplete: done });
}
function lbStep(d) {
  if (lb.list.length < 2) return;
  lb.i = (lb.i + d + lb.list.length) % lb.list.length;
  const next = lb.list[lb.i];
  gsap.timeline()
    .to(lb.img, { x: -24 * d, opacity: 0, duration: T(0.12), ease: "power2.in" })
    .add(() => { lbShow(next); lbCount(); })
    .fromTo(lb.img, { x: 24 * d, opacity: 0 }, { x: 0, opacity: 1, duration: T(0.24), ease: "power3.out" });
}

/* Modal: a card that rises out of the button that opened it. */
function modal(title, html, fromEl, cls = "") {
  const m = $("#modal");
  $(".m-card", m).className = `m-card ${cls}`;
  $(".m-h b", m).textContent = title;
  $(".m-b", m).innerHTML = thumbify(html);
  m.classList.add("on");
  m.setAttribute("aria-hidden", "false");
  const card = $(".m-card", m);
  const r = fromEl?.getBoundingClientRect();
  gsap.fromTo(".m-bg", { opacity: 0 }, { opacity: 1, duration: T(0.25) });
  gsap.fromTo(card, { opacity: 0, scale: 0.92, y: 16, transformOrigin: r ? `${r.left + r.width / 2 - card.getBoundingClientRect().left}px top` : "50% 0" }, { opacity: 1, scale: 1, y: 0, duration: T(0.32), ease: "expo.out" });
}
function modalClose() {
  const m = $("#modal");
  if (!m.classList.contains("on")) return;
  gsap.to(".m-bg", { opacity: 0, duration: T(0.2) });
  gsap.to(".m-card", { opacity: 0, scale: 0.96, y: 8, duration: T(0.2), ease: "power2.in", onComplete: () => { m.classList.remove("on"); m.setAttribute("aria-hidden", "true"); } });
}
/* Text kept for modals, by key. */
const MODALS = {};
let modalN = 0;
const modalBtn = (label, title, html) => { const k = `m${modalN++}`; MODALS[k] = { title, html }; return `<button class="btn" type="button" data-modal="${k}">${esc(label)}</button>`; };

/* Segmented controls: the dark pill slides to the picked option. */
function segMove(seg, instant) {
  let bg = $(".seg-bg", seg);
  if (!bg) { bg = document.createElement("i"); bg.className = "seg-bg"; seg.prepend(bg); }
  const on = $(":scope > .on", seg);
  if (!on) { bg.style.opacity = 0; return; }
  // A CSS transition on transform: it glides on the compositor even while the new page is being built, and retargets mid-way.
  bg.style.transition = instant || RM ? "none" : "";
  bg.style.transform = `translateX(${on.offsetLeft}px)`;
  bg.style.width = `${on.offsetWidth}px`;
  bg.style.opacity = 1;
}

/* Entrances: sections and tiles rise in as they scroll into view; numbers count up; bars grow. */
function reveal(root) {
  ScrollTrigger.getAll().forEach((t) => t.kill());
  if (RM) return;
  ScrollTrigger.batch($$(".tile, .car, .fontcard, .spec, .card-style, .dev", root), {
    start: "top 92%",
    once: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.04, overwrite: true }),
  });
  for (const el of $$("[data-count]", root)) {
    const to = +el.dataset.count, dp = +(el.dataset.dp || 0), suf = el.dataset.suf || "";
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.1, ease: "power3.out", onUpdate: () => (el.textContent = o.v.toFixed(dp) + suf) }) });
  }
  for (const el of $$(".hbars i, .stack i, .mini i", root)) {
    const vertical = el.parentElement.classList.contains("mini");
    ScrollTrigger.create({ trigger: el, start: "top 96%", once: true, onEnter: () => gsap.from(el, { [vertical ? "scaleY" : "scaleX"]: 0, duration: 0.9, ease: "expo.out", delay: Math.random() * 0.12 }) });
  }
  for (const c of $$(".ring .fg", root)) {
    const len = c.getTotalLength(), to = +c.dataset.v;
    gsap.set(c, { strokeDasharray: len, strokeDashoffset: len });
    ScrollTrigger.create({ trigger: c, start: "top 95%", once: true, onEnter: () => gsap.to(c, { strokeDashoffset: len * (1 - to), duration: 1.3, ease: "expo.out" }) });
  }
}
const num = (v, dp = 0, suf = "") => `<span data-count="${v}" data-dp="${dp}" data-suf="${esc(suf)}">${(+v).toFixed(dp)}${esc(suf)}</span>`;
const ring = (v, label, color = "#16161a") => `<div class="ring"><svg viewBox="0 0 68 68"><circle class="bg" cx="34" cy="34" r="28"/><circle class="fg" cx="34" cy="34" r="28" stroke="${color}" data-v="${v}"/></svg><b>${Math.round(v * 100)}%</b><span>${esc(label)}</span></div>`;

document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.matches("img[data-z]") && !t.closest("#lb")) return lbOpen(t);
  if (t.closest(".lb-d")) return;
  if (t.closest("#lb")) { if (t.matches(".lb-p")) return lbStep(-1); if (t.matches(".lb-n")) return lbStep(1); return lbClose(); }
  if (t.matches("[data-layout]")) return toggleLayout(t);
  if (t.matches("[data-modal]")) { const m = MODALS[t.dataset.modal]; return m && modal(m.title, m.html, t); }
  if (t.closest("#modal") && (t.matches(".m-bg") || t.closest(".m-h button"))) return modalClose();
  if (t.matches(".capt")) t.classList.toggle("open");
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { lbClose(); modalClose(); }
  if ($("#lb.on")) { if (e.key === "ArrowLeft") lbStep(-1); if (e.key === "ArrowRight") lbStep(1); }
});
