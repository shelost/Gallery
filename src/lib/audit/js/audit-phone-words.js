/* ---------- Words on a phone (audit-phone.js) ----------
   One tap on words selects them; a second tap (or Edit) types. While words are selected the tool bar is theirs:
   back, Edit, Font, Color, Box and Delete, and the row under the slide holds the chosen tool's options: the
   fonts (the creator's own first) with Smaller, Larger and the alignment; the colours (the ones this carousel
   already uses first); the box on or off. Each option presses the editor's own control in its bar, which a phone
   keeps out of sight, so the editor does the work and keeps its history; alignment, which the bar doesn't
   offer, is set on the carousel and the editor mounted again on it (as Undo does). A delete says "Removed" with
   Undo for 6 seconds. */
const PH_WORDS_ICON = {
  wback: `<path d="m14.5 6-6 6 6 6"/>`,
  edit: `<path d="M4.5 19.5h4l10-10a2.83 2.83 0 0 0-4-4l-10 10z"/><path d="m13.5 7 3.5 3.5"/>`,
  font: `<path d="M3.5 18.5 8.5 5.5l5 13M5.4 14h6.2"/><path d="M20.5 18.5V14a2.75 2.75 0 0 0-5.5 0v.2M15 16.3c0 1.3 1 2.2 2.4 2.2 1.7 0 3.1-1.2 3.1-3"/>`,
  color: `<path d="M12 3.8s5.8 6 5.8 10.2a5.8 5.8 0 0 1-11.6 0C6.2 9.8 12 3.8 12 3.8z"/>`,
  box: `<rect x="3.5" y="6.5" width="17" height="11" rx="2.5"/><path d="M8 12h8"/>`,
  delete: `<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7"/>`,
  smaller: `<path d="M6 12h12"/>`,
  larger: `<path d="M6 12h12M12 6v12"/>`,
  left: `<path d="M4.5 6.5h15M4.5 10.5h9M4.5 14.5h15M4.5 18.5h9"/>`,
  center: `<path d="M4.5 6.5h15M7.5 10.5h9M4.5 14.5h15M7.5 18.5h9"/>`,
  right: `<path d="M4.5 6.5h15M10.5 10.5h9M4.5 14.5h15M10.5 18.5h9"/>`,
};
Object.assign(PH_ICON, PH_WORDS_ICON);
const PH_WORDS_TOOLS = [["wback", "Back"], ["ask", "Ask"], ["edit", "Edit"], ["font", "Font"], ["color", "Color"], ["box", "Box"], ["delete", "Delete"]];
const phWordsChrome = () => `<nav class="ph-tools ph-wtools cz-keep-focus" aria-label="Words">${PH_WORDS_TOOLS.map(([k, l]) => phTool(k, l)).join("")}</nav>
  <div class="ph-row cz-keep-focus" role="toolbar" aria-label="Options"></div>
  <div class="ph-toast" role="status" aria-live="polite"></div>`;

/* The editor's bar (hidden on a phone) and what it says about the words selected. */
const phRail = () => ph.el && $(".deck .rail", ph.el);
const phRailBtn = (sel) => phRail() && $(sel, phRail());
const phWordsOn = () => !!phRailBtn(".rl-font");

/* Words selected or not: the tool bar and the row follow. */
function phSelSync() {
  if (!ph.el) return;
  const on = phWordsOn() && !phGrid();
  if (on && ph.photo) phPhotoSelect(false); // words selected: the photo is let go
  if (!on && performance.now() - (ph.holdSel || 0) < 600) return; // the editor mounted again, the words about to be selected again
  if (on !== ph.el.classList.contains("ph-sel")) {
    ph.el.classList.toggle("ph-sel", on);
    ph.tool = on ? "font" : null;
    if (!on) ph.letGoAt = 0;
    phToolSync();
  } else if (on) phRowDraw();
}
function phToolSync() {
  for (const b of $$(".ph-wtools [data-ph]", ph.el)) {
    if (["font", "color", "box"].includes(b.dataset.ph)) b.setAttribute("aria-pressed", String(ph.tool === b.dataset.ph));
  }
  phRowDraw();
}

