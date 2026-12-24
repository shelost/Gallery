/* ---------- The phone editor's frame, as numbers ----------
   Under 700px wide the carousel view (audit-viewer.js) is laid out for a phone (audit-phone.js): top to bottom,
   the top bar (52), a gap (12), the slide, a gap (20), the row that changes with what is selected (52), a gap (12),
   the tool bar (60), then the safe area. The slide is the largest that fits: 82% of the width, and never taller
   than the room those leave (the 208 below). Pure numbers, so tests/phone-layout.test.mjs checks them without a page. */
const PHONE_MAX = 699;
const PHL = { bar: 52, gapTop: 12, gapSlide: 20, row: 52, gapRow: 12, tools: 60 };
const PH_FIXED = PHL.bar + PHL.gapTop + PHL.gapSlide + PHL.row + PHL.gapRow + PHL.tools; // 208

/* "4:5" → 1.25 (height over width); anything unreadable is Instagram's 4:5. */
function phoneRatio(aspect) {
  const m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(aspect || "").trim());
  const r = m ? Number(m[2]) / Number(m[1]) : 1.25;
  return r > 0 && Number.isFinite(r) ? r : 1.25;
}

/**
 * Where everything goes. `vw`, `vh`: the view's size (100dvh, so the browser's own bars are already out of it);
 * `top`, `bottom`: the safe areas; `hr`: the slide's height over its width.
 * The slide's width is whole pixels (the editor sizes its slide by width), its height follows from it. Spare
 * height goes around the slide, so the row and the tools stay where a thumb is.
 */
function phoneLayout({ vw, vh, top = 0, bottom = 0, hr = 1.25 }) {
  const room = vh - PH_FIXED - top - bottom;
  const h0 = Math.max(120, Math.min(vw * 0.82 * hr, room));
  const w = Math.floor(h0 / hr);
  const h = w * hr;
  const tools = { y: vh - bottom - PHL.tools, h: PHL.tools };
  const row = { y: tools.y - PHL.gapRow - PHL.row, h: PHL.row };
  const bar = { y: top, h: PHL.bar };
  const above = bar.y + bar.h + PHL.gapTop, below = row.y - PHL.gapSlide;
  const slide = { x: Math.round((vw - w) / 2), y: Math.round(above + Math.max(0, (below - above - h) / 2)), w, h };
  return { bar, slide, row, tools };
}

/**
 * The editor's deck (sahasra ovid-engine CarouselDeck) sizes its own slide from the box it is given: 124px kept
 * above the slide, the filmstrip's band below (32 + 52 × ratio), and the slide 0.7 of the width less 8, times
 * 0.92 (RAIL_SCALE). This is the box that makes its slide exactly `w` wide, tall enough that the width decides,
 * and placed so the slide lands at (x, y). The page measures the real slide once it is drawn and nudges the box
 * by whatever is left (audit-phone.js), so a change in the editor's numbers costs a nudge, not a wrong layout.
 */
function phoneDeck(slide, hr) {
  const below = 32 + Math.ceil(52 * hr), K = 0.7 * 0.92, w = slide.w;
  let width, height;
  if (w >= Math.round(280 * K) + 1) {
    // Width decides: the whole width (less 8) whose 0.644 rounds to w, and height to spare.
    width = Math.round(w / K + 8);
    for (const d of [0, -1, 1]) if (Math.round((width + d - 8) * K) === w) { width += d; break; }
    height = Math.ceil(124 + below + hr * (width - 8) * 0.7 + 4);
  } else {
    // Too small for the width to decide (the editor never takes less than 280 of it): the height does.
    width = Math.ceil(w / K + 8);
    height = 124 + below + (hr * w) / 0.92;
  }
  return { x: Math.round(slide.x + w / 2 - width / 2), y: slide.y - 124, width, height };
}

/**
 * How much of the view the software keyboard covers, from the visual viewport. iPhone Safari has no
 * VirtualKeyboard API and leaves the layout alone, shrinking only the visual viewport; Android
 * (interactive-widget=resizes-content) shrinks the layout itself, so this is 0 there.
 */
function phoneKeyboard({ vh, vvTop = 0, vvHeight }) {
  if (!(vvHeight > 0)) return 0;
  return Math.max(0, Math.round(vh - vvTop - vvHeight));
}

/**
 * With the keyboard up, the row sits right on top of it (in the view's coordinates), and the slide shrinks,
 * whole, into what is left between the top bar and the row: nothing zooms, nothing is cut off.
 */
function phoneLayoutKeyboard({ vw, vh, top = 0, hr = 1.25, kb }) {
  const rowY = vh - kb - PHL.row;
  const above = top + PHL.bar + PHL.gapTop, below = rowY - PHL.gapRow;
  const h0 = Math.max(24, Math.min(vw * 0.82 * hr, below - above));
  const w = Math.floor(h0 / hr);
  const h = w * hr;
  return { bar: { y: top, h: PHL.bar }, slide: { x: Math.round((vw - w) / 2), y: Math.round(above + Math.max(0, (below - above - h) / 2)), w, h }, row: { y: rowY, h: PHL.row } };
}
