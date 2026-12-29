/* ---------- Expanded view: the carousel full screen, on dark, as on Midjourney ----------
   A carousel with a draft opens full screen on a dark sheet: the slide large and alone in the middle, the
   arrows (and ← →) to turn it, and a quiet bar on top with whose it is, Edit / Grid, Download and close. It is
   edited where it stands with the editing of Assembly's carousel action box: the ovid engine's editor
   (sahasra packages/ovid-engine/src/editor), bundled into audit-editor.js by scripts/audit-editor/build.mjs.
   Click words to edit them (their text bar and size slider come with them), drag them to move them; click
   the photo, or Photo under the slide, to swap it from the creator's library. The action box's own shell
   (its grey panel, the 4:5 / Text / Image bar, the slides either side, the filmstrip and Schedule's button)
   is mounted but not shown: audit-viewer.css hides it.
   It grows out of the slide that was clicked and goes back into the slide it ends on.
   Carousels from before drafts were kept show their pictures and offer to run again. */
const EDITOR = () => (window.__auditEditor ??= Promise.all([
  import("/audit/js/audit-editor.js"),
  new Promise((ok) => {
    const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/audit/js/audit-editor.css" });
    l.onload = l.onerror = ok;
    document.head.append(l);
  }),
]).then(([m]) => m, (e) => { window.__auditEditor = null; throw e; }));
const cx = { j: null, d: null, i: 0, ed: null, side: null, dirty: false, subjects: [] }; // side: the picture view's notes
/* The creator's own fonts, for new words and the top of the font menu: their look's (profile.json, read from their
   posts), else the face their posts were measured in most, as "Family weight" (the editor finds its nearest weight).
   Nothing for a creator not studied yet: new words then take the style of the words beside them. */