/* ---------- One tap selects, a second types ---------- */
/* A tap on words not yet selected: the editor starts typing at once, which on a phone puts the keyboard over half
   the slide. The keyboard is told not to come (inputmode none) and the typing ends straight away, leaving the
   words selected. A tap on words already selected types, as the editor does. */
function phWordsDown(e) {
  if (!ph.el) return;
  const hit = e.target.closest?.(".cz-hit.is-text");
  ph.tapSel = !!hit && !hit.classList.contains("is-selected") && !phTyping() ? performance.now() : 0;
}
function phWordsFocus() {
  if (!ph.tapSel || performance.now() - ph.tapSel > 900 || !phTyping()) {
    if (phTyping() && document.activeElement.inputMode === "none") document.activeElement.inputMode = ""; // typing for real: the keyboard comes
    return;
  }
  ph.tapSel = 0;
  ph.selOnly = true; // not typing: the keyboard layout stays put
  const f = document.activeElement;
  f.inputMode = "none";
  requestAnimationFrame(() => {
    ph.selOnly = false;
    if (document.activeElement === f) f.blur();
    requestAnimationFrame(phSelSync);
  });
}
/* A tap the editor reads as a finger's: down, up and click where it lands. */
function phPress(x, y) {
  const t = document.elementFromPoint(x, y);
  if (!t) return;
  const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 31, pointerType: "touch", isPrimary: true };
  // No finger is really down, so the editor can't capture this pointer: that is skipped, for this press only.
  const E = Element.prototype, set = E.setPointerCapture, rel = E.releasePointerCapture;
  E.setPointerCapture = function (id) { if (id !== 31) return set.call(this, id); };
  E.releasePointerCapture = function (id) { if (id !== 31) return rel.call(this, id); };
  try {
    t.dispatchEvent(new PointerEvent("pointerdown", o));
    t.dispatchEvent(new PointerEvent("pointerup", o));
    t.dispatchEvent(new MouseEvent("click", o));
  } finally {
    Object.assign(E, { setPointerCapture: set, releasePointerCapture: rel });
  }
}
function phEditWords() {
  const h = $(".cz-hit.is-text.is-selected", ph.el);
  if (!h) return;
  const r = h.getBoundingClientRect();
  phPress(r.left + r.width / 2, r.top + r.height / 2);
}
/* Back to nothing selected: a tap on the paper just under the slide, which is how the editor lets go. */
function phLetGo() {
  if (phTyping()) document.activeElement.blur();
  const s = phSlot()?.getBoundingClientRect();
  if (!s) return;
  requestAnimationFrame(() => {
    phPress(s.left + s.width / 2, s.bottom + 8);
    requestAnimationFrame(phSelSync);
  });
}

/* ---------- The tools ---------- */
function phWordsAct(a) {
  if (a === "wback") return phLetGo();
  if (a === "edit") return phEditWords();
  if (a === "font" || a === "color" || a === "box") {
    ph.tool = a;
    return phToolSync();
  }
  if (a === "delete") {
    const del = phRailBtn('[aria-label="Delete"]');
    if (!del) return;
    // Its own step (not part of any typing), so Undo brings back exactly these words.
    phJoin(false);
    ph.last = 0;
    del.click();
    requestAnimationFrame(phSelSync);
    return phToast("Removed");
  }
  if (a === "smaller") return phRailBtn('[aria-label="Smaller"]')?.click();
  if (a === "larger") return phRailBtn('[aria-label="Bigger"]')?.click();
  if (a === "boxon" || a === "boxoff") {
    const b = phRailBtn(".rl-box");
    if (b && b.getAttribute("aria-label") !== (a === "boxon" ? "Box: on" : "Box: off")) b.click();
    return requestAnimationFrame(phRowDraw);
  }
  if (a === "left" || a === "center" || a === "right") return phAlign(a);
}
/* An option in the row: a font or a colour, pressed in the editor's own menu. A tap in the row closes that menu
   (it's outside it), so it is opened again and, once the editor has drawn it, the same option pressed. */
async function phPick(kind, key) {
  for (let n = 0; n < 8; n++) {
    const o = phOptions(kind).find((x) => (x.label ?? x.color) === key);
    if (o?.ready) {
      o.press();
      break;
    }
    await phFrames();
  }
  requestAnimationFrame(() => requestAnimationFrame(phRowDraw));
}

