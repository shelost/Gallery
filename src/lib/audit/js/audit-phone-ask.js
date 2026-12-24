/* ---------- Ask Stanley on a phone (audit-phone.js) ----------
   The editor's own chat (the ovid engine's SlideChat, mounted by the action box) does the work: it reads style
   asks itself, hands wording asks to the page (audit-chat.js cxRewrite), puts each change on the carousel with
   its own Undo, and keeps the thread. On a phone its panel stays out of sight; Ask turns the row and the tool bar
   into a field for it: what is typed goes into the chat's own box and its Send is pressed, and the chat's answer
   shows in the row with its Undo. With the keyboard up, the field sits on top of it, the answer just above, and
   the slide shrinks, whole, into the room left above them. Ask is there only where the editor has a chat.

   The field is the page's own (not the chat's), so nothing re-renders under a Korean (or any IME) composition,
   and it is 17px, so Safari doesn't zoom in on it. */
Object.assign(PH_ICON, {
  ask: `<path d="M12 3.5l1.6 4.2 4.4 1.3-4.4 1.3L12 14.5l-1.6-4.2L6 9l4.4-1.3z"/><path d="M18.5 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/><path d="M6 15.5l.5 1.3 1.3.5-1.3.5L6 19.1l-.5-1.3-1.3-.5 1.3-.5z"/>`,
  aback: `<path d="m14.5 6-6 6 6 6"/>`,
  send: `<path d="M12 19V5M6 11l6-6 6 6"/>`,
  stop: `<rect x="7" y="7" width="10" height="10" rx="2"/>`,
});
const phAskChrome = () => `<div class="ph-asked" role="status" aria-live="polite"></div>
  <form class="ph-askbar" aria-label="Ask Stanley">
    <button type="button" class="ph-btn" data-ph="aback" aria-label="Back">${phSvg("aback")}</button>
    <textarea class="ph-askfield" rows="1" enterkeyhint="send" aria-label="Message Stanley" placeholder="Ask Stanley to change this slide"></textarea>
    <button type="submit" class="ph-btn ph-send" aria-label="Send" disabled>${phSvg("send")}</button>
  </form>`;

/* The editor's chat, out of sight on a phone. */
const phChat = () => ph.el && $('.cx-ed [data-component="slide-chat"]', ph.el);
const phChatLines = () => {
  const c = phChat();
  return c ? $$(".sc-thread > .sc-line:not(.is-intro)", c) : [];
};
/* The chat's answer to the last ask made here: the newest of Stanley's lines that weren't there when Ask opened. */
const phAskLast = () => ph.ask && [...phChatLines()].reverse().find((l) => l.classList.contains("is-stanley") && !ph.ask.seen.has(l));
/* Ask is offered where there's a chat to ask; and not in the grid, where no slide is open to change. */
function phAskSync() {
  if (!ph.el) return;
  const can = !!phChat();
  ph.el.classList.toggle("ph-can-ask", can);
  if (ph.ask && (!can || phGrid())) phAskOpen(false);
  else if (ph.ask) phAskDraw();
}

