/* Jobs: removing a finished carousel (with an undo), leaving feedback on one, and the motion that ties the
   list together: rows settle in on arrival, a finished run slides into the list, removed rows close their
   gap, and the editor grows out of the slide that opened it and goes back into it.
   What the page changes about a job lives in _jobs.json (see /audit/jobs), laid over _gens/state.json. */

/* ---------- The page's edits, over the runner's list ---------- */
const fid = (s) => String(s).replace(/[^\w-]/g, "_");
const rowFid = (h, id) => fid(`j-${h}-${id}`);
function applyJobEdits() {
  for (const j of state.gens?.jobs || []) {
    if (!("_st" in j)) j._st = j.status;
    const e = state.jobEdits?.[jobKey(j)];
    j.status = e?.status ?? j._st;
    j.feedback = e?.feedback || [];
  }
}
const loadJobEdits = () => fetch("/audit/jobs", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null).then((e) => { if (e) state.jobEdits = e; applyJobEdits(); });
/* One job's changes reach the server in the order they were made, so a quick Remove then Undo can't land reversed. */
const jobLine = {};
function postJob(key, body) {
  const send = () => fetch("/audit/jobs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, ...body }) });
  const sent = (jobLine[key] || Promise.resolve()).then(send);
  jobLine[key] = sent.catch(() => {});
  return sent
    .then((r) => (r.ok ? r.json() : null), () => null)
    .then((entry) => {
      if (!entry) return null;
      state.jobEdits = { ...state.jobEdits };
      if (Object.keys(entry).length) state.jobEdits[key] = entry;
      else delete state.jobEdits[key];
      applyJobEdits();
      return entry;
    });
}

/* ---------- Layout-preserving redraws: whatever keeps its data-flip-id glides to its new place ---------- */
const near = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200 && r.height > 0; };
/* The shared layout timing (MOTION.layout); a change arriving mid-glide starts from where things are drawn. */
let flipTl = null;
function flipAround(change, { root = $("#view"), enter = true } = {}) {
  if (RM) return change();
  const before = $$("[data-flip-id]", root).filter(near);
  const st = Flip.getState(before);
  flipTl?.kill();
  change();
  const after = $$("[data-flip-id]", root).filter(near);
  flipTl = Flip.from(st, {
    targets: after, duration: MOTION.layout, ease: MOTION.ease, absolute: false, simple: true, prune: true,
    onEnter: enter ? (els) => gsap.fromTo(els, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: MOTION.layout, ease: MOTION.ease, stagger: { amount: Math.min(0.12, els.length * 0.03), ease: "power2.out" }, clearProps: "opacity,transform" }) : undefined,
  });
}
/* Text being typed survives a redraw: the prompt, and any feedback being written. */
function keepInputs() {
  const kept = [];
  const active = document.activeElement;
  const mj = $("#mj-in");
  if (mj?.value) kept.push({ sel: "#mj-in", value: mj.value, focus: active === mj, s: mj.selectionStart, e: mj.selectionEnd });
  for (const p of $$(".mj-fb[data-open]")) {
    const row = p.closest("[data-flip-id]"), t = $("textarea", p);
    kept.push({ sel: `[data-flip-id="${row.dataset.flipId}"] .mj-fb textarea`, value: t.value, focus: active === t, s: t.selectionStart, e: t.selectionEnd, panel: true });
  }
  return () => {
    for (const k of kept) {
      const t = $(k.sel);
      if (!t) continue;
      t.value = k.value;
      if (k.panel) fbOpen(t.closest(".mj-row"), true);
      if (t.id === "mj-in") grow(t);
      if (k.focus) { t.focus({ preventScroll: true }); t.setSelectionRange(k.s, k.e); }
    }
  };
}
/* Redraw the list in place (a run finished, an undo came back) with every row gliding, not jumping. */
function jobsRedraw() {
  flipAround(() => draw(true, true));
}

