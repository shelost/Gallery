/* ---------- The carousel editor on a phone (under 700px wide) ----------
   The same editor (the ovid engine's action box, mounted by audit-viewer.js) and the same slide data, laid out
   for a phone: the slide stays whole and in view, with one row under it (the slides, as thumbnails, with + at
   the end) above one tool bar, and a top bar with Close, Undo, Redo and Download. The neighbouring slides peek
   in at the sides; a swipe on the slide turns it (the editor's own swipe). The numbers are audit-phone-layout.js;
   audit-phone.css draws it. A computer's view is untouched: everything here waits for #cx to be open on a phone.
   Back (the phone's, or a back swipe) steps out one layer at a time: the photos, then the grid, then the editor.
   Undo and Redo are kept here, from every change the editor reports (audit-viewer.js cxEdit): the editor keeps
   its own history but doesn't expose it, so a step back remounts it on the earlier carousel, under a still copy
   of the slide so nothing blinks. */
const PH_Q = matchMedia(`(max-width: ${PHONE_MAX}px)`);
const ph = { el: null, undo: [], redo: [], last: 0, restoring: false, pushed: false, nudge: { x: 0, y: 0 }, laid: "" };

const PH_ICON = {
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  undo: `<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
  redo: `<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>`,
  text: `<path d="M5 7V5h14v2M12 5v14M9 19h6"/>`,
  photo: `<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17.5 5-5 4 4 2.5-2.5 4.5 4.5"/>`,
  grid: `<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>`,
};
const phSvg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PH_ICON[k]}</svg>`;
const phFrames = (n = 1) => new Promise((ok) => { const f = () => (--n > 0 ? requestAnimationFrame(f) : ok()); requestAnimationFrame(f); });
/* The editor's open slide (not the still copy Undo lays over it, which sits outside the editor). */
const phSlot = () => ph.el && $(".cx-ed .cz-track__slot.is-active", ph.el);
const phTool = (k, label) => `<button type="button" class="ph-tool" data-ph="${k}" aria-label="${label}">${phSvg(k)}<span>${label}</span></button>`;

/* The phone's own chrome, put into #cx each time it opens (audit-viewer.js redraws #cx for every carousel). */
function phChrome(el) {
  if ($(".ph-top", el)) return;
  el.insertAdjacentHTML("beforeend", `<div class="ph-safe" aria-hidden="true"></div>
    <header class="ph-top">
      <button type="button" class="ph-btn" data-ph="close" aria-label="Close">${phSvg("close")}</button>
      <span class="ph-hist"><button type="button" class="ph-btn" data-ph="undo" aria-label="Undo" disabled>${phSvg("undo")}</button><button type="button" class="ph-btn" data-ph="redo" aria-label="Redo" disabled>${phSvg("redo")}</button></span>
      <button type="button" class="ph-main cz-keep-focus" data-ph="download"><span>Download</span></button>
    </header>
    <nav class="ph-tools ph-ntools" aria-label="Tools">${phTool("ask", "Ask")}${phTool("text", "Text")}${phTool("photo", "Photo")}${phTool("grid", "Grid")}</nav>
    ${phWordsChrome()}${phPhotoChrome()}${phGridChrome()}${phAskChrome()}`);
}

/* ---------- Layout ---------- */
function phSafe(el) {
  const s = getComputedStyle($(".ph-safe", el));
  return { top: parseFloat(s.paddingTop) || 0, bottom: parseFloat(s.paddingBottom) || 0 };
}
/* Where the slide goes, for the opening flight (audit-viewer.js slideWillBe asks before the editor exists). */
function phoneSlideWillBe(el, ratio) {
  if (!PH_Q.matches) return null;
  phWatch(); // the view has just opened: be a phone view now, so the safe areas are read with its rules on
  if (ph.el !== el) return null;
  const s = phoneLayout({ vw: el.clientWidth || innerWidth, vh: el.clientHeight || innerHeight, ...phSafe(el), hr: 1 / ratio }).slide;
  return { left: s.x, top: s.y, width: s.w, height: s.h };
}
function phLay() {
  const el = ph.el;
  if (!el) return;
  const hr = phoneRatio(cx.d?.aspectRatio);
  const vw = el.clientWidth, vh = el.clientHeight, safe = phSafe(el);
  const key = [vw, vh, safe.top, safe.bottom, hr].join();
  if (key !== ph.laid) ph.nudge = { x: 0, y: 0 }; // a new size: measure the editor's slide again
  ph.laid = key;
  const l = phoneLayout({ vw, vh, ...safe, hr });
  const d = phoneDeck(l.slide, hr);
  const set = (k, v) => el.style.setProperty(k, `${v}px`);
  set("--ph-bar-y", l.bar.y);
  set("--ph-row-y", l.row.y);
  set("--ph-tools-y", l.tools.y);
  set("--ph-th-w", Math.round((46 / hr) * 10) / 10);
  set("--ph-deck-x", d.x + ph.nudge.x);
  set("--ph-deck-y", d.y + ph.nudge.y);
  set("--ph-deck-w", d.width);
  set("--ph-deck-h", d.height);
  ph.target = l.slide;
}
/* Once the editor has drawn its slide (it mounts after the draft loads, up to a few seconds after the view
   opens): laid out for the carousel's own format, then, if the slide isn't exactly where the layout put it, the
   deck moves by the difference. */
async function phSettle(wait = 1000) {
  const el = ph.el, t0 = performance.now(), gen = (ph.gen = (ph.gen || 0) + 1); // only the latest look acts
  const live = () => ph.el === el && ph.gen === gen;
  while (live() && performance.now() - t0 < wait) {
    const slot = cx.ed && phSlot();
    if (ph.el?.classList.contains("ph-ask-kb")) return phAskLay(); // the slide is shrunk for Ask: measured once it's back
    if (slot?.getBoundingClientRect().width > 40) {
      phLay();
      // The deck answers a new size a frame or two later (it measures itself): look again until it holds still.
      for (let k = 0; k < 4 && live(); k++) {
        await phFrames(2);
        if (!live()) return;
        const r = phSlot()?.getBoundingClientRect();
        if (!r) return;
        const dx = Math.round(ph.target.x - r.left), dy = Math.round(ph.target.y - r.top);
        if (!dx && !dy) return;
        ph.nudge = { x: ph.nudge.x + dx, y: ph.nudge.y + dy };
        phLay();
      }
      return;
    }
    await new Promise((ok) => requestAnimationFrame(ok));
  }
}

/* ---------- On and off ---------- */
function phEnter(el) {
  if (ph.el === el) return;
  ph.el = el;
  el.classList.add("ph");
  phHoldScale(true);
  phChrome(el);
  Object.assign(ph, { undo: [], redo: [], last: 0, laid: "", join: false, joined: false, tool: null, tapSel: 0, toastLen: null, letGoAt: 0, sheet: null, ask: null });
  phFilesReset();
  phHist();
  phLay();
  phGridSync();
  phTypingSync(); // back to a phone's width with words still being typed
  phSettle(12000);
  if (!ph.pushed) {
    phPush();
  }
  if (!RM) gsap.fromTo($$(".ph-top, .ph-tools", el), { opacity: 0 }, { opacity: 1, duration: MOTION.base, ease: MOTION.ease, delay: 0.08, clearProps: "opacity" });
}
function phExit() {
  const el = ph.el;
  if (!el) return;
  ph.el = null;
  el.classList.remove("ph", "ph-grid", "ph-sel", "ph-photo", "ph-ask", "ph-ask-kb", "ph-can-ask");
  for (const k of ["--ph-ask-grow", "--ph-ask-s", "--ph-ask-y"]) el.style.setProperty(k, "");
  ph.ask = null;
  ph.photo = null;
  phPhotoDrop();
  phGridReset();
  phFilesReset();
  phKbReset(el);
  phHoldScale(false);
  clearTimeout(ph.toastT);
  // Wider than a phone now (a phone turned on its side): its controls go, the editor's own come back.
  for (const e of $$(".ph-safe, .ph-top, .ph-tools, .ph-row, .ph-toast, .ph-sheet, .ph-still, .ph-asked, .ph-askbar", el)) e.remove();
  // Closed with the X or a pull, not with Back: the entry Back would have used goes too.
  if (ph.pushed) {
    ph.pushed = false;
    if (history.state?.cxPhone === ph.token) history.back();
  }
}
/* #cx is drawn anew for each carousel; it is a phone view while it is open, as the editor, under 700px. */
function phWatch() {
  const el = $("#cx");
  const want = el?.classList.contains("ed") && el.classList.contains("on") && !el.classList.contains("closing") && PH_Q.matches;
  if (want) phEnter(el);
  else if (ph.el && (!el?.classList.contains("on") || !el.classList.contains("ed") || !PH_Q.matches)) phExit();
}
const phClassWatch = new MutationObserver(phWatch);
new MutationObserver(() => {
  const el = $("#cx");
  if (el && !el.dataset.phWatched) {
    el.dataset.phWatched = "1";
    phClassWatch.observe(el, { attributes: true, attributeFilter: ["class"] });
    phListen(el);
    phWatch();
  }
}).observe(document.body, { childList: true });
PH_Q.addEventListener("change", phWatch);
addEventListener("resize", () => {
  if (!ph.el) return;
  // Typing: the slide keeps its size and only the keyboard moved, unless the phone turned (a new width), which
  // ends the typing and lays it all out again.
  if (ph.kb && ph.el.clientWidth === ph.kb.w) return phKbLay();
  if (ph.kb) {
    if (phTyping()) document.activeElement.blur();
    phKbReset(ph.el);
  }
  phLay();
  phSettle();
});

/* ---------- The tools ---------- */
const railBtn = (label) => $(`#cx .rail .rl-btn[aria-label="${label}"]`);
function phAct(a, b) {
  if (a === "close") return closeCx();
  if (a === "download") {
    const done = phTyping() || performance.now() - (ph.doneAt || 0) < 1500;
    ph.doneAt = 0;
    return done ? document.activeElement?.blur?.() : phDownload();
  }
  if (a === "undo") return phStep(ph.undo, ph.redo);
  if (a === "redo") return phStep(ph.redo, ph.undo);
  if (a === "text") {
    phJoin(true);
    return railBtn("Add text")?.click();
  }
  if (a === "photo") return railBtn("Change photo")?.click();
  if (a === "grid") return cxSetView(phGrid() ? "edit" : "grid");
  if (a === "toastundo") return phToastUndo();
  if (["ask", "aback", "atip", "aundo", "aretry"].includes(a)) return phAskAct(a, b);
  if (["gprev", "gnext", "gdup", "gdel", "gclose"].includes(a)) return phGridAct(a);
  if (["pback", "replace", "crop", "preset", "psmaller", "plarger"].includes(a)) return phPhotoAct(a);
  return phWordsAct(a);
}
/* The slides are drawn and zipped (audit-viewer.js cxDownload); the button breathes until they are. */
/* Typing in a text box: the top bar's button is Done (it ends the typing, the editor keeps the words), not Download. */
const phTyping = () => !!ph.el && ph.el.contains(document.activeElement) && document.activeElement.isContentEditable;
function phTypingSync() {
  const b = ph.el && $('[data-ph="download"]', ph.el);
  if (!b) return;
  const typing = phTyping();
  $("span", b).textContent = typing ? "Done" : phMainIdle();
  b.classList.toggle("busy", !typing && !!ph.making);
  if (typing && !ph.selOnly) phKbStart();
  else if (!typing) phKbEnd();
}
const phGrid = () => !!$('#cx .cx-views [data-cxa="grid"].on');
/* Grid is lit while the grid is up; the editor leaves it by itself when a slide is picked there. */
function phGridSync() {
  const b = ph.el && $('[data-ph="grid"]', ph.el);
  if (!b) return;
  b.setAttribute("aria-pressed", String(phGrid()));
  ph.el.classList.toggle("ph-grid", phGrid());
  if (!phGrid()) phGridReset();
  phSelSync();
  phAskSync();
}
function phListen(el) {
  el.addEventListener("click", (e) => {
    if (!ph.el) return;
    const b = e.target.closest("[data-ph]");
    if (b) {
      e.stopPropagation();
      phAct(b.dataset.ph, b);
      requestAnimationFrame(phGridSync);
      return;
    }
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      e.stopPropagation();
      return phPick(pick.dataset.pick, pick.dataset.key);
    }
    // A thumbnail's few pixels of breathing room are part of it (a finger needs 44).
    const item = e.target.closest(".strip__item");
    if (item && e.target === item) return $(".strip__thumb", item)?.click();
    // On a phone the dark around the slide isn't a way out (Close and Back are): a stray tap there keeps the edit open.
    const t = e.target;
    if (t.id === "cx" || ["deck-stage", "cx-bg", "cx-ed", "deck", "deck-hold", "piece-stage", "sheet", "canvas"].some((c) => t.classList.contains(c))) e.stopPropagation();
  });
  // Done mustn't take the focus from the words before it is pressed: the press is what ends the typing (and the
  // editor leaves the typing alone for a press on .cz-keep-focus). Should the typing end first anyway, the press
  // still only says Done, never Download.
  el.addEventListener("pointerdown", (e) => {
    if (!e.target.closest('[data-ph="download"]')) return;
    ph.doneAt = phTyping() ? performance.now() : 0;
    if (ph.doneAt) e.preventDefault();
  });
  // The row's options and the words' tools never take the focus from the words being typed.
  el.addEventListener("pointerdown", (e) => { if (e.target.closest(".ph-row, .ph-wtools") && phTyping()) e.preventDefault(); });
  el.addEventListener("pointerdown", phWordsDown, true);
  phTypingListen(el);
  phPhotoListen(el);
  phGridListen(el);
  phAskListen(el);
  el.addEventListener("focusin", () => {
    if (ph.ask && phTyping()) phAskOpen(false); // typing on the slide: Ask makes way
    phWordsFocus();
    if (phTyping() && !ph.join) phJoin(true);
    phTypingSync();
  });
  el.addEventListener("focusout", () => requestAnimationFrame(() => {
    if (!phTyping()) phJoin(false);
    phTypingSync();
  }));
  /* A drag that starts at the very left edge is the phone's back swipe, not the editor's. */
  el.addEventListener("pointerdown", (e) => {
    if (ph.el && e.pointerType !== "mouse" && e.clientX < 24 && !e.target.closest(".ph-top, .ph-tools, .strip")) e.stopPropagation();
  }, true);
  new MutationObserver(() => requestAnimationFrame(phGridSync)).observe(el, { attributes: true, subtree: true, attributeFilter: ["aria-pressed"] });
  // The editor's bar changes with what is selected (and with each font, colour or box chosen): the phone's follows.
  let queued = false;
  new MutationObserver((list) => {
    if (!ph.el || queued || list.every((m) => m.target.closest?.(".ph-row, .ph-toast, .ph-top, .ph-tools, .ph-asked, .ph-askbar"))) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; phSelSync(); phAskSync(); });
  }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label", "class"] });
}

