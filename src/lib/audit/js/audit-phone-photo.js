/* ---------- The photo on a phone (audit-phone.js) ----------
   A tap on the photo (with no words selected) selects it. Its tools are back, Replace and Crop: Replace opens the
   photos (the editor's own panel); with Crop the photo moves under a finger and zooms with a pinch (or Smaller and
   Larger in the row), snapping to centre within 6px and letting go of it past 10. Nothing is written while the
   finger moves: the photo's picture is moved on screen, and when the last finger lifts the move goes into the
   carousel as one step (the slide's photoTransform, which the editor and every render read) and the editor is
   mounted again on it, as Undo does. While the photo is selected a drag on it moves it instead of turning the
   slide; a tap on words, or anywhere off the slide, lets go of it. */
const PH_PHOTO_ICON = {
  replace: `<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M8 12h8M13 9l3 3-3 3"/>`,
  crop: `<path d="M7 3.5V17h13.5"/><path d="M3.5 7H17v13.5"/>`,
  reset: `<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.2h3.2"/>`,
};
Object.assign(PH_ICON, PH_PHOTO_ICON, { pback: PH_ICON.wback, psmaller: PH_ICON.smaller, plarger: PH_ICON.larger });
const PH_BASE_W = 360; // the editor's slide width, in the units photoTransform is kept in
const phPhotoChrome = () => `<nav class="ph-tools ph-ptools" aria-label="Photo">${phTool("pback", "Back")}${phTool("replace", "Replace")}${phTool("crop", "Crop").replace("<button ", '<button aria-pressed="true" ')}</nav>`;

const phPhotoSlide = () => cx.d?.slides?.[cx.d.selectedSlideIndex ?? 0];
const phPhotoT = () => ({ x: 0, y: 0, scale: 1, rotation: 0, ...(phPhotoSlide()?.photoTransform || {}) });

function phPhotoSelect(on) {
  if (!ph.el || !!ph.photo === on) return;
  ph.photo = on ? { t: phPhotoT() } : null;
  ph.el.classList.toggle("ph-photo", on);
  if (on) phPhotoRow();
  else phRowDraw(); // the row goes back to what it shows without the photo
}
function phPhotoRow() {
  const row = ph.el && $(".ph-row", ph.el);
  if (!row || !ph.photo) return;
  const key = (k, label) => `<button type="button" class="ph-key" data-ph="${k}" aria-label="${label}">${phSvg(k)}</button>`;
  row.innerHTML = row._html = `<span class="ph-group">${key("psmaller", "Zoom out")}${key("plarger", "Zoom in")}</span>
    <button type="button" class="ph-chip" data-ph="preset">Reset</button><span class="ph-hint">Drag to move, pinch to zoom</span>`;
}

/* The photo's picture(s) on the open slide, moved on screen to `t` (the editor's own formula). */
function phPhotoShow(t) {
  const slot = phSlot();
  if (!slot) return;
  const h = PH_BASE_W * (slot.clientHeight / slot.clientWidth);
  for (const img of $$(".face__photo", slot)) {
    img.style.transform = `translate(${(t.x / PH_BASE_W) * 100}%, ${(t.y / h) * 100}%) scale(${t.scale}) rotate(${t.rotation}deg)`;
  }
}
/* The photo keeps covering the slide: no further out than its own edges allow. */
function phPhotoClamp(t, slot) {
  const h = PH_BASE_W * (slot.clientHeight / slot.clientWidth);
  const scale = Math.max(1, Math.min(4, t.scale));
  const mx = ((scale - 1) * PH_BASE_W) / 2, my = ((scale - 1) * h) / 2;
  return { ...t, scale, x: Math.max(-mx, Math.min(mx, t.x)), y: Math.max(-my, Math.min(my, t.y)) };
}
/* Centre snaps at 6px and lets go past 10 (in screen pixels). */
function phPhotoSnap(t, k, px) {
  const s = (ph.photo.snap ||= { x: false, y: false });
  const d = Math.abs(t[k]) * px;
  if (s[k] ? d < 10 : d < 6) {
    s[k] = true;
    return 0;
  }
  s[k] = false;
  return t[k];
}

/* One step into the carousel, and the editor mounted again on it. */
function phPhotoCommit(t) {
  const i = cx.d.selectedSlideIndex ?? 0;
  const before = phPhotoT();
  if (["x", "y", "scale"].every((k) => Math.abs(before[k] - t[k]) < 0.01)) return phPhotoShow(before);
  const next = structuredClone(cx.d);
  const same = t.x === 0 && t.y === 0 && t.scale === 1 && !t.rotation;
  next.slides[i].photoTransform = same ? undefined : { x: t.x, y: t.y, scale: t.scale, rotation: t.rotation };
  phEditStep(next);
}
function phPhotoAct(a) {
  if (a === "pback") return phPhotoSelect(false);
  if (a === "replace") {
    phPhotoSelect(false);
    return phAct("photo");
  }
  if (a === "crop") return;
  const slot = phSlot();
  if (!slot) return;
  const t = phPhotoT();
  if (a === "preset") return phPhotoCommit({ ...t, x: 0, y: 0, scale: 1 });
  if (a === "psmaller" || a === "plarger") return phPhotoCommit(phPhotoClamp({ ...t, scale: t.scale * (a === "plarger" ? 1.15 : 1 / 1.15) }, slot));
}

