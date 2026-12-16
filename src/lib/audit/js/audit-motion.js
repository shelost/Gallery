/* Motion for /audit: the tab underline slides to the tab you pick, a new tab's content rises in,
   blocks fade up as they scroll into view (a short stagger when several arrive together), images
   fade in once loaded, and the lightbox grows from nothing. All of it is off under
   prefers-reduced-motion. Served at /audit/js/audit-motion.js; motionAfterDraw runs after each draw. */
const motion = { tab: null, bar: null, io: null, mo: null };
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
const REVEAL = [
  ".head", ".facts", ".post", ".pair", ".spec", ".reads > div", ".os", ".device", ".gen-form",
  "section.part > h2", "section.part > .sub", "#view > h2", "#view > .sub", "#view > .steps > li",
  "table.type", ".roles > div", ".motifs li", ".chip", ".bars > div", ".fitter", ".thumbs", ".legend",
].join(",");

function motionReveal(root) {
  if (REDUCED.matches) return;
  motion.io ??= new IntersectionObserver(
    (entries) => {
      const coming = entries.filter((e) => e.isIntersecting);
      coming.forEach((e, i) => {
        e.target.style.setProperty("--rv", `${Math.min(i, 8) * 55}ms`);
        e.target.classList.add("in");
        motion.io.unobserve(e.target);
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
  );
  for (const el of root.querySelectorAll(REVEAL)) {
    if (el.classList.contains("rv")) continue;
    el.classList.add("rv");
    motion.io.observe(el);
  }
}
function motionImages(root) {
  for (const im of root.querySelectorAll("img:not(.ld)")) {
    if (im.complete && im.naturalWidth) im.classList.add("ld");
    else {
      const done = () => im.classList.add("ld");
      im.addEventListener("load", done, { once: true });
      im.addEventListener("error", done, { once: true });
    }
  }
}
/* The underline: one bar under the nav that moves from the last tab to this one. */
function motionNav() {
  const nav = document.getElementById("nav");
  const on = nav.querySelector("a.on");
  if (!on) return;
  const bar = document.createElement("span");
  bar.className = "nav-bar";
  nav.appendChild(bar);
  const place = (a) => {
    bar.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop + a.offsetHeight}px)`;
    bar.style.width = `${a.offsetWidth}px`;
  };
  if (motion.bar && !REDUCED.matches) {
    bar.style.transition = "none";
    bar.style.transform = motion.bar.transform;
    bar.style.width = motion.bar.width;
    bar.getBoundingClientRect();
    bar.style.transition = "";
  }
  requestAnimationFrame(() => {
    place(on);
    motion.bar = { transform: bar.style.transform, width: bar.style.width };
  });
}
function motionAfterDraw(tab, view) {
  motionNav();
  if (tab !== motion.tab) {
    motion.tab = tab;
    if (!REDUCED.matches) {
      view.classList.remove("swap");
      view.getBoundingClientRect();
      view.classList.add("swap");
    }
  }
  motionReveal(view);
  motionImages(view);
  if (!motion.mo) {
    // Content drawn later (the generation queue, the reels) gets the same treatment.
    motion.mo = new MutationObserver(() => {
      motionReveal(view);
      motionImages(document.body);
    });
    motion.mo.observe(view, { childList: true, subtree: true });
  }
}
addEventListener("resize", () => {
  const on = document.querySelector("#nav a.on");
  const bar = document.querySelector("#nav .nav-bar");
  if (on && bar) {
    bar.style.transition = "none";
    bar.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop + on.offsetHeight}px)`;
    bar.style.width = `${on.offsetWidth}px`;
  }
});

document.head.insertAdjacentHTML("beforeend", `<style>
  :root { --ease-out: cubic-bezier(.22, 1, .36, 1); }
  nav { position: relative; }
  nav a { transition: color .25s ease; }
  nav a:hover { color: #111; }
  nav a.on { border-bottom-color: transparent; }
  .nav-bar { position: absolute; left: 0; top: -1.5px; height: 1.5px; background: #111; border-radius: 1px; transition: transform .45s var(--ease-out), width .45s var(--ease-out); pointer-events: none; }
  #view.swap { animation: viewIn .55s var(--ease-out) both; }
  @keyframes viewIn { from { opacity: 0; transform: translateY(12px); } }
  .rv { opacity: 0; transform: translateY(14px); transition: opacity .6s var(--ease-out) var(--rv, 0ms), transform .7s var(--ease-out) var(--rv, 0ms); }
  .rv.in { opacity: 1; transform: none; }
  #view img { transition: opacity .5s ease, transform .5s var(--ease-out); }
  #view img:not(.ld) { opacity: 0; }
  .sl, .gen-sl, .strip img, .reads img, .device .shot { transition: transform .35s var(--ease-out), box-shadow .35s var(--ease-out); }
  .sl:hover, .gen-sl:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(0,0,0,.12); }
  .strip img:hover, .reads img:hover { transform: translateY(-2px); }
  .nudge { transition: opacity .2s, transform .2s var(--ease-out); }
  .nudge:active { transform: scale(.92); }
  #lb { display: flex !important; opacity: 0; pointer-events: none; transition: opacity .3s ease; }
  #lb.show { opacity: 1; pointer-events: auto; }
  #lb img { transform: scale(.94); transition: transform .45s var(--ease-out); }
  #lb.show img { transform: none; }
  details > :not(summary) { animation: viewIn .4s var(--ease-out) both; }
  summary { transition: color .2s; }
  summary:hover { color: #111; }
  @media (prefers-reduced-motion: reduce) {
    .rv, #view img:not(.ld) { opacity: 1; transform: none; transition: none; }
    #view.swap, details > :not(summary) { animation: none; }
    .nav-bar, .sl, .gen-sl, #lb, #lb img { transition: none; }
    .sl:hover, .gen-sl:hover { transform: none; }
  }
</style>`);

/* The lightbox closes by class so it can fade (the page's zoom() opens it). */
addEventListener("DOMContentLoaded", () => {
  const lb = document.getElementById("lb");
  lb.addEventListener("click", () => lb.classList.remove("show"));
  addEventListener("keydown", (e) => e.key === "Escape" && lb.classList.remove("show"));
});
