/* The Studio (/slides/internal/studio): type a prompt, and the carousel it makes appears in the feed below, slide by slide,
   as on Midjourney. A slide opens the carousel full screen in the shared carousel editor (the ovid engine's action
   box, audit-editor.js, the same one Create uses), where its words can be changed; Download saves its slides.
   It stands alone: studio.html loads it with no sidebar for visitors without the password, and the /slides/internal app
   mounts it as one of its pages (CarouselStudio.mount) for people with it. It uses nothing of the app's, and the
   server answers it with this visitor's own carousels only (/audit/studio). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* The renderer, the editor and the zip library are the app's own files, kept under the app's names so a page that
     has loaded one already doesn't load it again. */
  const RENDER = () => (window.__auditRender ??= import("/audit/js/audit-render.js"));
  /* Slides are drawn with the editor's own renderer, as on Create (DRAW in audit-sandbox.js): the renderer alone
     (audit-editor-draw.js), else the whole editor bundle, the older copy only if neither loads. */
  const drawWith = (m) => (typeof m?.renderSlide === "function" ? m : null);
  const DRAW = () => (window.__auditDraw ??= import("/audit/js/audit-editor-draw.js").then(drawWith, () => null)
    .then((m) => m || import("/audit/js/audit-editor.js").then(drawWith, () => null))
    .then((m) => m || (window.__auditDraw = null, RENDER())));
  const EDITOR = () => (window.__auditEditor ??= Promise.all([
    import("/audit/js/audit-editor.js"),
    new Promise((ok) => {
      const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/audit/js/audit-editor.css" });
      l.onload = l.onerror = ok;
      document.head.append(l);
    }),
  ]).then(([m]) => m, (e) => { window.__auditEditor = null; throw e; }));
  const FFLATE = () => (window.__fflate ??= new Promise((ok, no) => {
    if (window.fflate) return ok(window.fflate);
    const fail = () => { window.__fflate = null; no(new Error("The zip library didn't load")); };
    document.head.append(Object.assign(document.createElement("script"), { src: "/audit/js/fflate.min.js", onload: () => (window.fflate ? ok(window.fflate) : fail()), onerror: fail }));
  }));

  const API = "/audit/studio";
  const PENDING = new Set(["queued", "running", "waiting", "unknown"]);
  const EXAMPLES = [
    "5 things I wish I knew before opening a bakery",
    "How to plan a week of meals in 20 minutes",
    "Why your morning routine isn't working, and what to try instead",
  ];
  const ICON = {
    up: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.5v-11M5.5 9 10 4.5 14.5 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    download: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    more: `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.5" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="12.5" cy="8" r="1.3" fill="currentColor"/></svg>`,
  };
  const SLIDES = 6; // grey slides a carousel waits with: the usual length

  const st = { root: null, data: null, timer: 0, busy: false, drafts: new Map(), shots: new Map(), drawn: new Map(), view: null, note: "" };

  /* ---------- Talking to the server ---------- */
  async function load() {
    const r = await fetch(API, { cache: "no-store" }).catch(() => null);
    if (!r?.ok) throw new Error("load");
    return r.json();
  }
  const post = (body) => fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const fileUrl = (it, name) => `/audit/files/${it.handle}/gens/${it.id}/${name}`;

  /* A cloud draft comes with its words not yet placed: the editor's own placement runs here, as on Create. */
  async function placed(d) {
    if (!d?.slides || !d.cloud || d.cloud.placed) return d;
    const r = await RENDER();
    const out = await r.settle(d, d.cloud.place, d.cloud.subjects || []);
    return { ...out, cloud: { ...d.cloud, placed: true } };
  }
  async function draftOf(it, name = "carousel.json") {
    const key = `${it.id}/${name}`;
    if (name === "carousel.json" && st.drafts.has(key)) return st.drafts.get(key);
    const r = await fetch(fileUrl(it, name), { cache: "no-store" }).catch(() => null);
    const d = r?.ok ? await placed(await r.json().catch(() => null)) : null;
    if (d?.slides && name === "carousel.json") st.drafts.set(key, d);
    return d?.slides ? d : null;
  }

  /* ---------- Drawing slides: one at a time, in idle moments, the ones on screen first ---------- */
  const idle = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 150 }) : setTimeout(ok, 16)));
  const queue = [];
  let pumping = false;
  const small = (d, i) => {
    const sl = d.slides[i];
    if (!/^\/audit\/files\/[^?"]+\.(jpe?g|png|webp)$/i.test(sl?.photoUri || "")) return d;
    const slides = d.slides.slice();
    slides[i] = { ...sl, photoUri: `${sl.photoUri}?w=800` };
    return { ...d, slides };
  };
  function shot(d, i, width = 540) {
    const key = `${width}|${d.aspectRatio || ""}|${JSON.stringify(d.slides[i])}`;
    if (!st.shots.has(key)) {
      const p = new Promise((ok, no) => { queue.push({ d, i, width, ok, no }); pump(); });
      st.shots.set(key, p.then((b) => URL.createObjectURL(b), (e) => { st.shots.delete(key); throw e; }));
    }
    return st.shots.get(key);
  }
  async function pump() {
    if (pumping) return;
    pumping = true;
    try {
      while (queue.length) {
        await idle();
        const x = queue.shift();
        try { x.ok(await (await DRAW()).renderSlide(x.width < 1080 ? small(x.d, x.i) : x.d, x.i, x.width)); } catch (e) { x.no(e); }
      }
    } finally { pumping = false; }
  }

  /* ---------- The page ---------- */
  function shell(standalone) {
    return `<div class="st${standalone ? " alone" : ""}">
      <form class="st-box" novalidate>
        <label class="st-sr" for="st-q">Describe a carousel</label>
        <textarea id="st-q" rows="1" maxlength="280" placeholder="Describe a carousel" autocomplete="off" enterkeyhint="send"></textarea>
        <button class="st-go" type="submit" aria-label="Make carousel" title="Make carousel (Enter)">${ICON.up}</button>
      </form>
      <p class="st-meta" aria-live="polite"></p>
      <div class="st-feed"></div>
    </div>`;
  }

  const WHY = {
    closed: "The Studio isn't open yet.",
    held: "Making carousels opens soon. You can look around in the meantime.",
    "not-set-up": "The Studio is being set up. Come back in a little while.",
  };
  const REFUSED = {
    cooldown: "One moment: you can ask for another carousel in a few seconds.",
    "visitor-day": "That's all the carousels for today. You can make more tomorrow.",
    "address-day": "That's all the carousels for today from this network. You can make more tomorrow.",
    "day-total": "The Studio has made all its carousels for today. Come back tomorrow.",
    "visitor-busy": "Your other carousels are still being written. Try again when one finishes.",
    "visitor-hourly": "You've asked for a lot this hour. Try again in a little while.",
    "queue-full": "The Studio is busy right now. Try again in a minute.",
    "daily-cap": "The Studio has made all its carousels for today. Come back tomorrow.",
    offline: "The Studio couldn't be reached. Try again in a minute.",
    "not-set-up": WHY["not-set-up"],
    held: WHY.held,
    prompt: "Write a few words about the carousel you want (up to 280 characters).",
  };

  function meta() {
    const el = $(".st-meta", st.root), d = st.data;
    if (!el || !d) return;
    let text = st.note;
    if (!text && !d.ready) text = WHY[d.why] || WHY["not-set-up"];
    if (!text && d.left != null) text = d.left ? `${d.left} left today` : REFUSED["visitor-day"];
    el.textContent = text;
    el.classList.toggle("warn", !!st.note || !d.ready || d.left === 0);
    const can = d.ready && d.left !== 0;
    $(".st-go", st.root).disabled = !can || st.busy || !$("#st-q", st.root).value.trim();
    $(".st-box", st.root).classList.toggle("off", !can);
  }

  const when = (iso) => {
    const s = (Date.now() - Date.parse(iso)) / 1000;
    if (!Number.isFinite(s)) return "";
    if (s < 60) return "Just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };
  const statusText = (it) => ({ queued: "Waiting to start", waiting: "Waiting to start", unknown: "Waiting to start", running: it.slides ? `Writing slide ${it.slides + 1}` : "Writing", failed: "This one didn't finish" })[it.status] || when(it.at);

  function itemHtml(it) {
    const pending = PENDING.has(it.status);
    return `<article class="st-item${pending ? " pending" : ""}${it.status === "failed" ? " failed" : ""}" data-id="${esc(it.id)}">
      <header class="st-h"><p class="st-p">${esc(it.prompt)}</p><span class="st-s">${esc(statusText(it))}</span>
        ${it.status === "done" ? `<button type="button" class="st-ib" data-a="download" aria-label="Download slides" title="Download slides">${ICON.download}</button>` : ""}
        ${it.status === "failed" ? `<button type="button" class="st-txt" data-a="again">Try again</button>` : ""}
        <button type="button" class="st-ib" data-a="forget" aria-label="Remove from Studio" title="Remove from Studio">${ICON.close}</button>
      </header>
      <div class="st-rail" role="list">${it.status === "failed" ? "" : Array.from({ length: SLIDES }, (_, i) => `<figure class="st-sl ph" role="listitem" data-i="${i}"><img alt=""></figure>`).join("")}</div>
    </article>`;
  }

  function emptyHtml() {
    return `<div class="st-empty"><p>Your carousels appear here. Try one of these:</p>
      <div class="st-ex">${EXAMPLES.map((e) => `<button type="button" class="st-chip" data-ex="${esc(e)}">${esc(e)}</button>`).join("")}</div></div>`;
  }

  /* The feed, drawn again only where an item changed: a carousel that is already drawn keeps its slides. */
  function feed() {
    const box = $(".st-feed", st.root), items = st.data?.items || [];
    if (!box) return;
    if (!items.length) {
      if (!$(".st-empty", box)) box.innerHTML = emptyHtml();
      return;
    }
    $(".st-empty", box)?.remove();
    const ids = new Set(items.map((i) => i.id));
    for (const el of $$(".st-item", box)) if (!ids.has(el.dataset.id)) el.remove();
    let prev = null;
    for (const it of items) {
      const sig = `${it.status}|${it.slides}`;
      let el = $(`.st-item[data-id="${CSS.escape(it.id)}"]`, box);
      if (!el || (st.drawn.get(it.id) !== sig && !(it.status === "running" && el.classList.contains("pending")))) {
        const fresh = document.createRange().createContextualFragment(itemHtml(it)).firstElementChild;
        if (el) el.replaceWith(fresh);
        else if (prev) prev.after(fresh);
        else box.prepend(fresh);
        if (!el && st.drawn.size && !RM) fresh.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" });
        el = fresh;
      }
      $(".st-s", el).textContent = statusText(it);
      if (st.drawn.get(it.id) !== sig) fill(el, it);
      st.drawn.set(it.id, sig);
      prev = el;
    }
  }

  /* Fills an item's rail: a finished carousel from its draft, one being written from what it has so far. */
  async function fill(el, it) {
    if (it.status === "failed") return;
    const d = it.status === "done" || it.status === "unknown" ? await draftOf(it) : it.live ? await draftOf(it, "live.json") : null;
    if (!d || !el.isConnected) return;
    const rail = $(".st-rail", el);
    const n = d.slides.length, want = PENDING.has(it.status) ? Math.max(SLIDES, n + 1) : n;
    if (it.status === "unknown") { it.status = "done"; el.classList.remove("pending"); $(".st-s", el).textContent = when(it.at); }
    let figs = $$("figure", rail);
    for (let i = figs.length; i < want; i++) rail.insertAdjacentHTML("beforeend", `<figure class="st-sl ph" role="listitem" data-i="${i}"><img alt=""></figure>`);
    $$("figure", rail).slice(want).forEach((f) => f.remove());
    figs = $$("figure", rail);
    for (let i = 0; i < n; i++) {
      const fig = figs[i];
      shot(d, i).then((u) => {
        const img = $("img", fig);
        if (img.getAttribute("src") === u) return;
        img.onload = () => { fig.classList.remove("ph"); fig.classList.add("st-in"); };
        img.src = u;
        img.alt = PENDING.has(it.status) ? `Slide ${i + 1}` : `Slide ${i + 1} of ${n}`;
        if (!PENDING.has(it.status)) { fig.tabIndex = 0; fig.setAttribute("aria-label", `Open slide ${i + 1} of ${n}`); }
      }, () => fig.classList.add("bad"));
    }
    /* Numbered once it's finished: while it's being written, how many slides it will have isn't known yet. */
    counts(rail, PENDING.has(it.status) ? 0 : n);
  }
  /* Instagram's counter, "2/5" in each slide's top corner (audit-viewer.css .slide-n), on the first `n` slides of a
     row: over the slide, never in its picture, so Download is without it. A one-slide carousel has none. */
  function counts(rail, n) {
    $$("figure", rail).forEach((fig, i) => {
      const want = n > 1 && i < n ? `${i + 1}/${n}` : "";
      let tag = $(".slide-n", fig);
      if (!want) return tag && (tag.hidden = true);
      if (!tag) { fig.insertAdjacentHTML("beforeend", `<span class="slide-n" aria-hidden="true"></span>`); tag = $(".slide-n", fig); }
      tag.hidden = false;
      if (tag.textContent !== want) tag.textContent = want;
    });
  }

  /* ---------- Polling: only while something is being written ---------- */
  function schedule() {
    clearTimeout(st.timer);
    if (!st.root) return;
    const waiting = st.data?.items?.some((i) => PENDING.has(i.status));
    st.timer = setTimeout(refresh, waiting ? 5000 : 60000);
  }
  async function refresh() {
    if (!st.root) return;
    if (document.hidden) return schedule();
    try {
      st.data = await load();
      meta();
      feed();
    } catch {
      /* The next poll tries again; what is on screen stays. */
    }
    schedule();
  }

  /* ---------- Asking ---------- */
  async function ask(prompt) {
    if (st.busy || !prompt) return;
    st.busy = true;
    st.note = "";
    meta();
    const q = $("#st-q", st.root);
    try {
      const r = await post({ prompt });
      const body = await r.json().catch(() => ({}));
      if (!r.ok || !body.item) {
        st.note = REFUSED[body.reason] || "That didn't go through. Try again in a minute.";
        if (body.reason === "cooldown" && body.retryMs) setTimeout(() => { st.note = ""; meta(); }, Math.min(body.retryMs + 200, 60000));
        return;
      }
      q.value = "";
      grow(q);
      st.data.items = [body.item, ...st.data.items.filter((i) => i.id !== body.item.id)];
      if (body.left != null) st.data.left = body.left;
      feed();
      schedule();
    } catch {
      st.note = REFUSED.offline;
    } finally {
      st.busy = false;
      meta();
    }
  }
  const grow = (q) => { q.style.height = "auto"; q.style.height = `${Math.min(q.scrollHeight, 160)}px`; };

  /* ---------- Full screen: the carousel in the shared editor ---------- */
  const sx = { it: null, d: null, ed: null, dirty: false, timer: 0, pending: null };
  function sxShell() {
    let el = $("#sx");
    if (!el) {
      document.body.insertAdjacentHTML("beforeend", `<div id="sx" role="dialog" aria-modal="true" aria-label="Carousel"></div>`);
      el = $("#sx");
    }
    return el;
  }
  async function open(it, at, from) {
    flush();
    sx.ed?.unmount();
    Object.assign(sx, { it, d: null, ed: null, dirty: false, from });
    const el = sxShell();
    el.className = "ed on";
    el.innerHTML = `<div class="cx-bg"></div><div class="cx-ed"></div>
      <header class="cx-top"><span class="cx-prompt sx-prompt" title="${esc(it.prompt)}">${esc(it.prompt)}</span><span class="sp"></span>
        <button type="button" class="cx-btn" data-sx="download" aria-label="Download slides as PNGs" title="Download slides as PNGs">${ICON.download}</button>
        <button type="button" class="cx-btn" data-sx="close" aria-label="Close" title="Close (Esc)">${ICON.close}</button></header>`;
    document.documentElement.style.overflow = "hidden";
    if (!RM) $(".cx-bg", el).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    const [d, box] = await Promise.all([draftOf(it), EDITOR().catch(() => null)]);
    if (sx.it !== it) return;
    if (!d) { $(".cx-ed", el).innerHTML = `<p class="cx-fail">This carousel didn't load. Close it and open it again.</p>`; return; }
    sx.d = structuredClone(d);
    sx.d.selectedSlideIndex = Math.min(at, sx.d.slides.length - 1);
    const host = $(".cx-ed", el);
    if (box) {
      sx.ed = box.mountActionBox(host, {
        draft: sx.d,
        nodeId: `studio-${it.id}`,
        photos: [],
        keepPlacement: true,
        onChange: (next, user) => edited(it, next, user),
        action: { label: "Download", icon: "download", onClick: () => download(it) },
        onClose: close,
      });
    } else {
      /* Without the editor's bundle, the slides as pictures, turned with the arrows. */
      host.innerHTML = `<div class="sx-pics"><div class="sx-pic"><img alt=""><span class="slide-n lg" aria-hidden="true" hidden></span></div></div>`;
      picture(at);
    }
    if (!RM) host.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(.23,1,.32,1)" });
  }
  function picture(i) {
    const img = $("#sx .sx-pics img");
    if (!img || !sx.d) return;
    sx.i = (i + sx.d.slides.length) % sx.d.slides.length;
    const n = sx.d.slides.length, at = sx.i, tag = $("#sx .sx-pics .slide-n");
    shot(sx.d, at, 1080).then((u) => {
      img.src = u;
      img.alt = `Slide ${at + 1} of ${n}`;
      if (tag) { tag.textContent = `${at + 1}/${n}`; tag.hidden = n < 2; }
    });
  }
  function edited(it, next, user) {
    if (sx.it !== it) return;
    const before = sx.d;
    sx.d = next;
    st.drafts.set(`${it.id}/carousel.json`, next);
    if (user && !sx.dirty) sx.dirty = next.slides !== before.slides || next.aspectRatio !== before.aspectRatio;
    if (!sx.dirty) return;
    sx.pending = () => fetch(`${API}/carousel`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: it.id, carousel: next }) })
      .then((r) => r.ok, () => false)
      .then((ok) => { if (sx.it === it) sx.ed?.update({ saveError: !ok }); });
    clearTimeout(sx.timer);
    sx.timer = setTimeout(flush, 700);
  }
  function flush() {
    clearTimeout(sx.timer);
    const go = sx.pending;
    sx.pending = null;
    go?.();
  }
  function close() {
    const el = $("#sx");
    if (!el?.classList.contains("on")) return;
    flush();
    const it = sx.it;
    sx.it = null;
    /* The feed's slides show the edit as soon as the view is gone. */
    const row = it && st.root && $(`.st-item[data-id="${CSS.escape(it.id)}"]`, st.root);
    if (row && sx.d && sx.dirty) fill(row, { ...it, status: "done" });
    const done = () => {
      if (sx.it) return;
      el.classList.remove("on");
      el.innerHTML = "";
      document.documentElement.style.overflow = "";
      sx.ed?.unmount();
      sx.ed = null;
      sx.from?.focus?.({ preventScroll: true });
    };
    if (RM) return done();
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-out" }).finished.then(done, done);
  }

  /* ---------- Download: the slides as 1080x1350 PNGs in a zip ---------- */
  async function download(it, btn) {
    btn?.classList.add("busy");
    try {
      const d = sx.it === it && sx.d ? sx.d : await draftOf(it);
      if (!d) throw new Error("no draft");
      const lib = FFLATE(), files = {}, r = await DRAW();
      for (let i = 0; i < d.slides.length; i++) {
        const b = await r.renderSlide(d, i, 1080);
        files[`slide-${String(i + 1).padStart(2, "0")}.png`] = new Uint8Array(await b.arrayBuffer());
      }
      const blob = new Blob([(await lib).zipSync(files, { level: 0 })], { type: "application/zip" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `carousel-${it.id}.zip` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
    } catch {
      st.note = "The slides couldn't be saved. Try again.";
      meta();
    } finally {
      btn?.classList.remove("busy");
    }
  }

  /* ---------- Events ---------- */
  const itemOf = (el) => st.data?.items?.find((i) => i.id === el.closest(".st-item")?.dataset.id);
  async function onClick(e) {
    const t = e.target;
    if (st.root?.contains(t)) {
      const ex = t.closest("[data-ex]");
      if (ex) { const q = $("#st-q", st.root); q.value = ex.dataset.ex; grow(q); meta(); q.focus(); return; }
      const a = t.closest("[data-a]");
      const it = a && itemOf(a);
      if (it && a.dataset.a === "download") return download(it, a);
      if (it && a.dataset.a === "again") return ask(it.prompt);
      if (it && a.dataset.a === "forget") {
        const r = await post({ forget: it.id }).catch(() => null);
        if (r?.ok) { st.data.items = st.data.items.filter((i) => i.id !== it.id); feed(); }
        return;
      }
      const fig = t.closest(".st-sl:not(.ph)");
      const fit = fig && itemOf(fig);
      if (fit && !PENDING.has(fit.status)) return open(fit, Number(fig.dataset.i), fig);
      return;
    }
    const el = $("#sx.on");
    if (!el || !el.contains(t)) return;
    const b = t.closest("[data-sx]");
    if (b?.dataset.sx === "close") return close();
    if (b?.dataset.sx === "download") return download(sx.it, b);
    if (t.id === "sx" || ["deck-stage", "cx-bg", "cx-ed", "deck", "cx-fail", "sx-pics"].some((c) => t.classList.contains(c))) close();
  }
  function onKey(e) {
    if ($("#sx.on")) {
      if (e.key === "Escape") {
        const doneBtn = $("#sx .tb .tb-done");
        if (doneBtn) { e.preventDefault(); return doneBtn.click(); }
        return close();
      }
      if ($("#sx .sx-pics") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) picture(sx.i + (e.key === "ArrowRight" ? 1 : -1));
      return;
    }
    const fig = e.target.closest?.(".st-sl");
    if (fig && st.root?.contains(fig) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fig.click(); }
  }
  function onSubmit(e) {
    if (!e.target.closest?.(".st-box")) return;
    e.preventDefault();
    ask($("#st-q", st.root).value.trim());
  }
  function onInput(e) {
    if (e.target.id !== "st-q") return;
    grow(e.target);
    if (st.note && st.note !== REFUSED.cooldown) st.note = "";
    meta();
  }
  function onEnter(e) {
    if (e.target.id !== "st-q" || e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    e.target.form.requestSubmit();
  }
  const onVisible = () => { if (!document.hidden && st.root) refresh(); };

  /* ---------- Mounting ---------- */
  function mount(root, { standalone = false } = {}) {
    unmount();
    st.root = root;
    st.drawn.clear();
    root.innerHTML = shell(standalone);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    root.addEventListener("submit", onSubmit);
    root.addEventListener("input", onInput);
    root.addEventListener("keydown", onEnter);
    document.addEventListener("visibilitychange", onVisible);
    RENDER().catch(() => {});
    DRAW();
    load().then((d) => {
      if (st.root !== root) return;
      st.data = d;
      meta();
      feed();
      schedule();
      if (!d.items.length && matchMedia("(pointer: fine)").matches) $("#st-q", root)?.focus({ preventScroll: true });
    }, () => {
      if (st.root !== root) return;
      $(".st-meta", root).textContent = REFUSED.offline;
      st.timer = setTimeout(() => mount(root, { standalone }), 15000);
    });
  }
  function unmount() {
    if (!st.root) return;
    clearTimeout(st.timer);
    close();
    st.root.removeEventListener("submit", onSubmit);
    st.root.removeEventListener("input", onInput);
    st.root.removeEventListener("keydown", onEnter);
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisible);
    st.root = null;
  }

  window.CarouselStudio = { mount, unmount };
  /* studio.html: the Studio alone mounts itself (its script is deferred, so the page is there). */
  const alone = document.querySelector("#studio[data-alone]");
  if (alone) mount(alone, { standalone: true });
})();