/* ---------- Arrival: the composer is simply there; the carousels in view rise as one wave, the rest as they scroll in ----------
   The wave's gaps shrink as it goes (eased stagger, capped at ~0.24s), so it reads as one gesture, not a queue. */
const WAVE = (n) => ({ amount: Math.min(0.24, n * 0.06), ease: "power2.out" });
function jobsEnter(v) {
  if (RM) return;
  const head = $$(".mj-bar, .mj-under, .mj-sum", v);
  const items = $$("#mj-pending > *, .mj-day, .mj-row[data-job]", v);
  const shown = items.filter((el) => el.getBoundingClientRect().top < innerHeight);
  const later = items.filter((el) => !shown.includes(el));
  gsap.from(head, { opacity: 0, duration: 0.35, ease: "power1.out", clearProps: "opacity" });
  gsap.from(shown, { opacity: 0, y: 10, duration: 0.45, ease: "expo.out", stagger: WAVE(shown.length), clearProps: "opacity,transform" });
  if (!later.length) return;
  gsap.set(later, { opacity: 0, y: 10 });
  ScrollTrigger.batch(later, {
    start: "top bottom", once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: WAVE(els.length), overwrite: true, clearProps: "opacity,transform" }),
  });
}

/* ---------- A slide arriving while Stanley writes: it settles into place as its picture fades up ---------- */
function slideArrived(fig) {
  if (RM) return;
  gsap.fromTo(fig, { scale: 0.965 }, { scale: 1, duration: 0.45, ease: "expo.out", clearProps: "transform" });
}
function slideAdded(fig) {
  if (RM) return;
  gsap.from(fig, { opacity: 0, x: 12, duration: 0.35, ease: "expo.out", clearProps: "opacity,transform" });
}

/* ---------- Toast: one line at the bottom, with an action (Undo); it waits while the pointer is on it ---------- */
const toastState = { timer: 0, onAction: null, left: 0, started: 0 };
function toast(text, action, onAction, ms = 8000) {
  let el = $("#toast");
  if (!el) {
    document.body.insertAdjacentHTML("beforeend", `<div id="toast" role="status" aria-live="polite"><span></span><button type="button"></button></div>`);
    el = $("#toast");
    el.addEventListener("mouseenter", () => { clearTimeout(toastState.timer); toastState.left -= Date.now() - toastState.started; });
    el.addEventListener("mouseleave", () => toastArm(Math.max(1500, toastState.left)));
    $("button", el).addEventListener("click", () => { const f = toastState.onAction; toastHide(); f?.(); });
  }
  $("span", el).textContent = text;
  const b = $("button", el);
  b.textContent = action || "";
  b.hidden = !action;
  toastState.onAction = onAction || null;
  const fresh = !el.classList.contains("on");
  el.classList.add("on");
  gsap.killTweensOf(el);
  if (fresh) gsap.fromTo(el, { opacity: 0, y: 18, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: T(0.4), ease: "expo.out" });
  else gsap.fromTo(el, { scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: T(0.35), ease: "expo.out" });
  toastArm(ms);
}
function toastArm(ms) {
  clearTimeout(toastState.timer);
  toastState.left = ms;
  toastState.started = Date.now();
  toastState.timer = setTimeout(toastHide, ms);
}
function toastHide() {
  const el = $("#toast");
  clearTimeout(toastState.timer);
  toastState.onAction = null;
  if (!el?.classList.contains("on")) return;
  gsap.killTweensOf(el);
  gsap.to(el, { opacity: 0, y: 10, scale: 0.98, duration: T(0.22), ease: "power2.in", onComplete: () => el.classList.remove("on") });
}

