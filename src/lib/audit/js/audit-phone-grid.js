/* ---------- The grid on a phone (audit-phone.js) ----------
   Three columns. A tap opens a slide (the editor's own). Held for 250ms a slide lifts: dragged, the others make
   room and letting go drops it there; let go where it was without moving, it opens a menu to move it earlier or
   later, duplicate it, or delete it. Each is one step (Undo puts it back); a delete says so for 6 seconds with
   its own Undo. A drag that starts before the hold is the grid's scroll. */
const PH_HOLD_MS = 250;
const PH_GRID_ICON = {
  gprev: `<path d="M14.5 6.5 9 12l5.5 5.5"/>`,
  gnext: `<path d="M9.5 6.5 15 12l-5.5 5.5"/>`,
  gdup: `<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>`,
  gdel: `<path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7"/>`,
};
Object.assign(PH_ICON, PH_GRID_ICON);
const phGridChrome = () => `<div class="ph-sheet cz-keep-focus" role="dialog" aria-modal="true" aria-label="Slide" hidden>
    <button type="button" class="ph-scrim" data-ph="gclose" aria-label="Close" tabindex="-1"></button>
    <div class="ph-sheet-card" role="menu">
      <p class="ph-sheet-title"></p>
      ${[["gprev", "Move earlier"], ["gnext", "Move later"], ["gdup", "Duplicate"], ["gdel", "Delete"]].map(([k, l]) => `<button type="button" class="ph-item" role="menuitem" data-ph="${k}">${phSvg(k)}<span>${l}</span></button>`).join("")}
      <button type="button" class="ph-item ph-item--cancel" data-ph="gclose"><span>Cancel</span></button>
    </div>
  </div>`;

/* ---------- The edits: one step each, the moved or new slide the open one (as the editor's own moves do) ---------- */
function phSlidesEdit(fn) {
  if (!cx.ed || !cx.box || !cx.opts) return false; // no editor to put it in
  const next = structuredClone(cx.d);
  const open = fn(next.slides);
  if (open == null) return false;
  next.slides.forEach((s, i) => (s.slideIndex = i));
  next.selectedSlideIndex = Math.max(0, Math.min(open, next.slides.length - 1));
  next.updatedAt = Date.now();
  phEditStep(next);
  return true;
}
const phSlidesMove = (from, to) =>
  phSlidesEdit((slides) => {
    to = Math.max(0, Math.min(to, slides.length - 1));
    if (from === to || !slides[from]) return null;
    slides.splice(to, 0, ...slides.splice(from, 1));
    return to;
  });
function phSlidesDup(i) {
  return phSlidesEdit((slides) => {
    if (!slides[i]) return null;
    // Word ids only need to differ within a slide (the renderer lays some out by them), so the copy keeps them.
    slides.splice(i + 1, 0, structuredClone(slides[i]));
    return i + 1;
  });
}
function phSlidesDel(i) {
  const open = cx.d.selectedSlideIndex ?? 0;
  const done = phSlidesEdit((slides) => {
    if (slides.length <= 1 || !slides[i]) return null;
    slides.splice(i, 1);
    return open > i ? open - 1 : open;
  });
  if (done) phToast("Removed");
}

/* ---------- The menu ---------- */
function phSheet(i) {
  const sheet = $(".ph-sheet", ph.el);
  if (!sheet) return;
  const n = cx.d.slides.length;
  ph.sheet = { i };
  $(".ph-sheet-title", sheet).textContent = `Slide ${i + 1}`;
  $('[data-ph="gprev"]', sheet).disabled = i === 0;
  $('[data-ph="gnext"]', sheet).disabled = i >= n - 1;
  $('[data-ph="gdel"]', sheet).disabled = n <= 1;
  sheet.hidden = false;
  requestAnimationFrame(() => sheet.classList.add("on"));
  $(".ph-item:not(:disabled)", sheet)?.focus({ preventScroll: true });
}
function phSheetClose() {
  if (!ph.sheet) return false;
  const i = ph.sheet.i;
  ph.sheet = null;
  const sheet = $("#cx .ph-sheet");
  if (!sheet) return true;
  sheet.classList.remove("on");
  setTimeout(() => !ph.sheet && (sheet.hidden = true), RM ? 0 : 200);
  if (ph.el) $(`#cx .sg-tile[data-index="${i}"]`)?.focus({ preventScroll: true });
  return true;
}
function phGridAct(a) {
  const i = ph.sheet?.i;
  phSheetClose();
  if (a === "gclose" || i == null) return;
  if (a === "gprev") phSlidesMove(i, i - 1);
  else if (a === "gnext") phSlidesMove(i, i + 1);
  else if (a === "gdup") phSlidesDup(i);
  else if (a === "gdel") phSlidesDel(i);
}