/* The menus behind Font and Colour are opened in the hidden bar to read and press their options. */
function phMenu(kind) {
  const open = kind === "font" ? ".tb-menu .tb-font:not(.tb-match-go)" : ".tb-panel .tb-swatch";
  if (!phRailBtn(open)) phRailBtn(kind === "font" ? ".rl-font" : '[aria-label="Colour"]')?.click();
  return $$(open, phRail());
}
const phNorm = (s) => String(s || "").toLowerCase().replace(/bold|regular|medium|semibold|black|var\(--font-|[^a-z]/g, "");
/* The selected words, in the carousel. */
function phWords() {
  const s = cx.d?.slides?.[cx.d.selectedSlideIndex ?? 0];
  return s?.textItems?.find((t) => t.id === s.selectedTextItemId) || null;
}
function phOptions(kind) {
  const items = phMenu(kind);
  if (kind === "font") {
    // The creator's own fonts first (the ones the editor was given), then the ones this carousel uses, then the rest.
    const mine = (cx.opts?.fonts || []).map(phNorm).filter(Boolean);
    const used = (cx.d?.slides || []).flatMap((s) => s.textItems || []).map((t) => phNorm(t.textStyle?.fontFamily)).filter(Boolean);
    const rank = (b) => { const f = phNorm(b.style.fontFamily); return mine.some((m) => f.includes(m) || m.includes(f)) ? 0 : used.some((u) => f && (f.includes(u) || u.includes(f))) ? 1 : 2; };
    return items
      .map((b, i) => ({ b, i, r: rank(b) }))
      .sort((p, q) => p.r - q.r || p.i - q.i)
      .map(({ b }) => ({ ready: true, label: b.textContent.replace(/check$/, "").trim(), family: b.style.fontFamily, weight: b.style.fontWeight, on: b.classList.contains("is-on"), press: () => b.click() }));
  }
  // Colours: the ones this carousel's words already use first (the creator's), then the editor's swatches.
  const hex = (c) => String(c || "").trim().toUpperCase();
  // With a box on, the colour picked is the box's (the words take a colour that reads on it).
  const words = phWords(), now = hex(words?.textStyle?.backdropStyle === "rectangle" ? words.textStyle.outlineColor : words?.textStyle?.color);
  const used = [...new Set((cx.d?.slides || []).flatMap((s) => s.textItems || []).map((t) => hex(t.textStyle?.color)).filter((c) => /^#[0-9A-F]{6}$/.test(c)))];
  const sw = new Map(items.map((b) => [hex(b.getAttribute("aria-label")), b]));
  const all = [...used, ...[...sw.keys()].filter((c) => !used.includes(c) && /^#[0-9A-F]{6}$/.test(c))];
  // Until the editor has drawn its swatches there's nothing to press: a colour waits for them (phPick).
  return all.map((c) => ({ color: c, on: c === now, ready: sw.size > 0, press: () => (sw.get(c) ? sw.get(c).click() : phHexColor(c)) }));
}
/* A colour the swatches don't have goes in through the editor's hex field: typed into it, then applied the way the
   field applies a code when a press lands outside it. Never focused, so no keyboard comes up for it. */
async function phHexColor(c) {
  const input = $('input[aria-label="Text colour, hex code"]', phRail());
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, c.replace(/^#/, ""));
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await phFrames(2);
  ($(".ph-row", ph.el) || document.body).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 31 })); // the row keeps the words selected
}

/* The row: drawn again whenever the words or the tool change. */
function phRowDraw() {
  const row = ph.el && $(".ph-row", ph.el);
  if (!row) return;
  if (ph.photo) return; // the photo's row (audit-phone-photo.js)
  if (!ph.el.classList.contains("ph-sel")) return void (row.innerHTML = row._html = "");
  const key = (k, label, extra = "") => `<button type="button" class="ph-key" data-ph="${k}" aria-label="${label}" ${extra}>${phSvg(k)}</button>`;
  let html = "";
  if (ph.tool === "font") {
    const align = phWords()?.textStyle?.textAlign || "center";
    html = `<span class="ph-group">${key("smaller", "Smaller")}${key("larger", "Larger")}</span>
      <span class="ph-group">${["left", "center", "right"].map((a) => key(a, `Align ${a}`, `aria-pressed="${align === a}"`)).join("")}</span>
      ${phOptions("font").map((o) => `<button type="button" class="ph-chip" data-pick="font" data-key="${esc(o.label)}" aria-pressed="${o.on}" style="font-family:${esc(o.family)};font-weight:${esc(o.weight || 600)}">${esc(o.label)}</button>`).join("")}`;
  } else if (ph.tool === "color") {
    html = phOptions("color").map((o) => `<button type="button" class="ph-dot" data-pick="color" data-key="${esc(o.color)}" aria-label="${esc(o.color)}" aria-pressed="${o.on}"><span style="background:${esc(o.color)}"></span></button>`).join("");
  } else if (ph.tool === "box") {
    const on = phRailBtn(".rl-box")?.getAttribute("aria-label") === "Box: on";
    html = `<button type="button" class="ph-chip" data-ph="boxoff" aria-pressed="${!on}">No box</button><button type="button" class="ph-chip" data-ph="boxon" aria-pressed="${on}">Box</button>`;
  }
  if (html === row._html) return; // nothing new: leave it, so a finger mid-scroll isn't thrown
  if (row.dataset.tool !== ph.tool) row.scrollLeft = 0;
  row.dataset.tool = ph.tool || "";
  row.innerHTML = row._html = html;
}

/* ---------- Alignment: set on the carousel, the editor mounted again on it ---------- */
function phAlign(a) {
  const w = phWords();
  if (!w || (w.textStyle?.textAlign || "center") === a) return;
  const i = cx.d.selectedSlideIndex ?? 0;
  const next = structuredClone(cx.d);
  const t = next.slides[i].textItems.find((x) => x.id === w.id);
  t.textStyle = { ...t.textStyle, textAlign: a };
  const r = $(".cz-hit.is-text.is-selected", ph.el)?.getBoundingClientRect();
  ph.holdSel = performance.now();
  phEditStep(next);
  // The editor comes back with nothing selected: the same words are selected again, where they were.
  if (r) phReselect(r);
}
/* A point on the words box drawn where `r` was that a press would land on (another box may cover its middle). */
function phPointOn(r) {
  const same = (h) => { const q = h.getBoundingClientRect(); return Math.abs(q.left - r.left) < 2 && Math.abs(q.top - r.top) < 2 && Math.abs(q.width - r.width) < 2; };
  const h = $$(".cx-ed .cz-hit.is-text", ph.el).find(same);
  if (!h) return null;
  for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
    const x = r.left + r.width * fx, y = r.top + r.height * fy;
    if (document.elementFromPoint(x, y)?.closest(".cz-hit") === h) return [x, y];
  }
  return null;
}
async function phReselect(r) {
  // The new editor may take a moment to draw, or to take a press: keep trying for up to 1.5 seconds.
  const until = performance.now() + 1500;
  while (ph.el && !phWordsOn() && performance.now() < until) {
    ph.holdSel = performance.now();
    const at = phPointOn(r);
    if (at) phPress(...at);
    await phFrames(6);
  }
  ph.holdSel = 0;
  phSelSync();
}

/* ---------- "Removed", with Undo, for 6 seconds ---------- */
function phToast(what) {
  const t = $(".ph-toast", ph.el);
  if (!t) return;
  clearTimeout(ph.toastT);
  t.innerHTML = `<span>${esc(what)}</span><button type="button" data-ph="toastundo">Undo</button>`;
  t.classList.add("on");
  ph.toastT = setTimeout(phToastHide, 6000);
  // Its Undo is for this delete only: any other change after it (or Undo up top) takes the toast away.
  ph.toastLen = null;
  requestAnimationFrame(() => (ph.toastLen = ph.undo.length));
}
function phToastHide() {
  clearTimeout(ph.toastT);
  ph.toastLen = null;
  $(".ph-toast", ph.el)?.classList.remove("on");
}
/* Called whenever the history changes (phHist). */
function phToastCheck() {
  if (ph.toastLen != null && ph.undo.length !== ph.toastLen) phToastHide();
}
function phToastUndo() {
  const ok = ph.toastLen != null && ph.undo.length === ph.toastLen;
  phToastHide();
  if (ok) phStep(ph.undo, ph.redo);
}
