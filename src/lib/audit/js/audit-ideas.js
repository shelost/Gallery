/* Prompt ideas: up to three of a creator's own ideas (study/prompts.json) as pills under the prompt. On their
   Sandbox page the ones not made yet; on Create, for the creator picked, those first, then ones already made, so
   there are always some to start from. They arrive behind the first paint and come in under the prompt once they
   do, if that creator is still the one shown.

   A pill says the idea in a few words (study/prompt-labels.json, beside the ideas in the private store, keyed by
   the idea); picking it puts the whole idea in the prompt. An idea with no label yet is shown whole, and wraps:
   a pill is never cut off. Picked, the pill flies into the prompt box and turns into the idea there, while the
   pills beside it close the gap; it comes back when the box is emptied or another idea is picked. */

const ideaLabel = (h, p) => state.ideaLabels?.[h]?.[p] || "";
const ideaIn = () => $("#mj-in")?.value.trim() || "";

function ideasHtml(h, fill = state.tab === "jobs") {
  const all = state.prompts?.[h] || [], made = (p) => jobsOf(h).some((j) => j.prompt === p);
  const fresh = all.filter((p) => !made(p));
  const list = fill ? [...fresh, ...all.filter(made)] : fresh;
  const ranked = [...list.filter((p) => ideaLabel(h, p)), ...list.filter((p) => !ideaLabel(h, p))].slice(0, 3);
  if (!ranked.length) return "";
  const typed = ideaIn();
  return `<div class="ideas">${ranked.map((p) => `<button type="button" class="idea${p === typed ? " taken" : ""}" data-idea="${esc(p)}">${esc(ideaLabel(h, p) || cap1(p))}</button>`).join("")}</div>`;
}

function ideasMark() {
  const typed = ideaIn();
  for (const b of $$(".ideas .idea")) b.classList.toggle("taken", b.dataset.idea === typed);
  ideasState();
}
/* What a phone's layout keys off (audit-ideas.css): are there ideas, is the box typed in, is it being typed in. */
function ideasState() {
  const i = $("#mj-in"), c = document.body.classList;
  c.toggle("ideas-on", !!$(".ideas .idea"));
  c.toggle("prompt-typed", !!i?.value.trim());
  c.toggle("prompt-focus", !!i && document.activeElement === i);
}
for (const type of ["focusin", "focusout"]) document.addEventListener(type, (e) => e.target.id === "mj-in" && queueMicrotask(ideasState));
const ideasShown = () => (state.tab === "jobs" ? $("#mj-h")?.value : isCreator(state.tab) && state.view === "sandbox" ? state.tab : null);
function ideasFor(h) {
  if (!h) return;
  const show = () => {
    const under = $(".mj-under");
    if (!under || ideasShown() !== h) return;
    ideaSettle();
    $(".ideas", under)?.remove();
    under.insertAdjacentHTML("afterbegin", ideasHtml(h));
    // A redraw puts back what was being typed only after it has drawn the pills: mark the picked one again then.
    queueMicrotask(ideasMark);
  };
  if (state.prompts?.[h]) return show();
  // The labels are optional: without them the pills show the whole idea.
  Promise.all([getJson(`${h}/study/prompts.json`), getJson(`${h}/study/prompt-labels.json`).catch(() => null)]).then(([p, labels]) => {
    if (!Array.isArray(p)) return;
    (state.prompts ??= {})[h] = p;
    if (labels && typeof labels === "object") (state.ideaLabels ??= {})[h] = labels;
    show();
  }, () => {});
}

/* ---------- Picking: the pill flies into the box and becomes the idea ----------
   Lead: a copy of the pill flies from where the pill was to where the box's text starts, growing to the box's
   type size as its fill fades, then its few words cross-fade into the whole idea, which is already in the box.
   Together with it: the pill leaves the row at once and the pills beside it slide over to close the gap.
   The flight follows the box if the page scrolls meanwhile; a second pick, or a redraw, lands the first at once.
   Reduced motion: nothing moves; the pill fades out and the idea fades in. */
let ideaFlight = null;
function ideaSettle() {
  const f = ideaFlight;
  if (!f) return;
  ideaFlight = null;
  f.tween?.kill();
  f.fade?.progress(1);
  f.flip?.progress(1);
  f.ghost?.remove();
  gsap.set(f.input, { clearProps: "opacity" });
}