const FONTS_OF = {};
function creatorFonts(h) {
  return (FONTS_OF[h] ??= getJson(`${h}/profile.json`).then((p) => {
    const look = p?.look || {};
    const own = [look.style?.fontFamily, look.textStyle?.fontFamily].filter(Boolean);
    if (own.length) return [...new Set(own)];
    const tally = {};
    for (const role of Object.values(p?.roles || {})) for (const [face, n] of role.faces || []) tally[face] = (tally[face] || 0) + n;
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    return top ? [top[0]] : [];
  }, () => []));
}
/* The open carousel one slide at a time (Edit) or every slide at once (Grid); the editor flies its slides between them. */
function cxSetView(v) {
  if (!cx.ed) return;
  cx.ed.update({ view: v });
  for (const b of $$("#cx .cx-views .cx-btn")) { const on = b.dataset.cxa === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
  cxChip(true);
}
/* Edit / Grid's white chip slides to the view you're in, by transform; a second click mid-slide turns it from
   where it is (a CSS transition). It is set in place, unanimated, when the view opens. */
function cxChip(animate) {
  const views = $("#cx .cx-views"), on = views && $(".cx-btn.on", views);
  if (!on || !on.offsetWidth) return;
  let chip = $(".cx-chip", views);
  if (!chip) {
    chip = Object.assign(document.createElement("span"), { className: "cx-chip" });
    chip.setAttribute("aria-hidden", "true");
    views.prepend(chip);
    animate = false;
  }
  if (!animate) chip.style.transition = "none";
  views.classList.add("has-chip"); // makes the well the buttons' offset parent, so offsetLeft ignores a press's scale
  chip.style.width = `${on.offsetWidth}px`;
  chip.style.transform = `translateX(${on.offsetLeft - 2}px)`;
  if (!animate) { void chip.offsetWidth; chip.style.transition = ""; }
}
/*
 * The photos a slide can swap to: the engine's own checked library (<handle>/library.json, what runs pick
 * from and the quality checks vouch for) and the creator's uploads. Not the older library/library.json's
 * converted and original lists: they still carry half-cleaned copies of the creator's own slides, their
 * old words faint on them.
 */
const checkedPhotos = (h) => (Array.isArray(state.engineLibs?.[h]) ? state.engineLibs[h] : []).filter((p) => p?.src && !/\.p\.jpg$/i.test(p.src));
function libraryPhotos(h) {
  const uploads = (state.libs?.[h]?.photos || []).filter((p) => p.origin === "upload");
  return [
    ...uploads.map((p) => ({ key: p.src, name: p.name || "", url: src(p.src) })),
    /* `tags`: the words of the library's own description of the photo, so a "better photo" can be one that fits the slide's words. */
    ...checkedPhotos(h).map((p) => ({ key: p.src, name: "", url: src(p.src), tags: String(p.description || "").toLowerCase().match(/[a-z]{3,}/g) || [] })),
  ];
}
/* Where the face is on each checked library photo, so words keep off it on a photo swapped in, not only on the run's own. */
const librarySubjects = (h) => checkedPhotos(h).filter((p) => Array.isArray(p.subject)).map((p) => ({ url: src(p.src), subject: p.subject, aspect: p.aspect }));
/* Loads what the picker offers for a creator (`libraryPhotos`), then hands it to the open editor. */
function loadPickerPhotos(j) {
  state.engineLibs ??= {};
  const asks = [];
  if (!state.libs?.[j.handle]) asks.push(getJson(`${j.handle}/library/library.json`).then((l) => { if (l) state.libs[j.handle] = l; }, () => {}));
  if (!(j.handle in state.engineLibs)) asks.push(getJson(`${j.handle}/library.json`).then((l) => { state.engineLibs[j.handle] = Array.isArray(l) ? l : []; }, () => {}));
  if (asks.length) Promise.all(asks).then(() => { if (cx.j === j) cx.ed?.update({ ...(cx.photos && { photos: libraryPhotos(j.handle) }), subjects: [...cx.subjects, ...librarySubjects(j.handle)] }); });
}
/*
 * The photo panel's pictures are the creator's originals, a megabyte or two each, and the panel asks for its first
 * nine at once even while closed, then nine more each time a slide turns (it ranks them by the slide's caption).
 * So the editor gets none until the panel first opens: a look that never opens it downloads none of them.
 * (`cx.photos`: whether this carousel's editor has been given them.)
 */
function offerPhotos(j) {
  if (cx.j !== j || cx.photos || !cx.ed) return;
  cx.photos = true;
  cx.photoWatch?.disconnect();
  cx.ed.update({ photos: libraryPhotos(j.handle) });
}
function photosLater(el, j) {
  // The editor's own box carries .library-open while the panel is open; it is drawn a frame or two after mounting.
  const watch = (tries = 0) => {
    if (cx.j !== j || cx.photos) return;
    const box = $(".cx-ed .create", el);
    if (!box) return tries < 60 && requestAnimationFrame(() => watch(tries + 1));
    cx.photoWatch = new MutationObserver(() => box.classList.contains("library-open") && offerPhotos(j));
    cx.photoWatch.observe(box, { attributes: true, attributeFilter: ["class"] });
  };
  watch();
}
function cxShell(html) {
  let el = $("#cx");
  if (!el) {
    document.body.insertAdjacentHTML("beforeend", `<div id="cx" role="dialog" aria-modal="true" aria-label="Carousel"></div>`);
    el = $("#cx");
  }
  el.innerHTML = html;
  el.classList.remove("cx-hold");
  return el;
}
const VW_ICON = {
  download: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  close: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  photo: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="6" cy="6.25" r="1.25" fill="currentColor"/><path d="m3 12 3.5-3.5 2.5 2.5 1.5-1.5L13 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};
/* The full-screen view's own chrome: whose and what on the left, the quiet actions on the right, Photo under the slide. */
const viewerChrome = (j) => `<div class="cx-bg"></div><div class="cx-ed"></div>
  <header class="cx-top"><span class="cx-who">${thumbify(avatarImg(j.handle))}<b>${esc(nameOf(j.handle))}</b></span><span class="cx-prompt" title="${esc(cap1(j.prompt))}">${esc(cap1(j.prompt))}</span>${reelLink(j, "cx-reel")}<span class="sp"></span>
    <span class="cx-views" role="group" aria-label="View"><button type="button" class="cx-btn txt on" data-cxa="edit" aria-pressed="true" title="One slide at a time">Edit</button><button type="button" class="cx-btn txt" data-cxa="grid" aria-pressed="false" title="Every slide at once">Grid</button></span><button type="button" class="cx-btn" data-cxa="download" aria-label="Download slides as PNGs" title="Download slides as PNGs">${VW_ICON.download}</button><button type="button" class="cx-btn" data-cxa="close" aria-label="Close" title="Close (Esc)">${VW_ICON.close}</button></header>
  <button type="button" class="cx-photo" data-cxa="photo" aria-label="Swap this slide's photo">${VW_ICON.photo}<span>Photo</span></button>`;

/*
 * `opts.deck`: the copy to show instead of the run's draft; `opts.readOnly`: show it without the editor. The
 * Remix page opens a run's original that way while an edited copy exists, so an edit made on the original
 * can't save over the edited one (`rxOpenOpts`).
 */
const cxOptsFor = (j) => (typeof rxOpenOpts === "function" ? rxOpenOpts(j) : {});
async function openCx(j, at = 0, opts = cxOptsFor(j)) {
  loadPickerPhotos(j);
  flushSave();
  cxDrop();
  Object.assign(cx, { j, d: null, i: Math.max(0, j.slides.length ? Math.min(at, j.slides.length - 1) : at), dirty: false, side: null, photos: false });
  let el;
  if (j.carousel) {
    /* A carousel with a draft: the view and the flight out of the clicked slide start at once, while the draft
       and the editor load; the editor mounts once the flight has landed, so mounting (heavy) costs it no frames. */
    el = cxShell(viewerChrome(j));
    el.classList.add("ed", "on");
    document.documentElement.style.overflow = "hidden";
    cxChip(false);
    const landed = viewerIn(el, cx.from, j);
    /* Without the action box's bundle (it lives in the private store, put there by scripts/audit-editor/build.mjs), a draft opens in the picture view. */
    const [d, box, fonts, layout, smart] = await Promise.all([opts.deck || draftOf(j), opts.readOnly ? null : EDITOR().catch(() => null), creatorFonts(j.handle), typeof layoutOf === "function" ? layoutOf(j) : null, cxSmartOn()]);
    if (cx.j !== j) return;
    cx.d = d && structuredClone(d);
    if (cx.d?.slides) cx.i = Math.min(cx.i, cx.d.slides.length - 1);
    if (cx.d?.slides && box) {
      await landed;
      if (cx.j !== j) return;
      cx.d.selectedSlideIndex = cx.i;
      // Kept, so the phone's Undo (audit-phone.js) can mount the box again on an earlier carousel.
      cx.box = box;
      cx.ed = box.mountActionBox($(".cx-ed", el), cx.opts = {
        draft: cx.d,
        nodeId: `audit-${j.handle}-${j.id}`,
        photos: [], // offerPhotos
        keepPlacement: true,
        onChange: (next, user) => cxEdit(j, next, user),
        onUpload: (blob) => uploadPhoto(j, blob),
        // Assembly's Schedule button: hidden here, Download sits in the top bar instead.
        action: { label: "Download", icon: "download", onClick: () => cxDownload() },
        onClose: closeCx,
        // Edit / Grid: the switch is the bar's; a slide picked in the grid (or Escape there) comes back to Edit.
        view: "edit",
        onView: cxSetView,
        // New words come in the creator's own font (their studied look, else the face their posts use most).
        fonts,
        // Where the face is on each photo (the run's layout.json, else the cloud carousel's own), so new words keep off it.
        subjects: [...(cx.subjects = layout?.subjects?.length ? layout.subjects : cx.d.cloud?.subjects || []), ...librarySubjects(j.handle)],
        /* Stanley beside the slide. The editor reads exact asks itself (move it left 20px, bigger, a white box,
           delete slide 3). With the model on (audit-chat.js cxSmartOn), the rest go to `plan`: this page's server
           asks the model and the editor applies its actions as one change with its own Undo. With it off, they
           come to `cxRewrite`, which answers hello, help and exact rewordings in the page. Only this page (behind
           the site password) gives the editor a chat: the Studio and creators' own pages mount it without one.
           The thread is kept on this device, one per carousel. */
        chat: { rewrite: (request) => cxRewrite(request, cx.d), hello: smart ? CX_CHAT.helloSmart : CX_CHAT.hello, ...(smart ? { plan: (request, signal) => cxPlan(j, request, signal) } : {}) },
      });
      viewerReveal(el, j);
      photosLater(el, j);
      return;
    }
    /* Its draft didn't come (the editor's bundle did): say so on the dark, rather than a picture view with no pictures. */
    if (box && !cx.d?.slides) {
      await landed;
      if (cx.j !== j) return;
      $(".cx-ed", el).innerHTML = `<p class="cx-fail">This carousel didn't load. Close it and open it again.</p>`;
      return;
    }
    gsap.killTweensOf($$("#cx *"));
  }
  el = cxShell(`<div class="cx-main"><div class="cx-stage"><img alt="">${slideCount(0, 2, "lg")}</div><div class="cx-strip"></div></div><aside class="cx-side"></aside><button type="button" class="cx-x" aria-label="Close">×</button>`);
  el.classList.remove("ed");
  cx.side = $(".cx-side", el);
  cxDraw();
  cxSide();
  if (cx.d) layButton();
  el.classList.add("on");
  if (cx.d && cf.ov) layOpen();
  document.documentElement.style.overflow = "hidden";
  cxIn(el, cx.from);
}
/* Takes the editor down, once the carousel view has faded out or another carousel opens in it. */
function cxDrop() {
  cx.photoWatch?.disconnect();
  cx.photoWatch = null;
  cx.ed?.unmount();
  cx.ed = null;
}
/* Back into the slide it ends on, in its row, if that slide is in view; else into the one that opened it. */
function closeCx() {
  const el = $("#cx");
  if (!el?.classList.contains("on") || !cx.j) return;
  layClose();
  flushSave();
  const row = $(`.mj-row[data-job="${CSS.escape(cx.j.id)}"]`);
  if (row && cx.ed) fillRail($(".rail", row), cx.d, false);
  const at = cx.ed ? cx.d.selectedSlideIndex ?? cx.i : cx.i;
  const back = row && $(`figure[data-i="${at}"]`, row);
  const editing = el.classList.contains("ed"); // the full-screen view, editor mounted or still on its way
  // A phone's rail shows a slide and a half: the one it ends on is brought into view, under the dark, to land in.
  const rail = back?.closest(".rail");
  if (editing && rail && !inRail(back)) rail.scrollLeft += back.getBoundingClientRect().left - rail.getBoundingClientRect().left;
  cx.j = null;
  const done = () => {
    if (cx.j) return; // another carousel opened meanwhile
    el.classList.remove("on");
    document.documentElement.style.overflow = "";
    cxDrop();
  };
  if (editing) viewerOut(el, inRail(back) ? back : cx.from, done);
  else cxOut(el, back || cx.from, done);
}
/* A slide is only somewhere to land if its rail hasn't scrolled it out of sight. */
function inRail(fig) {
  if (!fig?.isConnected) return false;
  const r = fig.getBoundingClientRect(), rail = fig.closest(".rail")?.getBoundingClientRect();
  return r.width > 0 && (!rail || (r.left >= rail.left - 2 && r.right <= rail.right + 2));
}
let cxBusy = false;
function cxDownload() {
  const j = cx.j, b = $('#cx [data-cxa="download"]');
  if (!j || cxBusy) return;
  cxBusy = true;
  b?.classList.add("busy");
  b?.setAttribute("aria-label", "Saving slides…");
  downloadZip(j).finally(() => {
    cxBusy = false;
    b?.classList.remove("busy");
    b?.setAttribute("aria-label", "Download slides as PNGs");
  });
}

/* ---------- Motion: out of the clicked slide, back into it ----------
   Open: the dark sheet fades up while a copy of the clicked slide flies to where the editor's slide will sit
   (0.28 s); the editor mounts under the copy, and shows once its slide is drawn. Close: the editor's slide
   itself flies back into the row (0.24 s). A close mid-open turns the flying copy around from where it is. */
const VW_IN = 0.28, VW_OUT = 0.24;
const frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
const activeSlot = (el) => $(".cz-track__slot.is-active", el);
async function slotRect(el, j) {
  for (let k = 0; k < 30; k++) {
    if (cx.j !== j) return null;
    const r = activeSlot(el)?.getBoundingClientRect();
    if (r?.width > 40) return r;
    await frame();
  }
  return null;
}
/* Where the editor will put the slide, before it exists, worked out as the editor's deck does it (CarouselDeck:
   its bar's 124px above the slide, the filmstrip's band below, the slide at most 70% of the deck's width),
   in the room the chat column (340px and the canvas's 8px margin, audit-viewer.css; gone at 960px and under)
   leaves. The copy flies straight there, so it lands where the slide will be and nothing moves after. */
function slideWillBe(el, ratio) {
  // A phone lays the slide out its own way (audit-phone.js).
  const laid = typeof phoneSlideWillBe === "function" && phoneSlideWillBe(el, ratio);
  if (laid) return laid;
  const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight, hr = 1 / ratio;
  /* A phone (audit-mobile.css, 600px and under) draws the deck wider than the screen, centred, so the slide comes
     out at the screen's width less 16px a side; up to 860px the slide is centred in its room, top to bottom. */
  const phone = W <= 600, centred = W <= 860;
  const left = W > 960 ? 348 : 0, deck = phone ? (W - 32) / 0.8 + 8 : W - left;
  const top = 124, bottom = 18 + Math.ceil(52 * hr) + 14;
  // RAIL_SCALE in the editor's CarouselDeck: the slide takes 0.92 of the room it has.
  const w = Math.round(Math.max(72, Math.min(Math.max(90, H - top - bottom) / hr, Math.max(280, deck - 8) * 0.7)) * 0.92);
  const h = w * hr;
  const x = phone ? (W - w) / 2 : left + (deck - w) / 2;
  return { left: x, top: centred ? top + Math.max(0, (H - top - bottom - h) / 2) : top, width: w, height: h };
}
/* Photo sits under the slide, so it is where the eye already is. */
function placePhoto(el) {
  const r = $(".cz-stage", el)?.getBoundingClientRect(), b = $(".cx-photo", el);
  if (!r || !b) return;
  b.style.left = `${Math.round(r.left + r.width / 2)}px`;
  b.style.top = `${Math.round(r.bottom + 14)}px`;
  b.classList.add("placed");
}
/* The sheet fades up and the copy of the clicked slide flies out; resolves when it has landed. */
function viewerIn(el, from, j) {
  const bg = $(".cx-bg", el), ed = $(".cx-ed", el), top = $(".cx-top", el);
  gsap.set(ed, { opacity: 0 });
  gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: T(0.24), ease: "power2.out" });
  gsap.fromTo(top, { opacity: 0 }, { opacity: 1, duration: T(0.2), ease: "power2.out", delay: T(0.08), clearProps: "opacity" });
  const img = from && $("img", from);
  if (RM || !inRail(from) || !img?.currentSrc) return Promise.resolve();
  const a = from.getBoundingClientRect(), b = slideWillBe(el, a.width / a.height);
  const ghost = Object.assign(document.createElement("img"), { className: "cx-ghost", alt: "", src: img.currentSrc });
  Object.assign(ghost.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
  el.insertBefore(ghost, ed);
  el.classList.add("cx-hold"); // the editor's slide mounts held clear under the copy (viewerReveal)
  return new Promise((landed) => {
    gsap.fromTo(ghost, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: "0 0" }, { x: 0, y: 0, scale: 1, duration: VW_IN, ease: "power3.out", onComplete: landed, onInterrupt: landed });
  });
}
/* The editor is mounted under the copy: the copy moves onto the editor's real slide, and once that slide is
   drawn (its photo, faded in by the editor, then its words, which the renderer draws a moment later) the editor shows over it and the
   copy goes, so nothing blinks. Three seconds at most. Without a copy, the editor settles in where it is. */