/* ---------- Hold and drag ---------- */
const phGridG = { hold: null, drag: null, swallow: false, menu: null, menuT: 0 };
/* The menu opens with the tap's click (which the phone aims at whatever is under the finger then, so the menu
   can't be there yet), or a moment later if no click comes. */
function phGridMenuSoon(i) {
  const G = phGridG;
  G.menu = i;
  clearTimeout(G.menuT);
  G.menuT = setTimeout(phGridMenuNow, 350);
}
function phGridMenuNow() {
  const G = phGridG;
  clearTimeout(G.menuT);
  if (G.menu == null) return;
  const i = G.menu;
  G.menu = null;
  if (ph.el && phGrid()) phSheet(i);
}
function phGridDrop(animate) {
  const d = phGridG.drag;
  phGridG.drag = null;
  cancelAnimationFrame(d?.raf);
  if (!d) return;
  for (const c of d.cells) {
    c.style.transition = animate && !RM ? "" : "none";
    c.style.translate = "";
    c.classList.remove("ph-lifted");
  }
  d.grid.classList.remove("ph-dragging");
}
function phGridLift() {
  const h = phGridG.hold;
  phGridG.hold = null;
  const grid = $("#cx .slide-grid:not(.ph-still)");
  if (!h || !grid || !phGrid() || ph.sheet) return;
  const cells = $$(".sg-cell", grid);
  const cell = h.tile.closest(".sg-cell");
  const from = cells.indexOf(cell);
  if (from < 0) return;
  const top = grid.scrollTop;
  // Each cell's centre in the grid's own coordinates, so a scroll mid-drag doesn't move the targets.
  const at = cells.map((c) => {
    const r = c.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + top + r.height / 2, left: r.left, top: r.top + top };
  });
  phGridG.drag = { id: h.id, draft: cx.d, grid, cells, cell, from, to: from, at, x: h.x, y: h.y, px: h.x, py: h.y, top, moved: false, raf: 0 };
  phGridG.swallow = true;
  cell.classList.add("ph-lifted");
  grid.classList.add("ph-dragging");
  navigator.vibrate?.(8);
}
function phGridMove(x, y) {
  const d = phGridG.drag;
  if (!d) return;
  d.px = x;
  d.py = y;
  if (Math.hypot(x - d.x, y - d.y) > 10) d.moved = true;
  const scroll = d.grid.scrollTop - d.top;
  d.cell.style.transition = "none";
  d.cell.style.translate = `${x - d.x}px ${y - d.y + scroll}px`;
  // The cell nearest the finger is where it goes; the others step aside.
  const gy = y + d.grid.scrollTop;
  let to = d.from, best = Infinity;
  d.at.forEach((c, k) => {
    const dist = Math.hypot(c.x - x, c.y - gy);
    if (dist < best) (best = dist), (to = k);
  });
  if (to !== d.to) {
    d.to = to;
    d.cells.forEach((c, k) => {
      if (c === d.cell) return;
      const j = d.from < to && k > d.from && k <= to ? k - 1 : d.from > to && k >= to && k < d.from ? k + 1 : k;
      c.style.transition = RM ? "none" : "";
      c.style.translate = j === k ? "" : `${d.at[j].left - d.at[k].left}px ${d.at[j].top - d.at[k].top}px`;
    });
  }
  // Near the top or bottom edge the grid scrolls under the finger.
  const r = d.grid.getBoundingClientRect();
  const edge = y < r.top + 56 ? -1 : y > r.bottom - 56 ? 1 : 0;
  cancelAnimationFrame(d.raf);
  if (edge) {
    d.raf = requestAnimationFrame(() => {
      const before = d.grid.scrollTop;
      d.grid.scrollTop += edge * 8;
      if (d.grid.scrollTop !== before) phGridMove(d.px, d.py);
    });
  }
}
function phGridLetGo() {
  const d = phGridG.drag;
  if (!d) return;
  const { from, to, moved } = d;
  if (to !== from) {
    // It settles into its new place, then the change is made (with the copy showing it there).
    phGridG.drag = null;
    phGridG.busy = true;
    cancelAnimationFrame(d.raf);
    d.cell.style.transition = RM ? "none" : "translate var(--dur-2) var(--ease-out)";
    d.cell.style.translate = `${d.at[to].left - d.at[from].left}px ${d.at[to].top - d.at[from].top}px`;
    d.cell.classList.remove("ph-lifted");
    d.grid.classList.remove("ph-dragging");
    setTimeout(() => {
      phGridG.busy = false;
      // Undone or changed meanwhile (or no editor to change): the drop is dropped, and the slides go back.
      const ok = ph.el && phGrid() && cx.d === d.draft && phSlidesMove(from, to);
      if (!ok) for (const c of d.cells) (c.style.transition = "none"), (c.style.translate = "");
    }, RM ? 0 : 180);
  } else {
    phGridDrop(true);
    if (!moved) phGridMenuSoon(Number($(".sg-tile", d.cell)?.dataset.index ?? from));
  }
}
function phGridListen(el) {
  const G = phGridG;
  el.addEventListener("pointerdown", (e) => {
    if (G.drag && !G.drag.cell.isConnected) phGridDrop(false); // the grid was drawn again under a held slide
    if (!ph.el || !phGrid() || ph.sheet || G.drag || G.busy || !e.isPrimary) return;
    const tile = e.target.closest?.(".sg-tile");
    if (!tile) return;
    clearTimeout(G.hold?.timer);
    G.swallow = false;
    G.hold = { tile, id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(phGridLift, PH_HOLD_MS) };
  }, true);
  el.addEventListener("pointermove", (e) => {
    if (G.hold && e.pointerId === G.hold.id && Math.hypot(e.clientX - G.hold.x, e.clientY - G.hold.y) > 10) {
      clearTimeout(G.hold.timer); // moved before the hold: the grid's scroll
      G.hold = null;
    }
    if (G.drag && e.pointerId === G.drag.id) {
      e.stopPropagation();
      phGridMove(e.clientX, e.clientY);
    }
  }, true);
  const up = (e) => {
    if (G.hold && e.pointerId === G.hold.id) {
      clearTimeout(G.hold.timer);
      G.hold = null;
    }
    if (!G.drag || e.pointerId !== G.drag.id) return; // a second finger doesn't drop it
    e.stopPropagation();
    if (e.type === "pointercancel") phGridDrop(true);
    else phGridLetGo();
  };
  el.addEventListener("pointerup", up, true);
  el.addEventListener("pointercancel", up, true);
  // A held slide neither opens (the click that follows) nor scrolls the grid, nor brings up the phone's own menu.
  el.addEventListener("click", (e) => {
    if (!G.swallow) return;
    G.swallow = false;
    if (e.target.closest?.(".sg-tile")) {
      e.stopPropagation();
      e.preventDefault();
    }
    phGridMenuNow();
  }, true);
  el.addEventListener("touchmove", (e) => G.drag && e.preventDefault(), { capture: true, passive: false });
  el.addEventListener("contextmenu", (e) => (G.hold || G.drag || e.target.closest?.("#cx.ph .sg-tile")) && e.preventDefault(), true);
}
/* ---------- A change in the grid ----------
   The editor is mounted again on every change, grid and all. A copy of the grid as it stands (the dropped slide
   in its new place) covers the new one until its pictures are in, then fades; the new one opens at the same
   scroll, without its opening flight. */