/* ---------- Back steps out one layer at a time, and never loses an edit ----------
   Opening pushes one history entry, marked with this open's own token: a mark left from before a reload (Safari
   reloads tabs it set aside) is someone else's, and is cleared as the page loads. */
function phPush() {
  ph.token = `${Date.now()}-${Math.random()}`;
  const { cxPhone, ...rest } = history.state || {};
  history.pushState({ ...rest, cxPhone: ph.token }, "");
  ph.pushed = true;
}
if (history.state?.cxPhone) {
  const { cxPhone, ...rest } = history.state;
  history.replaceState(rest, "");
}
addEventListener("popstate", () => {
  if (!ph.el || !ph.pushed || history.state?.cxPhone === ph.token) return;
  ph.pushed = false;
  const again = phPush;
  if (phSheetClose()) return again(); // a sheet first
  if (ph.ask) {
    phAskOpen(false);
    return again();
  }
  if ($(".library-open", ph.el)) {
    $('.photo-dock button[aria-label="Close photos"]', ph.el)?.click();
    return again();
  }
  if (phTyping()) {
    document.activeElement.blur();
    return again();
  }
  if (ph.photo) {
    phPhotoSelect(false);
    return again();
  }
  // Back lets go of the words, unless it just tried and they stayed selected: then it goes on to the next layer.
  if (phWordsOn() && !phGrid() && performance.now() - (ph.letGoAt || 0) > 1500) {
    ph.letGoAt = performance.now();
    phLetGo();
    return again();
  }
  if (phGrid()) {
    cxSetView("edit");
    phGridSync();
    return again();
  }
  closeCx(); // every change is already kept; closing saves the last
});

