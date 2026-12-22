/* Create's creator picker: a button with the creator's avatar and name that opens a listbox of every sandbox
   creator. It stands in for a native <select> and keeps one's contract: the chosen handle is the value of
   #mj-h, which the prompt form sends. Arrows, Home and End move, Enter or Space picks, Escape and Tab close,
   and typing jumps to the name that starts that way. Styles in audit-picker.css. */
const cp = { list: [], active: -1, typed: "", typedAt: 0 };

/* The picker's markup, for the composer to place where its select was. */
function creatorPicker(pick, list) {
  cp.list = list;
  const opt = (h) => `<li role="option" id="cp-o-${fid(h)}" class="cp-o" data-h="${esc(h)}" aria-selected="${h === pick}"><span class="cp-av">${avatarImg(h)}</span><span class="cp-n">${esc(nameOf(h))}</span><svg class="cp-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></li>`;
  return thumbify(`<div class="cp">
    <input type="hidden" id="mj-h" value="${esc(pick)}">
    <button type="button" class="cp-trig" id="cp-trig" aria-haspopup="listbox" aria-expanded="false" aria-controls="cp-list" aria-label="Creator: ${esc(nameOf(pick))}"><span class="cp-av">${avatarImg(pick)}</span><span class="cp-n">${esc(nameOf(pick))}</span><svg class="cp-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="cp-pop"><ul class="cp-list" id="cp-list" role="listbox" tabindex="-1" aria-label="Creator">${list.map(opt).join("")}</ul></div>
  </div>`);
}

/* The series a carousel is written in: theirs from series.json, or the engine's own pick from the prompt
   ("Any series"). The value of #mj-ser goes with the prompt. Their own creator page starts on the series
   it is showing. */
function seriesPick(h) {
  const list = (state.series?.[h] || []).filter((s) => s.id && s.id !== "other");
  if (!list.length) return `<select id="mj-ser" class="mj-ser" hidden aria-label="Series"><option value=""></option></select>`;
  const on = list.some((s) => s.id === state.ser?.[h]) ? state.ser[h] : "";
  return `<select id="mj-ser" class="mj-ser" aria-label="Series"><option value="">Any series</option>${list.map((s) => `<option value="${esc(s.id)}"${s.id === on ? " selected" : ""}>${esc(s.name)}</option>`).join("")}</select>`;
}

const cpEls = () => ({ root: $(".cp"), trig: $("#cp-trig"), list: $("#cp-list"), opts: $$("#cp-list .cp-o") });
const cpOpen = () => !!$(".cp.open");

function cpSetActive(i, scroll = true) {
  const { list, opts } = cpEls();
  if (!opts.length) return;
  cp.active = Math.max(0, Math.min(opts.length - 1, i));
  opts.forEach((o, k) => o.classList.toggle("active", k === cp.active));
  list.setAttribute("aria-activedescendant", opts[cp.active].id);
  if (scroll) opts[cp.active].scrollIntoView({ block: "nearest" });
}

function cpShow(at) {
  const { root, trig, list, opts } = cpEls();
  if (!root || cpOpen()) return;
  const pop = $(".cp-pop", root);
  // It grows out of the trigger: the origin sits under the trigger's middle, and it never runs off the bottom.
  const t = trig.getBoundingClientRect(), r = root.getBoundingClientRect();
  pop.style.transformOrigin = `${Math.round(t.left - r.left + t.width / 2)}px 0`;
  list.style.maxHeight = `${Math.max(160, Math.min(380, innerHeight - t.bottom - 24))}px`;
  root.classList.add("open");
  trig.setAttribute("aria-expanded", "true");
  const sel = opts.findIndex((o) => o.getAttribute("aria-selected") === "true");
  cpSetActive(at ?? Math.max(0, sel), false);
  // The chosen creator sits in view as it opens, without the list scrolling while it grows.
  const o = opts[cp.active];
  if (o) list.scrollTop = Math.max(0, o.offsetTop - list.clientHeight / 2 + o.offsetHeight / 2);
  list.focus({ preventScroll: true });
}

function cpHide(refocus = true) {
  const { root, trig } = cpEls();
  if (!root?.classList.contains("open")) return;
  root.classList.remove("open");
  trig.setAttribute("aria-expanded", "false");
  if (refocus) trig.focus({ preventScroll: true });
}

function cpPick(h) {
  const { root, trig, opts } = cpEls();
  if (!root || !h) return;
  $("#mj-h").value = h;
  state.jobsFor = h;
  opts.forEach((o) => o.setAttribute("aria-selected", String(o.dataset.h === h)));
  $(".cp-av", trig).innerHTML = thumbify(avatarImg(h));
  $(".cp-n", trig).textContent = nameOf(h);
  trig.setAttribute("aria-label", `Creator: ${nameOf(h)}`);
  $("#mj-ser")?.insertAdjacentHTML("afterend", seriesPick(h));
  $("#mj-ser")?.remove();
  ideasFor(h);
  cpHide();
}

/* Typing jumps to the next name that starts with what was typed; a pause starts a new search. */
function cpType(ch) {
  const now = Date.now();
  cp.typed = now - cp.typedAt > 700 || !cp.typed ? ch : cp.typed + ch;
  cp.typedAt = now;
  const { opts } = cpEls();
  const q = cp.typed.toLowerCase(), names = opts.map((o) => $(".cp-n", o).textContent.toLowerCase());
  // A repeated letter steps through the names with that letter; a longer search stays on its match.
  const from = q.length === 1 ? cp.active + 1 : cp.active;
  for (let k = 0; k < names.length; k++) {
    const i = (from + k) % names.length;
    if (names[i].startsWith(q) || names[i].replace(/^@/, "").startsWith(q)) return i;
  }
  return -1;
}

document.addEventListener("click", (e) => {
  const trig = e.target.closest("#cp-trig");
  if (trig) return cpOpen() ? cpHide() : cpShow();
  const o = e.target.closest(".cp-o");
  if (o) return cpPick(o.dataset.h);
  if (cpOpen() && !e.target.closest(".cp")) cpHide(false);
});
document.addEventListener("pointermove", (e) => {
  const o = e.target.closest?.(".cp-o");
  if (!o || !cpOpen()) return;
  const i = cpEls().opts.indexOf(o);
  if (i !== cp.active) cpSetActive(i, false);
});
document.addEventListener("keydown", (e) => {
  const onTrig = e.target.id === "cp-trig", onList = e.target.id === "cp-list";
  if (!onTrig && !onList) return;
  const { opts } = cpEls(), n = opts.length, k = e.key;
  const printable = k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && k !== " ";
  if (onTrig) {
    if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
      e.preventDefault();
      return cpShow();
    }
    if (printable) {
      e.preventDefault();
      cpShow();
      const i = cpType(k);
      if (i >= 0) cpSetActive(i);
    }
    return;
  }
  if (k === "Escape") { e.preventDefault(); e.stopPropagation(); return cpHide(); }
  if (k === "Tab") return cpHide(false);
  if (k === "Enter" || k === " ") { e.preventDefault(); return cpPick(opts[cp.active]?.dataset.h); }
  const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }[k];
  if (step || k === "Home" || k === "End") cp.typed = ""; // moving starts the next search afresh
  if (step) { e.preventDefault(); return cpSetActive(cp.active + step); }
  if (k === "Home") { e.preventDefault(); return cpSetActive(0); }
  if (k === "End") { e.preventDefault(); return cpSetActive(n - 1); }
  if (printable) {
    e.preventDefault();
    const i = cpType(k);
    if (i >= 0) cpSetActive(i);
  }
}, true);