/* ---------- Remove: the row lifts out, the rows under it close the gap, and Undo puts it back ---------- */
const short = (s, n = 42) => { const t = cap1(s).replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
/* A day's heading goes when its last row does. */
function emptyHead(row) {
  let h = row.previousElementSibling;
  while (h && !h.matches(".mj-day")) h = h.previousElementSibling;
  if (!h) return null;
  for (let n = h.nextElementSibling; n && !n.matches(".mj-day"); n = n.nextElementSibling) if (n.style.display !== "none" && n !== row) return null;
  return h;
}
function hideRow(row) {
  const head = emptyHead(row);
  const out = () => {
    flipAround(() => { row.style.display = "none"; if (head) head.style.display = "none"; }, { root: row.parentElement, enter: false });
  };
  if (RM) return out();
  gsap.killTweensOf(row);
  gsap.to([row, head].filter(Boolean), { opacity: 0, scale: 0.985, duration: 0.22, ease: "power2.in", transformOrigin: "50% 30%", onComplete: out });
}
function showRow(row) {
  if (!row.isConnected) return jobsRedraw();
  let head = row.previousElementSibling;
  while (head && !head.matches(".mj-day")) head = head.previousElementSibling;
  flipAround(() => { row.style.display = ""; if (head) head.style.display = ""; }, { root: row.parentElement, enter: false });
  if (RM) return gsap.set([row, head].filter(Boolean), { clearProps: "opacity,transform" });
  gsap.fromTo([row, head].filter(Boolean), { opacity: 0, scale: 0.985 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out", delay: 0.06, clearProps: "opacity,transform" });
}
async function removeJob(row, j) {
  const key = jobKey(j);
  hideRow(row);
  const undo = async () => {
    showRow(row);
    if (!(await postJob(key, { action: "restore" }))) { hideRow(row); toast("Couldn't bring it back. Try again."); }
  };
  toast(`Removed “${short(j.prompt)}”`, "Undo", undo);
  if (!(await postJob(key, { action: "remove" }))) {
    showRow(row);
    toast("Couldn't remove it. Try again.");
  }
}

/* ---------- Feedback: a field that unfolds under the prompt, and the notes kept on the card ---------- */
const NOTE_X = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const NOTE_AV = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.25A1.25 1.25 0 0 1 4.25 3h7.5A1.25 1.25 0 0 1 13 4.25v5.5A1.25 1.25 0 0 1 11.75 11H7.5L5 13v-2h-.75A1.25 1.25 0 0 1 3 9.75z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
/* A note reads as a comment: a small mark, then "Note" and when (receding), then the words in ink. Notes carry no author, so the mark is a glyph, not initials. */
const noteLi = (f) => `<li data-at="${esc(f.at)}"><span class="mj-note-av">${NOTE_AV}</span><div class="mj-note-b"><span class="mj-note-m"><b>Note</b><time datetime="${esc(f.at)}">${esc(ago(f.at))}</time><button type="button" class="mj-note-x" data-act="unfeedback" aria-label="Delete this note" title="Delete">${NOTE_X}</button></span><p>${esc(f.text)}</p></div></li>`;
/* ---------- The script review: each slide after the cover, read before the carousel shipped ----------
   ovid-next's final judge says, for every slide after the cover, whether it ties back to the cover's main
   point and whether it follows from the slide before (run.json `review`; `gate.cut` is what the gate took
   out). Read when the row comes near the screen; a run made before the review shows nothing. */
const reviews = {};
const reviewSlot = (j) => (j.carousel ? `<div class="mj-rv" data-rv></div>` : "");
const rvMark = (ok) => `<i class="mj-rv-m ${ok ? "ok" : "no"}" aria-hidden="true"></i>`;
function reviewHtml(run) {
  const rv = run?.review;
  if (!rv?.slides?.length) return "";
  const bad = rv.slides.filter((v) => !v.tiesBack || !v.follows);
  const cut = run.gate?.cut || [];
  const head = bad.length ? `${bad.length === 1 ? "Slide" : "Slides"} ${bad.map((v) => v.slide).join(", ")} ${bad.length === 1 ? "drifts" : "drift"}` : "Every slide ties back and follows";
  const rows = rv.slides.map((v) => {
    const ok = v.tiesBack && v.follows;
    const says = ok ? "" : [!v.tiesBack && "doesn’t tie back to the cover", !v.follows && "doesn’t follow from the slide before"].filter(Boolean).join(", ");
    return `<li class="${ok ? "ok" : "no"}">${rvMark(ok)}<b>Slide ${v.slide}</b><span>${says ? `${esc(says)}. ` : ""}${esc(v.reason || "")}</span></li>`;
  }).join("");
  return `<details class="mj-rv-d"><summary>${rvMark(!bad.length)}<span>Script review · ${esc(head)}${cut.length ? ` · cut ${cut.length === 1 ? "slide" : "slides"} ${esc(cut.join(", "))} of the draft` : ""}</span></summary><ol>${rows}</ol></details>`;
}
function loadReview(row, j) {
  const slot = $("[data-rv]", row);
  if (!slot) return;
  const k = jobKey(j);
  (reviews[k] ??= getJson(`${j.handle}/gens/${j.id}/run.json`).catch(() => null)).then((run) => {
    if (slot.isConnected) slot.innerHTML = reviewHtml(run);
  });
}
const notesHtml = (j) => `<ul class="mj-notes">${(j.feedback || []).map(noteLi).join("")}</ul>`;
const fbHtml = () => `<div class="mj-fb" hidden><textarea class="mj-fb-in" rows="2" maxlength="2000" placeholder="What would make this one better?" aria-label="Feedback"></textarea>
  <div class="mj-fb-foot"><span class="mj-fb-hint">↵ to save</span><button type="button" class="mj-fb-b" data-act="fb-cancel">Cancel</button><button type="button" class="mj-fb-b go" data-act="fb-save">Save</button></div></div>`;
function fbOpen(row, instant) {
  const p = $(".mj-fb", row), btn = $('[data-act="feedback"]', row);
  if (!p || p.dataset.open) return $("textarea", p)?.focus({ preventScroll: true });
  p.hidden = false;
  p.dataset.open = "1";
  btn?.classList.add("on");
  btn?.setAttribute("aria-expanded", "true");
  gsap.killTweensOf(p);
  if (!instant && !RM) gsap.fromTo(p, { height: 0, opacity: 0, y: -6 }, { height: "auto", opacity: 1, y: 0, duration: 0.3, ease: "expo.out", clearProps: "height,opacity,transform" });
  if (!instant) $("textarea", p).focus({ preventScroll: true });
}
function fbClose(row) {
  const p = $(".mj-fb", row), btn = $('[data-act="feedback"]', row);
  if (!p?.dataset.open) return;
  delete p.dataset.open;
  btn?.classList.remove("on");
  btn?.setAttribute("aria-expanded", "false");
  gsap.killTweensOf(p);
  const done = () => { p.hidden = true; gsap.set(p, { clearProps: "all" }); };
  if (RM) return done();
  gsap.to(p, { height: 0, opacity: 0, y: -4, duration: 0.22, ease: "power3.inOut", onComplete: done });
}
function noteIn(li) {
  if (RM) return;
  gsap.fromTo(li, { height: 0, opacity: 0, y: -4 }, { height: "auto", opacity: 1, y: 0, duration: 0.3, ease: "expo.out", clearProps: "height,opacity,transform" });
}
function noteOut(li, done) {
  if (RM) return done();
  gsap.to(li, { height: 0, opacity: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, duration: 0.22, ease: "power3.inOut", onComplete: done });
}
async function saveFeedback(row, j) {
  const t = $(".mj-fb textarea", row), text = t.value.trim();
  if (!text) return t.focus();
  const list = $(".mj-notes", row);
  // The note shows at once; the server's copy (with its time) replaces it when it answers.
  const draft = { text, at: new Date().toISOString() };
  list.insertAdjacentHTML("beforeend", noteLi(draft));
  const li = list.lastElementChild;
  li.classList.add("saving");
  noteIn(li);
  t.value = "";
  fbClose(row);
  const entry = await postJob(jobKey(j), { action: "feedback", text });
  if (!entry) {
    noteOut(li, () => li.remove());
    t.value = text;
    fbOpen(row);
    return toast("Couldn't save that note. Try again.");
  }
  const saved = entry.feedback?.at(-1);
  if (saved) li.dataset.at = saved.at;
  li.classList.remove("saving");
}
async function dropNote(row, j, li) {
  const at = li.dataset.at;
  noteOut(li, () => (li.style.display = "none"));
  if (await postJob(jobKey(j), { action: "unfeedback", at })) return li.remove();
  li.style.display = "";
  gsap.set(li, { clearProps: "all" });
  noteIn(li);
  toast("Couldn't delete that note.");
}

document.addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]");
  const row = act?.closest(".mj-row[data-job]");
  if (!row) return;
  const j = jobOf(row.dataset.h, row.dataset.job);
  if (!j) return;
  const a = act.dataset.act;
  if (a === "remove") return removeJob(row, j);
  if (a === "feedback") return $(".mj-fb", row).dataset.open ? fbClose(row) : fbOpen(row);
  if (a === "fb-cancel") return fbClose(row);
  if (a === "fb-save") return saveFeedback(row, j);
  if (a === "unfeedback") return dropNote(row, j, act.closest("li"));
});
document.addEventListener("keydown", (e) => {
  const t = e.target.closest?.(".mj-fb-in");
  if (!t) return;
  const row = t.closest(".mj-row");
  if (e.key === "Escape") { e.stopPropagation(); fbClose(row); return $('[data-act="feedback"]', row)?.focus({ preventScroll: true }); }
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveFeedback(row, jobOf(row.dataset.h, row.dataset.job)); }
});