/* ---------- Undo and Redo ---------- */
/* Every change they make, from audit-viewer.js cxEdit. */
function phoneEdited(before, next, user) {
  if (!ph.el || ph.restoring || !user || !before) return;
  if (next.slides === before.slides && next.aspectRatio === before.aspectRatio) return; // a slide turned: nothing to undo
  const same = phKey(next);
  if (same === phKey(before)) return; // only what is selected changed: nothing to undo either
  const now = performance.now();
  ph.redo.length = 0;
  // Back where a recent step started (a box added, then left empty and dropped, which the editor reports as two
  // changes): those steps are gone, not new ones.
  for (let k = ph.undo.length - 1; k >= Math.max(0, ph.undo.length - 3); k--) {
    if (phKey(ph.undo[k]) === same) {
      ph.undo.length = k;
      ph.last = 0;
      return phHist();
    }
  }
  // A burst (a drag) is one step, and so is a box of words from when it is added or tapped into until Done.
  if (!(ph.join && ph.joined) && (!ph.undo.length || now - ph.last > 700)) {
    ph.undo.push(before);
    ph.joined = ph.join;
  }
  if (ph.undo.length > 60) ph.undo.shift();
  ph.last = now;
  phHist();
}
const phJoin = (on) => Object.assign(ph, { join: on, joined: false });
/* A carousel as Undo sees it: its slides and format, without which words are selected (the editor keeps that in the slides). */
const phKey = (d) => d.aspectRatio + JSON.stringify(d.slides, (k, v) => (k === "selectedTextItemId" ? undefined : v));
function phHist() {
  phFilesCheck();
  if (!ph.el) return;
  $('[data-ph="undo"]', ph.el).disabled = !ph.undo.length;
  $('[data-ph="redo"]', ph.el).disabled = !ph.redo.length;
  phToastCheck();
}
function phStep(from, to) {
  if (!from.length || !cx.ed || !cx.box || !cx.opts) return phHist();
  const d = from.pop();
  to.push(cx.d);
  ph.last = 0;
  // The slide they're on stays the slide they're on.
  phRemount({ ...d, selectedSlideIndex: Math.max(0, Math.min(cx.d.selectedSlideIndex ?? 0, d.slides.length - 1)) });
}
/* A change the editor can't make itself (alignment): one step of its own, then the editor mounted on it. */
function phEditStep(next) {
  if (!cx.ed || !cx.box || !cx.opts) return;
  ph.undo.push(cx.d);
  if (ph.undo.length > 60) ph.undo.shift();
  ph.redo.length = 0;
  ph.last = 0;
  phRemount(next);
}
/* The editor mounted again on a carousel, under a still copy of the slide so nothing blinks. */
function phRemount(next) {
  const still = phStill();
  ph.restoring = true;
  try {
    cx.ed.unmount();
    cxEdit(cx.j, next, true);
    cx.ed = cx.box.mountActionBox($(".cx-ed", ph.el), {
      ...cx.opts,
      draft: structuredClone(next),
      // What has reached the editor since it opened (audit-viewer.js), as it stands now.
      photos: cx.photos ? libraryPhotos(cx.j.handle) : [],
      subjects: [...cx.subjects, ...librarySubjects(cx.j.handle)],
      view: phGrid() ? "grid" : "edit",
    });
  } finally {
    ph.restoring = false;
  }
  phHist();
  phLift(still);
}
/* A still copy of the open slide over where it is, while the editor mounts again under it. */
function phStill() {
  if (phGrid()) return phGridStill();
  const slot = phSlot();
  if (!slot) return null;
  const r = slot.getBoundingClientRect(), copy = slot.cloneNode(true);
  copy.classList.add("ph-still");
  Object.assign(copy.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  ph.el.append(copy);
  return copy;
}
/* The copy goes once the editor's slide is drawn again (both pictures in, the photo faded in), within a second. */
async function phLift(still) {
  const t0 = performance.now();
  const grid = phGrid();
  const drawn = () => {
    if (grid) return phGridDrawn(still);
    const s = phSlot(), pics = s ? $$("img", s) : [], photo = s && $(".face__photo", s);
    return pics.length > 1 && pics.every((p) => p.complete && p.naturalWidth) && (!photo || photo.classList.contains("is-in"));
  };
  while (ph.el && !drawn() && performance.now() - t0 < 1000) await new Promise((ok) => requestAnimationFrame(ok));
  phSettle();
  if (!still) return;
  if (RM) return still.remove();
  gsap.to(still, { opacity: 0, duration: MOTION.quick, ease: MOTION.ease, onComplete: () => still.remove() });
}