async function viewerReveal(el, j) {
  const ed = $(".cx-ed", el), ghost = $(".cx-ghost", el);
  const b = await slotRect(el, j);
  if (cx.j !== j || el.classList.contains("closing")) return;
  if (b) placePhoto(el);
  const photo = $(".cx-photo", el);
  if (!ghost || !b) {
    ghost?.remove();
    el.classList.remove("cx-hold");
    gsap.fromTo(ed, { opacity: 0, scale: RM ? 1 : 0.97 }, { opacity: 1, scale: 1, duration: T(0.22), ease: "power2.out", clearProps: "transform" });
    gsap.fromTo(photo, { opacity: 0 }, { opacity: 1, duration: T(0.2), clearProps: "opacity" });
    return;
  }
  /* The editor around the slide (its bar, the chat, the slides beside it, the filmstrip) comes in now, together,
     while the copy holds the slide's place; the editor's own slide stays clear (.cx-hold) until it is drawn.
     Should the copy have landed off the real place (a window resized mid-flight), it moves there, by transform. */
  const g = ghost.getBoundingClientRect();
  if (Math.abs(g.left - b.left) + Math.abs(g.top - b.top) + Math.abs(g.width - b.width) > 2) {
    gsap.set(ghost, { left: b.left, top: b.top, width: b.width, height: b.height, x: g.left - b.left, y: g.top - b.top, scale: g.width / b.width, transformOrigin: "0 0" });
    gsap.to(ghost, { x: 0, y: 0, scale: 1, duration: 0.2, ease: "power3.out" });
  }
  gsap.to(ed, { opacity: 1, duration: T(0.18), ease: "power2.out" });
  const t0 = performance.now();
  // Drawn: both pictures loaded, and the photo done with the editor's own fade-in (.face__photo.is-in).
  const drawn = () => {
    const s = activeSlot(el), pics = s ? $$("img", s) : [], photo = s && $(".face__photo", s);
    return pics.length > 1 && pics.every((p) => p.complete && p.naturalWidth) && photo?.classList.contains("is-in") && +getComputedStyle(photo).opacity > 0.97;
  };
  while (!drawn() && performance.now() - t0 < 3000) {
    await frame();
    if (cx.j !== j || el.classList.contains("closing")) return;
  }
  // The real slide fades in over the copy (the slot's own opacity transition), then the copy goes.
  el.classList.remove("cx-hold");
  gsap.delayedCall(0.26, () => ghost.remove());
}
function viewerOut(el, to, done) {
  const bg = $(".cx-bg", el), ed = $(".cx-ed", el), chrome = $$(".cx-top, .cx-photo", el), ghost = $(".cx-ghost", el);
  gsap.killTweensOf([bg, ed, ghost, ...chrome].filter(Boolean));
  const finish = () => { ghost?.remove(); gsap.set([bg, ed, ...chrome], { clearProps: "opacity,transform" }); el.classList.remove("closing", "cx-hold"); done(); };
  el.classList.add("closing"); // the arrows, the text bar and the photo panel step aside first
  gsap.to(chrome, { opacity: 0, duration: T(0.12), ease: "power2.out" });
  if (RM) return gsap.to([bg, ed], { opacity: 0, duration: 0.16, ease: "power2.out", onComplete: finish });
  const a = to && inRail(to) ? to.getBoundingClientRect() : null;
  // Mid-open, the flying copy is what is on screen: it turns around from where it is.
  // So it is while the editor's own slide is still held clear under it (.cx-hold).
  const mover = ghost && (el.classList.contains("cx-hold") || gsap.getProperty(ed, "opacity") < 0.5) ? ghost : ed;
  // A view pulled down on a phone (audit-mobile.js) closes from where the finger left it: measure the slide as if unmoved.
  const ox = gsap.getProperty(ed, "x") || 0, oy = gsap.getProperty(ed, "y") || 0;
  const at = mover === ghost ? null : activeSlot(el)?.getBoundingClientRect();
  const b = (at && { left: at.left - ox, top: at.top - oy, width: at.width, height: at.height }) || ghost?.getBoundingClientRect();
  gsap.to(bg, { opacity: 0, duration: VW_OUT, ease: "power2.out" });
  if (!a || !b?.width) return gsap.to(mover, { opacity: 0, scale: 0.97, duration: 0.18, ease: "power2.out", onComplete: finish });
  if (mover === ghost) {
    const base = { left: parseFloat(ghost.style.left), top: parseFloat(ghost.style.top), width: parseFloat(ghost.style.width) };
    gsap.to(ghost, { x: a.left - base.left, y: a.top - base.top, scale: a.width / base.width, transformOrigin: "0 0", duration: VW_OUT, ease: "power2.inOut", onComplete: finish });
    gsap.to(ed, { opacity: 0, duration: 0.1 });
    return;
  }
  const s = a.width / b.width;
  gsap.set(ed, { transformOrigin: "0 0" });
  gsap.to(ed, { x: a.left - b.left * s, y: a.top - b.top * s, scale: s, duration: VW_OUT, ease: "power2.inOut", onComplete: finish });
}
addEventListener("resize", () => { const el = $("#cx.ed.on"); if (el) { placePhoto(el); cxChip(false); } });