/* ---------- The finger ---------- */
function phPhotoListen(el) {
  const fingers = new Map();
  let tap = null, gesture = null;
  /* On the open slide: its photo, or (only while the photo is selected, so a pinch can start over them) its words. */
  const onSlide = (e, words = false) => {
    const slot = phSlot();
    if (!slot) return null;
    if (!e.target.closest?.(".cz-hit")) return slot.contains(e.target) ? slot : null;
    if (!words) return null;
    const r = slot.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom ? slot : null;
  };
  let fromWords = null;
  el.addEventListener("pointerdown", (e) => {
    if (!ph.el || phTyping() || e.pointerType === "mouse" && e.button !== 0) return;
    const slot = onSlide(e);
    if (!ph.photo) {
      // A tap on the photo with nothing selected selects it (a drag stays the editor's swipe).
      tap = slot && !phWordsOn() && !phGrid() ? { x: e.clientX, y: e.clientY, at: performance.now() } : null;
      return;
    }
    const over = !slot && onSlide(e, true);
    if (!slot && !over) return e.target.closest(".ph-tools, .ph-row, .ph-top") ? undefined : phPhotoSelect(false);
    // Over words: still the photo's move or pinch, but a tap that doesn't move selects the words (on lift).
    if (!fingers.size) fromWords = over ? { x: e.clientX, y: e.clientY } : null;
    e.stopPropagation(); // the editor doesn't turn the slide under a photo being moved
    e.preventDefault();
    try { e.target.setPointerCapture(e.pointerId); } catch {}
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gesture = { start: new Map(fingers), t: fingers.size > 1 ? { ...ph.photo.t } : (ph.photo.t = phPhotoT()), w: (slot || over).clientWidth };
  }, true);
  el.addEventListener("pointermove", (e) => {
    if (!ph.photo || !fingers.has(e.pointerId)) return;
    e.stopPropagation();
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const slot = phSlot();
    if (!slot || !gesture) return;
    const px = gesture.w / PH_BASE_W; // screen pixels per unit
    const pts = [...fingers.keys()].filter((k) => gesture.start.has(k));
    const mid = (m, ks) => ks.reduce((a, k) => ({ x: a.x + m.get(k).x / ks.length, y: a.y + m.get(k).y / ks.length }), { x: 0, y: 0 });
    const dist = (m, ks) => (ks.length < 2 ? 1 : Math.hypot(m.get(ks[0]).x - m.get(ks[1]).x, m.get(ks[0]).y - m.get(ks[1]).y) || 1);
    const a = mid(gesture.start, pts), b = mid(fingers, pts);
    let t = { ...gesture.t, x: gesture.t.x + (b.x - a.x) / px, y: gesture.t.y + (b.y - a.y) / px, scale: gesture.t.scale * (dist(fingers, pts) / dist(gesture.start, pts)) };
    t = phPhotoClamp(t, slot);
    t.x = phPhotoSnap(t, "x", px);
    t.y = phPhotoSnap(t, "y", px);
    ph.photo.t = t;
    phPhotoShow(t);
  }, true);
  const lift = (e) => {
    if (tap && !ph.photo) {
      const still = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && performance.now() - tap.at < 500;
      tap = null;
      if (still && e.type === "pointerup") requestAnimationFrame(() => !phWordsOn() && phPhotoSelect(true));
      return;
    }
    if (!ph.photo || !fingers.has(e.pointerId)) return;
    e.stopPropagation();
    fingers.delete(e.pointerId);
    if (fingers.size) {
      // One finger of a pinch lifted: the other carries on from here.
      gesture = { start: new Map(fingers), t: { ...ph.photo.t }, w: gesture?.w || phSlot()?.clientWidth || 1 };
      return;
    }
    gesture = null;
    ph.photo.snap = null;
    const w = fromWords;
    fromWords = null;
    if (w && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 10) {
      phPhotoShow(phPhotoT());
      phPhotoSelect(false);
      return requestAnimationFrame(() => phPress(w.x, w.y));
    }
    phPhotoCommit(ph.photo.t);
  };
  el.addEventListener("pointerup", lift, true);
  el.addEventListener("pointercancel", lift, true);
  // The editor's click on the slide (it would let go of things) doesn't follow a move.
  el.addEventListener("click", (e) => { if (ph.photo && (onSlide(e) || onSlide(e, true))) e.stopPropagation(); }, true);
}