function phGridStill() {
  const grid = $("#cx .slide-grid:not(.ph-still)");
  if (!grid) return null;
  const r = grid.getBoundingClientRect(), copy = grid.cloneNode(true);
  copy.classList.add("ph-still");
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  Object.assign(copy.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  copy.dataset.top = String(grid.scrollTop);
  ph.el.append(copy);
  copy.scrollTop = grid.scrollTop;
  return copy;
}
function phGridDrawn(still) {
  const grid = $("#cx .slide-grid:not(.ph-still)");
  const tiles = grid ? $$(".sg-tile", grid) : [];
  if (!grid || tiles.length !== (cx.d?.slides?.length ?? -1)) return false;
  for (const a of grid.getAnimations({ subtree: true })) a.finish(); // no flight in: it is already here
  if (still && grid.dataset.phTop !== still.dataset.top) {
    grid.scrollTop = Number(still.dataset.top) || 0;
    grid.dataset.phTop = still.dataset.top;
  }
  return tiles.every((t) => {
    const pics = $$("img", t);
    return pics.length > 0 && pics.every((i) => i.complete && i.naturalWidth); // a tile still drawing has none yet
  });
}

/* Out of the grid (or the editor closing): nothing stays lifted, and the menu goes. */
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ph.sheet) {
    e.preventDefault();
    phSheetClose();
  }
});
function phGridReset() {
  clearTimeout(phGridG.hold?.timer);
  clearTimeout(phGridG.menuT);
  phGridG.hold = phGridG.menu = null;
  phGridDrop(false);
  phSheetClose();
}