function phAskOpen(on) {
  const el = ph.el;
  if (!el || on === !!ph.ask) return;
  const field = $(".ph-askfield", el);
  if (on) {
    if (!phChat() || phGrid()) return;
    ph.ask = { seen: new WeakSet(phChatLines()) };
    el.classList.add("ph-ask");
    phAskDraw();
    // Focus from the tap itself, so the keyboard comes up (iPhone only opens it for a focus a tap made).
    field.focus({ preventScroll: true });
    phAskLay();
    return;
  }
  ph.ask = null;
  el.classList.remove("ph-ask", "ph-ask-kb");
  if (document.activeElement?.closest?.(".ph-askbar, .ph-asked")) document.activeElement.blur();
  phAskUnscale();
}
/* What the row shows: the answer to the last ask, with its Undo; before any, what the chat suggests. */
function phAskDraw() {
  const el = ph.el, a = ph.ask, row = el && $(".ph-asked", el);
  if (!row || !a) return;
  const chat = phChat(), box = chat && $(".sc-field textarea", chat);
  const field = $(".ph-askfield", el);
  if (box?.placeholder && field.placeholder !== box.placeholder) field.placeholder = box.placeholder;
  const busy = !!(chat && $(".sc-send.is-stop", chat));
  const send = $(".ph-send", el);
  if (send.getAttribute("aria-label") !== (busy ? "Stop" : "Send")) {
    send.innerHTML = phSvg(busy ? "stop" : "send");
    send.setAttribute("aria-label", busy ? "Stop" : "Send");
  }
  send.disabled = !busy && !field.value.trim();
  const last = phAskLast();
  let html;
  if (last) {
    const said = $(":scope > p", last)?.textContent.trim() || "";
    const note = $(".sc-note", last)?.textContent.trim();
    const undo = $(".sc-undo", last), retry = $(".sc-retry", last);
    const working = last.classList.contains("is-working");
    html = `<p class="ph-said${working ? " working" : ""}">${esc(said)}${working ? "…" : ""}${note ? ` <span>${esc(note)}</span>` : ""}</p>`
      + (undo ? `<button type="button" class="ph-chip" data-ph="aundo">${undo.classList.contains("is-undone") ? "Redo" : "Undo"}</button>` : "")
      + (retry ? `<button type="button" class="ph-chip" data-ph="aretry">Try again</button>` : "");
  } else {
    const tips = chat ? $$(".sc-suggestion", chat).map((b) => b.textContent.trim()) : [];
    html = tips.length
      ? tips.map((t, i) => `<button type="button" class="ph-chip" data-ph="atip" data-i="${i}">${esc(t)}</button>`).join("")
      : `<p class="ph-said ph-hint">${esc(field.placeholder)}</p>`;
  }
  if (row.dataset.html !== html) {
    row.dataset.html = html;
    row.innerHTML = html;
  }
}

/* Into the chat's own box, then its Send: the chat does the rest. */
async function phAskSend() {
  const el = ph.el, chat = phChat(), field = el && $(".ph-askfield", el);
  if (!chat || !field) return;
  const stop = $(".sc-send.is-stop", chat);
  if (stop) return stop.click();
  const text = field.value.trim(), box = $(".sc-field textarea", chat);
  if (!text || !box) return;
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(box, text);
  box.dispatchEvent(new Event("input", { bubbles: true }));
  field.value = ""; // cleared now, so nothing typed while the chat takes it is lost
  phAskGrow(field);
  await phFrames(1);
  const send = $(".sc-send:not(.is-stop)", chat);
  if (send && !send.disabled) send.click();
  else if (!field.value) {
    field.value = text; // the chat didn't take it: the words stay
    phAskGrow(field);
  }
  phAskDraw();
}
function phAskAct(a, b) {
  const chat = phChat();
  if (a === "ask") return phAskOpen(!ph.ask);
  if (a === "aback") return phAskOpen(false);
  if (!chat) return;
  if (a === "atip") return $$(".sc-suggestion", chat)[Number(b?.dataset.i)]?.click();
  const last = phAskLast();
  if (a === "aundo") return $(".sc-undo", last)?.click();
  if (a === "aretry") {
    $(".sc-retry", last)?.click(); // the chat puts the ask back in its box
    phFrames(2).then(() => {
      const box = $(".sc-field textarea", chat), field = ph.el && $(".ph-askfield", ph.el);
      if (box?.value && field) {
        field.value = box.value;
        phAskGrow(field);
        field.focus({ preventScroll: true });
        phAskDraw();
      }
    });
  }
}
/* The field grows a line at a time, up to three. */
function phAskGrow(f) {
  f.style.height = "auto";
  const h = f.value ? Math.min(Math.max(44, f.scrollHeight), 3 * 22 + 16) : 44; // empty: one line, however long the placeholder
  f.style.height = `${h}px`;
  // The answer above moves up with it, and so (with the keyboard up) does the room for the slide.
  const grow = h - 44;
  if (ph.el && ph.el.style.getPropertyValue("--ph-ask-grow") !== `${grow}px`) {
    ph.el.style.setProperty("--ph-ask-grow", `${grow}px`);
    phAskLay();
  }
}

