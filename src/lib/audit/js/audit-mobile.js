/* Phones and tablets (audit-mobile.css has the rest). Three things CSS can't do on its own:
   - Create's composer rides above the software keyboard (iOS Safari leaves fixed elements behind it),
   - the page keeps the feed clear of the composer however tall it grows,
   - the sidebar sheet follows a finger shut, and is caught mid-flight.
   - the creator sheet and the full-screen carousel are pulled down to close.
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
  setTimeout(() => (drag.moved = false), 400); // the browser may send no click at all after a moved touch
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

/* ---------- Pulls: the creator sheet and the full-screen carousel, pulled down to close ----------
   The same gesture for both. While the finger is down the sheet (or the slide) is the finger and the veil
   behind it fades with it; let go past a third of the way, or with a downward flick, and it closes from where
   it is, else it settles back. Upward, it resists. Only down counts: across is the editor's own slide swipe. */
const pull = { id: null, kind: "", x: 0, y: 0, dy: 0, t: 0, v: 0, on: false, moved: false };
const cxView = () => $("#cx.ed.on");
document.addEventListener("pointerdown", (e) => {
  if (pull.id !== null || e.pointerType === "mouse" || !PHONE.matches) return;
  const t = e.target;
  let kind = "";
  // The sheet pulls from its grabber and edges; its list scrolls.
  if (t.closest?.(".cp.open .cp-pop") && !t.closest(".cp-list")) kind = "sheet";
  else {
    const el = cxView();
    // Not mid-flight, not while words are edited or the photo panel is open, and never from a word, which drags.
    if (el && el.contains(t) && cx.ed && !el.classList.contains("closing") && !$(".cx-ghost, .tb, .library-open", el)
      && t.closest(".cx-bg, .deck-stage") && !t.closest(".cz-hit, button, input, textarea, [contenteditable], .cz-size")) kind = "view";
  }
  if (kind) Object.assign(pull, { id: e.pointerId, kind, x: e.clientX, y: e.clientY, dy: 0, t: e.timeStamp, v: 0, on: false, moved: false });
});
document.addEventListener("pointermove", (e) => {
  if (e.pointerId !== pull.id) return;
  const dx = e.clientX - pull.x, dy = e.clientY - pull.y;
  if (!pull.on) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (dy <= 0 || Math.abs(dy) < Math.abs(dx) * 1.2) return (pull.id = null); // across, or up: not a pull
    pull.on = pull.moved = true;
    if (pull.kind === "sheet") $(".cp").dataset.drag = "";
    try { e.target.setPointerCapture?.(e.pointerId); } catch {}
  }
  const y = dy < 0 ? dy * 0.15 : dy;
  const dt = Math.max(1, e.timeStamp - pull.t);
  pull.v = (dy - pull.dy) / dt;
  pull.dy = dy;
  pull.t = e.timeStamp;
  if (pull.kind === "sheet") {
    const root = $(".cp"), pop = $(".cp-pop", root);
    pop.style.transform = `translateY(${y}px)`;
    root.style.setProperty("--cp-veil", String(Math.max(0, 1 - y / pop.offsetHeight)));
    return;
  }
  const el = cxView();
  if (!el) return;
  const p = Math.min(1, Math.max(0, y) / (innerHeight * 0.5));
  gsap.set($(".cx-ed", el), { y });
  gsap.set($(".cx-bg", el), { opacity: 1 - p * 0.8 });
  gsap.set($$(".cx-top, .cx-photo", el), { opacity: Math.max(0, 1 - y / 120) });
});
function pullEnd(e, cancel) {
  if (e.pointerId !== pull.id) return;
  pull.id = null;
  if (!pull.on) return;
  setTimeout(() => (pull.moved = false), 400); // the browser may send no click at all after a moved touch
  if (pull.kind === "sheet") {
    const root = $(".cp"), pop = $(".cp-pop", root);
    const close = !cancel && (pull.dy > pop.offsetHeight / 3 || pull.v > 0.45);
    // Back to the sheet's CSS transition, which starts from where the finger left it.
    delete root.dataset.drag;
    void pop.offsetWidth;
    pop.style.transform = "";
    root.style.removeProperty("--cp-veil");
    if (close) cpHide();
    return;
  }
  const el = cxView();
  if (!el) return;
  if (!cancel && (pull.dy > innerHeight / 3 || pull.v > 0.5)) return closeCx(); // flies home from where it is
  const settle = { duration: RM ? 0.15 : 0.32, ease: "power3.out" };
  gsap.to($(".cx-ed", el), { y: 0, ...settle, clearProps: "transform" });
  gsap.to($(".cx-bg", el), { opacity: 1, ...settle, clearProps: "opacity" });
  gsap.to($$(".cx-top, .cx-photo", el), { opacity: 1, ...settle, clearProps: "opacity" });
}
document.addEventListener("pointerup", (e) => pullEnd(e));
document.addEventListener("pointercancel", (e) => pullEnd(e, true));
// A pull that ends over the photo or the dark isn't a tap on it (which would open the photos or close the view).
document.addEventListener("click", (e) => {
  if (!pull.moved) return;
  pull.moved = false;
  e.preventDefault();
  e.stopPropagation();
}, true);
/* A tap on the veil behind the sheet closes it. The veil is the picker's own ::before, so the tap lands on it. */
document.addEventListener("click", (e) => {
  if (PHONE.matches && e.target.matches?.(".cp.open")) cpHide(false);
});