/* ---------- The editor grows out of the slide that opened it, and goes back into it ---------- */
const cxParts = (el) => ({ stage: $(".cx-stage", el), side: $(".cx-side", el), rest: $$(".cx-strip, .cx-x", el) });
/* Where a slide sits on screen, if it is in view. */
const onScreen = (fig) => { if (!fig?.isConnected) return null; const r = fig.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
function cxIn(el, from) {
  const { stage, side, rest } = cxParts(el);
  gsap.killTweensOf([el, stage, side, ...rest]);
  gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: T(0.24), ease: "power2.out" });
  if (RM) return;
  const a = onScreen(from), b = stage.getBoundingClientRect();
  if (a && b.width) gsap.fromTo(stage, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: "0 0" }, { x: 0, y: 0, scale: 1, duration: 0.5, ease: "expo.out", clearProps: "transform" });
  else gsap.fromTo(stage, { scale: 0.96, y: 10 }, { scale: 1, y: 0, duration: 0.5, ease: "expo.out", clearProps: "transform" });
  gsap.fromTo(side, { x: 28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "expo.out", delay: 0.05, clearProps: "transform,opacity" });
  gsap.fromTo(rest, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "expo.out", delay: 0.08, stagger: 0.03, clearProps: "transform,opacity" });
}
function cxOut(el, to, done) {
  const { stage, side, rest } = cxParts(el);
  gsap.killTweensOf([el, stage, side, ...rest]);
  const finish = () => { gsap.set([el, stage, side, ...rest], { clearProps: "opacity,transform" }); done(); };
  if (RM) return finish();
  const a = onScreen(to), b = stage.getBoundingClientRect();
  gsap.to(side, { x: 18, opacity: 0, duration: 0.2, ease: "power2.in" });
  gsap.to(rest, { opacity: 0, duration: 0.15, ease: "power2.in" });
  if (a && b.width) {
    gsap.to(stage, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: "0 0", duration: 0.36, ease: "expo.inOut" });
    gsap.to(el, { opacity: 0, duration: 0.36, ease: "power4.in", onComplete: finish });
  } else {
    gsap.to(stage, { scale: 0.97, duration: 0.2, ease: "power2.in" });
    gsap.to(el, { opacity: 0, duration: 0.2, ease: "power2.in", onComplete: finish });
  }
}