/* ---------- Where things go with the keyboard up ---------- */
function phAskLay() {
  const el = ph.el;
  if (!el || !ph.ask) return;
  const seen = phSeen();
  const up = el.clientHeight - seen.bottom >= PH_KB_MIN;
  el.classList.toggle("ph-ask-kb", up);
  const set = (k, v) => el.style.setProperty(k, `${Math.round(v)}px`);
  set("--ph-seen-top", seen.top);
  if (!up) return phAskUnscale();
  const grow = parseFloat(el.style.getPropertyValue("--ph-ask-grow")) || 0;
  const barY = seen.bottom - PHL.tools, rowY = barY - PHL.row - grow;
  set("--ph-ask-bar-y", barY);
  set("--ph-ask-row-y", rowY);
  // The slide, whole, between the top bar and the answer: shrunk around its own top middle, then moved there.
  const t = ph.target, hr = phoneRatio(cx.d?.aspectRatio);
  if (!t) return;
  const k = phoneLayoutKeyboard({ vw: el.clientWidth, vh: el.clientHeight, top: phSafe(el).top + seen.top, hr, kb: el.clientHeight - rowY - PHL.row }).slide;
  const hold = $(".piece-stage > .deck-hold", el);
  if (!hold) return;
  // Its top middle, in the hold's own box, read with the hold's transform off for a moment (no transition runs:
  // its styles end exactly as they were).
  const st = hold.style;
  st.transition = "none";
  st.scale = "1";
  st.translate = "0 0";
  const h = hold.getBoundingClientRect();
  st.scale = st.translate = "";
  void hold.offsetWidth;
  st.transition = "";
  el.style.setProperty("--ph-ask-ox", `${t.x + t.w / 2 - h.left}px`);
  el.style.setProperty("--ph-ask-oy", `${t.y - h.top}px`);
  el.style.setProperty("--ph-ask-s", String(Math.min(1, k.w / t.w)));
  set("--ph-ask-y", k.y - t.y);
}
function phAskUnscale() {
  const el = ph.el;
  if (!el) return;
  el.style.setProperty("--ph-ask-s", "1");
  el.style.setProperty("--ph-ask-y", "0px");
}

function phAskListen(el) {
  el.addEventListener("submit", (e) => {
    if (!e.target.closest(".ph-askbar")) return;
    e.preventDefault();
    phAskSend();
  });
  el.addEventListener("input", (e) => {
    if (!e.target.classList?.contains("ph-askfield")) return;
    phAskGrow(e.target);
    if (!ph.ask) return;
    $(".ph-send", el).disabled = !e.target.value.trim() && !$(".sc-send.is-stop", phChat() || el);
  });
  el.addEventListener("keydown", (e) => {
    if (!e.target.classList?.contains("ph-askfield")) return;
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      if (!$(".sc-send.is-stop", phChat() || el)) phAskSend(); // while Stanley answers, Enter doesn't stop him (Stop does)
    }
    if (e.key === "Escape") {
      e.stopPropagation(); // the page's own Escape would close the carousel
      phAskOpen(false);
    }
  });
  // The row's buttons and Send never take the focus from the field (the keyboard stays up).
  el.addEventListener("pointerdown", (e) => {
    if (ph.ask && e.target.closest(".ph-asked button, .ph-send") && document.activeElement?.classList.contains("ph-askfield")) e.preventDefault();
  });
  // The chat answering (or its box changing): the row follows.
  let queued = false;
  new MutationObserver((list) => {
    if (!ph.el || queued || !list.some((m) => (m.target.nodeType === 3 ? m.target.parentElement : m.target)?.closest?.('[data-component="slide-chat"]'))) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; phAskSync(); });
  }).observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "disabled", "placeholder"] });
}
if (window.visualViewport) {
  for (const t of ["resize", "scroll"]) visualViewport.addEventListener(t, () => ph.ask && requestAnimationFrame(phAskLay));
}
