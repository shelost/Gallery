/* Phones and tablets (audit-mobile.css has the rest). Three things CSS can't do on its own:
   - Create's composer rides above the software keyboard (iOS Safari leaves fixed elements behind it),
   - the page keeps the feed clear of the composer however tall it grows,
   - the sidebar sheet follows a finger shut, and is caught mid-flight.
   Only transform and opacity move. */
const COARSE = matchMedia("(pointer: coarse)");

/* ---------- The composer: its height for the page, and its lift above the keyboard ---------- */
let composer = null, heightTimer = 0;
const composerRO = new ResizeObserver(() => {
  // A growing textarea eases over a few frames; the page reads the height once it has settled.
  clearTimeout(heightTimer);
  heightTimer = setTimeout(composerHeight, 120);
});
function composerHeight() {
  const pinned = composer?.isConnected && PHONE.matches && getComputedStyle(composer).position === "fixed";
  const h = pinned ? Math.round(composer.offsetHeight) : 0;
  if (h) document.body.style.setProperty("--composer-h", `${h}px`);
  else document.body.style.removeProperty("--composer-h");
}
/* How much of the layout viewport the keyboard covers. Android (interactive-widget=resizes-content) shrinks the
   layout itself, so this stays 0 there; iOS Safari only shrinks the visual viewport, so the composer is lifted. */
function keyboardLift() {
  if (!composer?.isConnected) return;
  const vv = visualViewport;
  const covered = vv && PHONE.matches ? Math.max(0, document.documentElement.clientHeight - vv.height - vv.offsetTop) : 0;
  composer.style.translate = covered > 1 ? `0 ${-Math.round(covered)}px` : "";
}
visualViewport?.addEventListener("resize", keyboardLift);
visualViewport?.addEventListener("scroll", keyboardLift);
PHONE.addEventListener("change", () => { composerHeight(); keyboardLift(); });

/* The page redraws its view wholesale, so the composer is found again after each draw. */
function onDrawn() {
  const bar = $("#view .mj-bar");
  if (bar !== composer) {
    if (composer) composerRO.unobserve(composer);
    composer = bar;
    if (bar) composerRO.observe(bar);
    composerHeight();
  }
  const input = $("#mj-in");
  // The return key says what it does: Enter sends here (audit-sandbox.js), Shift+Enter is a new line.
  if (input && !input.hasAttribute("enterkeyhint")) {
    input.setAttribute("enterkeyhint", "send");
    input.setAttribute("autocapitalize", "sentences");
  }
}
new MutationObserver(onDrawn).observe($("#view"), { childList: true });
onDrawn();

/* Sent from a phone: the keyboard steps aside so the new carousel can be seen arriving. */
document.addEventListener("submit", (e) => {
  if (e.target.id === "mj-form" && COARSE.matches) requestAnimationFrame(() => $("#mj-in")?.blur());
});

/* A carousel being assembled keeps its newest slide in view (audit-sandbox.js), but not under a finger that is
   swiping along it: the rail remembers when it was last touched. */
document.addEventListener("touchstart", (e) => {
  const rail = e.target.closest?.(".mj-row.pend .rail");
  if (rail) rail.dataset.touched = String(Date.now());
}, { passive: true });

/* ---------- The sidebar sheet: drag it shut ----------
   While the finger is down the sheet is the finger (1:1, the veil fading with it); let go and it either finishes
   closing or springs back, on the sheet's own CSS transition, from wherever it is. A fast flick closes it too. */
const nav = $("#nav"), scrim = $("#nav-scrim");
const drag = { id: null, x: 0, y: 0, dx: 0, t: 0, v: 0, on: false, moved: false };
function dragStart(e) {
  if (!PHONE.matches || !document.documentElement.classList.contains("nav-open") || drag.id !== null || e.pointerType === "mouse") return;
  Object.assign(drag, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, t: e.timeStamp, v: 0, on: false, moved: false });
}
function dragMove(e) {
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    // A vertical move is the list scrolling: leave it to the browser.
    if (Math.abs(dy) > Math.abs(dx)) return dragEnd(e, true);
    drag.on = drag.moved = true;
    nav.dataset.drag = scrim.dataset.drag = "";
    try { e.target.setPointerCapture?.(e.pointerId); } catch {}
  }
  const w = nav.offsetWidth;
  // Past fully open, the sheet resists (rubber-band) instead of stopping dead.
  const x = dx > 0 ? dx * 0.15 : Math.max(dx, -w);
  const dt = Math.max(1, e.timeStamp - drag.t);
  drag.v = (dx - drag.dx) / dt;
  drag.dx = dx;
  drag.t = e.timeStamp;
  nav.style.transform = `translateX(${x}px)`;
  scrim.style.opacity = String(1 + Math.min(0, x) / w);
}
function dragEnd(e, cancel) {
  if (e.pointerId !== drag.id) return;
  drag.id = null;
  if (!drag.on) return;
  const w = nav.offsetWidth;
  const close = !cancel && (drag.dx < -w * 0.4 || drag.v < -0.45);
  // Hand back to the CSS transition, which starts from where the finger left the sheet.
  delete nav.dataset.drag;
  delete scrim.dataset.drag;
  void nav.offsetWidth;
  nav.style.transform = "";
  scrim.style.opacity = "";
  if (close) navToggle(false);
}
for (const el of [nav, scrim]) {
  el.addEventListener("pointerdown", dragStart);
  el.addEventListener("pointermove", dragMove);
  el.addEventListener("pointerup", (e) => dragEnd(e));
  el.addEventListener("pointercancel", (e) => dragEnd(e, true));
}
/* A drag that ends over a link isn't a tap on it. */
for (const el of [nav, scrim]) el.addEventListener("click", (e) => {
  if (!drag.moved) return;
  drag.moved = false;
  e.preventDefault();
  e.stopPropagation();
}, true);