/* ---------- The filmstrip, reordered: the thumbnails between where one was picked up and where it was dropped
   close the gap by sliding one place (FLIP, by transform), and the dropped one settles in where it landed. The
   editor redraws its row by position, a moment later and slot by slot (each thumbnail is a picture it draws), so
   each slot moves only once its new picture is in: until then it still shows the old one, which must not move.
   A slot whose picture doesn't come within 0.6 s just stays put. Interrupted by another drop, each slot starts
   from where it is on screen. Reduced motion: no slide. */
const stripDrag = { from: -1 };
const stripItems = (strip) => [...strip.querySelectorAll(":scope > .strip__item")];
const thumbSrc = (item) => $(".strip__thumb img", item)?.getAttribute("src") || "";
document.addEventListener("dragstart", (e) => {
  const item = e.target.closest?.("#cx.ed .strip__item");
  stripDrag.from = item ? stripItems(item.parentElement).indexOf(item) : -1;
}, true);
document.addEventListener("dragend", () => (stripDrag.from = -1), true);
// Capture: the editor's own drop handler stops the event before it would bubble to the document.
document.addEventListener("drop", (e) => {
  const item = e.target.closest?.("#cx.ed .strip__item"), from = stripDrag.from;
  stripDrag.from = -1;
  if (!item || from < 0 || RM) return;
  const strip = item.parentElement, items = stripItems(strip), to = items.indexOf(item);
  if (to < 0 || to === from) return;
  const step = items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
  const lo = Math.min(from, to), hi = Math.max(from, to), dir = from < to ? 1 : -1;
  const pending = new Map();
  for (let i = lo; i <= hi; i++) pending.set(i, thumbSrc(items[i]));
  const until = performance.now() + 600;
  const watch = () => {
    const now = stripItems(strip);
    for (const [i, old] of pending) {
      const el = now[i], img = el && $(".strip__thumb img", el);
      if (!img || img.getAttribute("src") === old || !img.complete || !img.naturalWidth) continue;
      pending.delete(i);
      const was = el.getAnimations().find((a) => a.id === "strip-flip");
      const x0 = was ? new DOMMatrix(getComputedStyle(el).transform).m41 : 0;
      was?.cancel();
      const ease = "cubic-bezier(.23, 1, .32, 1)";
      if (i === to) el.animate([{ transform: `translateX(${x0}px) scale(.94)`, opacity: 0.7 }, { transform: "none", opacity: 1 }], { id: "strip-flip", duration: MOTION.base * 1000, easing: ease });
      else el.animate([{ transform: `translateX(${x0 + dir * step}px)` }, { transform: "none" }], { id: "strip-flip", duration: MOTION.layout * 1000, easing: ease });
    }
    if (pending.size && performance.now() < until && strip.isConnected) requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}, true);

const cxCount = () => cx.j.slides.length;
/* A carousel from before drafts: its pictures, large, with the strip under them. */
function cxDraw() {
  const { j, i } = cx;
  $("#cx .cx-stage img").src = src(`${j.handle}/gens/${j.id}/${j.slides[i]}`);
  const count = $("#cx .cx-stage .slide-n");
  if (count) { count.textContent = `${i + 1}/${cxCount()}`; count.hidden = cxCount() < 2; }
  const strip = $("#cx .cx-strip");
  if ($$("figure", strip).length !== cxCount() || strip.dataset.job !== j.id) {
    strip.dataset.job = j.id;
    strip.innerHTML = thumbify(Array.from({ length: cxCount() }, (_, k) => `<figure class="sl" data-cx="${k}"><img alt="" src="${esc(src(`${j.handle}/gens/${j.id}/${j.slides[k]}`))}"></figure>`).join(""));
  }
  $$("figure", strip).forEach((f, k) => f.classList.toggle("on", k === i));
}
/* A carousel from before drafts: its prompt, Run again, grade and notes beside its pictures. */
function cxSide() {
  const { j } = cx;
  if (!j || !cx.side) return;
  const g = state.grades?.[gradeKey(j)] || {}, k = esc(gradeKey(j));
  cx.side.innerHTML = `<p class="cx-p">${esc(cap1(j.prompt))}</p>
    <div class="cx-acts">${iconBtn("zip", "zip", "Download slides as PNGs")}<button type="button" class="pill" data-act="again">Run again as a live carousel</button></div>
    <div class="grade" role="group" aria-label="Grade">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${g.grade >= n ? "on" : ""}" data-grade="${n}" data-key="${k}" aria-label="${n} of 5">${n}</button>`).join("")}</div>
    <textarea class="gen-note" data-key="${k}" placeholder="What's off? Slide, words, photo, placement." rows="2">${esc(g.note || "")}</textarea>
    <p class="cx-hint">This one was made before carousels kept their drafts, so its slides are pictures. Run it again to get one you can edit.</p>`;
}
/* Every change the editor makes is kept at once, and saved once they have changed the carousel
   themselves. Turning to another slide changes nothing worth saving, and what the editor tidies by
   itself as it opens (a caption pulled inside the margins) is never alone written over Stanley's draft. */
function cxEdit(j, next, user) {
  if (cx.j !== j) return;
  const before = cx.d;
  cx.d = next;
  drafts[jobKey(j)] = next;
  if (user && !cx.dirty) cx.dirty = next.slides !== before.slides || next.aspectRatio !== before.aspectRatio;
  if (typeof phoneEdited === "function") phoneEdited(before, next, user);
  // Its saved pictures are of the draft before: the list draws it from the draft until pictures of this one are saved.
  if (cx.dirty) delete j.feed;
  if (cx.dirty) scheduleSave();
}
async function uploadPhoto(j, blob) {
  const r = await fetch(`/audit/photo?handle=${encodeURIComponent(j.handle)}&id=${encodeURIComponent(j.id)}`, { method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob });
  if (!r.ok) throw new Error((await r.text().catch(() => "")) || "That photo couldn't be saved.");
  return (await r.json()).url;
}
let saveTimer = 0, savePending = null;
function scheduleSave() {
  const { j, d } = cx;
  savePending = () => fetch("/audit/carousel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: j.handle, id: j.id, carousel: d }) })
    .then((r) => r.ok, () => false)
    .then((ok) => { if (cx.j === j) cx.ed?.update({ saveError: !ok }); if (ok && typeof rxSaved === "function") rxSaved(j, d); });
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 700);
}
function flushSave() {
  clearTimeout(saveTimer);
  const go = savePending;
  savePending = null;
  if (go) go();
}

document.addEventListener("click", (e) => {
  const t = e.target;
  const act = t.closest("[data-act]");
  const row = t.closest(".mj-row[data-job]");
  if (act && (row || t.closest("#cx"))) {
    const j = row ? jobOf(row.dataset.h, row.dataset.job) : cx.j;
    if (!j) return;
    const a = act.dataset.act;
    if (a === "open") { cx.from = t.closest("figure") || $(".rail figure", row); return openCx(j, Number(t.closest("[data-i]")?.dataset.i || 0)); }
    if (a === "zip") return downloadZip(j, act);
    if (a === "again") {
      act.disabled = true;
      return ask(j.handle, j.prompt, j.series).then((r) => { act.disabled = false; if (r) { closeCx(); if (typeof runGo === "function") requestAnimationFrame(() => runGo(r.id)); } }); // the page goes to its new row at the top of the list
    }
  }
  const va = t.closest("#cx [data-cxa]");
  if (va) {
    const a = va.dataset.cxa;
    if (a === "close") return closeCx();
    if (a === "download") return cxDownload();
    if (a === "edit" || a === "grid") return cxSetView(a);
    // The editor's own Change photo (on its bar while nothing is selected) opens its photo panel.
    if (a === "photo") return ($('#cx .rl-btn[aria-label="Change photo"]') || $('#cx .deck-tools button:last-child'))?.click();
  }
  if (!$("#cx.on")) return;
  // On the dark sheet around the slide, a click closes, as on Midjourney.
  if ($("#cx.ed")) {
    const dark = t.id === "cx" || ["deck-stage", "cx-bg", "cx-ed", "deck", "cx-fail"].some((c) => t.classList.contains(c));
    // Even with the photo library or a text bar open: edits are kept as they are made, and closing saves the last.
    if (dark) closeCx();
    return;
  }
  // Anywhere but the picture, its strip and the notes beside it.
  if (t.closest(".cx-x") || !t.closest(".cx-stage img, .cx-strip, .cx-side")) return closeCx();
  const thumb = t.closest("[data-cx]");
  if (thumb) { cx.i = Number(thumb.dataset.cx); cxDraw(); }
});
document.addEventListener("keydown", (e) => {
  if (!$("#cx.on")) return;
  if (e.key === "Escape") {
    // Escape finishes editing words first, as their Done does; only then does it close the view.
    const done = $("#cx.ed .tb .tb-done");
    if (done) { e.preventDefault(); return done.click(); }
    return closeCx();
  }
  // The editor turns its own slides with ← and →.
  if ($("#cx.ed") || e.target.closest("textarea, input")) return;
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  cx.i = (cx.i + step + cxCount()) % cxCount();
  cxDraw();
});
