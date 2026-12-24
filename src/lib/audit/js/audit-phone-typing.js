/* ---------- Typing on a phone (audit-phone.js) ----------
   While words are being typed, the keyboard takes the bottom of the screen. Font, Color and Box sit right on top
   of it, with the chosen one's options above them, and the slide moves up, whole and at the same size, until the
   words being typed sit above those (nothing zooms). iPhone Safari has no VirtualKeyboard API and doesn't resize
   the page for the keyboard, so where the keyboard starts is read from the visual viewport; Android Chrome resizes
   the page (interactive-widget=resizes-content), which reads the same way. The slide keeps the size it had when
   typing began, so the words never jump. Fields under 16px make Safari zoom in on focus: while the phone editor is
   open the page is held at its scale. Nothing here writes to the words while a Korean (or any IME) composition is
   under way. */
const PH_KB_MIN = 120; // less than this is a browser's bar coming and going, not a keyboard

/* The bottom of what can be seen, in the page's own coordinates, and how far the visual viewport is scrolled. */
function phSeen() {
  const v = window.visualViewport;
  return v ? { bottom: v.offsetTop + v.height, top: v.offsetTop } : { bottom: innerHeight, top: 0 };
}
/* The words being typed: the editor's box around its field. */
const phTypedBox = () => ph.el && ($(".cz-edit__box", ph.el) || document.activeElement?.closest?.(".cz-edit__box"));

function phKbStart() {
  if (!ph.el || ph.kb) return;
  // The height before the keyboard: the page's, which Android shrinks once the keyboard is up.
  ph.kb = { base: ph.el.clientHeight, w: ph.el.clientWidth, shift: 0, composing: false };
  ph.el.classList.add("ph-typing");
  phKbLay();
}
/* Back to no keyboard: also when the phone editor closes or the screen widens mid-typing (#cx is reused). */
function phKbReset(el) {
  ph.kb = null;
  el.classList.remove("ph-typing", "ph-kb");
  for (const k of ["--ph-kb-shift", "--ph-seen-top"]) el.style.setProperty(k, "0px");
}
function phKbEnd() {
  if (!ph.el || !ph.kb) return;
  const kbBase = ph.kb.base;
  phKbReset(ph.el);
  // Android shrinks the page for the keyboard, which is still on its way down: the resize that follows lays the
  // page out again, at its full height, instead of laying it out small for a moment now.
  if (ph.el.clientHeight < kbBase - PH_KB_MIN) return;
  phLay();
  phSettle();
}

/* Where the bars and the slide go, for where the keyboard is now. */
function phKbLay() {
  const el = ph.el, kb = ph.kb;
  if (!el || !kb) return;
  const seen = phSeen();
  const up = kb.base - seen.bottom >= PH_KB_MIN;
  el.classList.toggle("ph-kb", up);
  const set = (k, v) => el.style.setProperty(k, `${Math.round(v)}px`);
  // Safari can scroll the visual viewport to show the field: the top bar follows it, so Done stays in reach.
  set("--ph-seen-top", seen.top);
  if (!up) return set("--ph-kb-shift", (kb.shift = 0));
  const toolsY = seen.bottom - PHL.tools;
  const rowY = toolsY - PHL.row;
  set("--ph-kb-tools-y", toolsY);
  set("--ph-kb-row-y", rowY);
  phKbShift(rowY - PHL.gapRow);
}
/* The slide moves up just enough for the words to clear `floor`, and never further down than where it sits. */
function phKbShift(floor) {
  const kb = ph.kb, box = phTypedBox();
  if (!kb || !box || kb.composing) return;
  // Where the words sit with the slide back in its place: what it has moved so far is read off the slide itself,
  // which may be part way through moving.
  const hold = $(".piece-stage > .deck-hold", ph.el);
  const moved = -(parseFloat(String(getComputedStyle(hold).translate).split(" ")[1]) || 0);
  const r = box.getBoundingClientRect();
  const bottom = r.bottom + moved;
  // Never so far that the start of the words goes under the top bar: a box too tall for the room keeps its top
  // in view (where the typing starts) and runs under the keyboard's bar instead.
  const barBottom = $(".ph-top", ph.el)?.getBoundingClientRect().bottom ?? 0;
  const room = Math.max(0, r.top + moved - barBottom - PHL.gapTop);
  const shift = Math.min(room, Math.max(0, Math.ceil(bottom - floor)));
  if (Math.abs(shift - kb.shift) < 2) return;
  kb.shift = shift;
  ph.el.style.setProperty("--ph-kb-shift", `${shift}px`);
}

/* Holding the page at its scale, so focusing small words doesn't zoom it. */
const phViewport = () => document.querySelector('meta[name="viewport"]');
function phHoldScale(on) {
  const m = phViewport();
  if (!m) return;
  // For the whole time the editor is open: Safari decides on zoom as the field takes focus, too early to set it
  // then. Safari still lets a pinch zoom (it ignores maximum-scale for that); the editor's slide takes no pinch.
  if (on && ph.viewport == null) {
    if (/maximum-scale|user-scalable/.test(m.content)) return;
    ph.viewport = m.content;
    m.content = `${m.content}, maximum-scale=1`;
  } else if (!on && ph.viewport != null) {
    m.content = ph.viewport;
    ph.viewport = null;
  }
}

function phTypingListen(el) {
  // The words grow a line as they're typed: the slide follows, but never mid-composition.
  el.addEventListener("input", (e) => {
    if (!ph.kb || e.isComposing) return;
    requestAnimationFrame(() => el.classList.contains("ph-kb") && phKbShift(phSeen().bottom - PHL.tools - PHL.row - PHL.gapRow));
  });
  el.addEventListener("compositionstart", () => ph.kb && (ph.kb.composing = true));
  el.addEventListener("compositionend", () => {
    if (!ph.kb) return;
    ph.kb.composing = false;
    requestAnimationFrame(phKbLay);
  });
}
if (window.visualViewport) {
  for (const t of ["resize", "scroll"]) visualViewport.addEventListener(t, () => ph.kb && requestAnimationFrame(phKbLay));
}