/* The shared timings (MOTION, audit-ui.js): the copy travels on its own (io); the row's gap closing is a layout move. */
function ideaPick(btn, byKeyboard) {
  const i = $("#mj-in");
  if (!i) return;
  ideaSettle();
  const row = btn.closest(".ideas");
  const pills = $$(".idea", row), runner = $(".mj-runner");
  const from = btn.getBoundingClientRect();
  // The sandbox's line beside the pills is centred with them, so it slides over with them.
  const before = Flip.getState([...pills, runner].filter(Boolean));

  i.value = btn.dataset.idea;
  grow(i);
  i.dispatchEvent(new Event("input", { bubbles: true }));
  pills.forEach((b) => b.classList.toggle("taken", b === btn));
  // Keys and a mouse keep typing in the box; a finger isn't sent to the keyboard (it would cover the page).
  if (byKeyboard || !matchMedia("(pointer: coarse)").matches) {
    i.focus({ preventScroll: true });
    i.setSelectionRange(i.value.length, i.value.length);
  }

  const f = (ideaFlight = { input: i });
  const rest = [...pills.filter((b) => b !== btn), runner].filter(Boolean);
  if (RM) {
    btn.classList.remove("taken");
    f.fade = gsap.timeline({ onComplete: ideaSettle })
      .to(btn, { opacity: 0, duration: MOTION.quick, ease: "none", onComplete: () => { btn.classList.add("taken"); gsap.set(btn, { clearProps: "opacity" }); } }, 0)
      .fromTo(i, { opacity: 0 }, { opacity: 1, duration: MOTION.base, ease: "none" }, 0);
    return;
  }
  f.flip = Flip.from(before, { targets: rest, duration: MOTION.layout, ease: MOTION.ease, absolute: false, simple: true, onEnter: pillBack });

  // The copy, where the pill was, with its fill on a layer of its own so only opacity and transform change.
  const cs = getComputedStyle(btn), padL = parseFloat(cs.paddingLeft), padT = parseFloat(cs.paddingTop);
  const ghost = document.createElement("span");
  ghost.className = "idea idea-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.innerHTML = `<span class="idea-fill"></span><span class="idea-t">${esc(btn.textContent)}</span>`;
  // It takes the pill's own type and padding, which differ on a phone.
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, padding: cs.padding, fontSize: cs.fontSize, lineHeight: cs.lineHeight, transformOrigin: `${padL}px ${padT}px` });
  document.body.append(ghost);
  f.ghost = ghost;
  const fill = $(".idea-fill", ghost), words = $(".idea-t", ghost);

  const ics = getComputedStyle(i);
  const scale = parseFloat(ics.fontSize) / parseFloat(cs.fontSize);
  // Where the box's first line of text starts, read every frame (the page can scroll under a fixed copy).
  const target = () => {
    const r = i.getBoundingClientRect();
    return { x: r.left + parseFloat(ics.paddingLeft) - from.left - padL, y: r.top + parseFloat(ics.paddingTop) - from.top - padT };
  };
  gsap.set(i, { opacity: 0 });
  const p = { t: 0 };
  f.tween = gsap.to(p, {
    t: 1, duration: MOTION.layout, ease: MOTION.io,
    onUpdate() {
      const k = p.t, to = target();
      gsap.set(ghost, { x: to.x * k, y: to.y * k, scale: 1 + (scale - 1) * k });
      fill.style.opacity = String(Math.max(0, 1 - k * 1.6));
      // The cross-fade happens on arrival: the few words give way to the whole idea in the box.
      const land = Math.min(1, Math.max(0, (k - 0.6) / 0.4));
      words.style.opacity = String(1 - land);
      i.style.opacity = String(land);
    },
    onComplete: ideaSettle,
  });
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest?.("[data-idea]");
  if (!btn || btn.classList.contains("taken")) return;
  ideaPick(btn, e.detail === 0);
});

/* A picked pill comes back once the box is emptied (or sent), or another idea is picked: it fades in where it
   was, and the others make room. */
const pillBack = (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: MOTION.base, ease: MOTION.ease, clearProps: "opacity,transform" });
function ideasReturn() {
  ideasState();
  const row = $(".ideas"), taken = row && $(".idea.taken", row);
  if (!taken || ideaIn()) return;
  ideaSettle();
  const pills = [...$$(".idea", row), $(".mj-runner")].filter(Boolean);
  const st = Flip.getState(pills);
  taken.classList.remove("taken");
  if (RM) return gsap.fromTo(taken, { opacity: 0 }, { opacity: 1, duration: MOTION.base, ease: "none", clearProps: "opacity" });
  Flip.from(st, { targets: pills, duration: MOTION.layout, ease: MOTION.ease, absolute: false, simple: true, onEnter: pillBack });
}
document.addEventListener("input", (e) => e.target.id === "mj-in" && ideasReturn());
