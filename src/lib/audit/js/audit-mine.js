/* A creator's own page (creator.html): their carousels, newest first, each a row of slides drawn by the editor's
   renderer, and a short list of what's new. A slide opens the carousel full screen in the shared editor, where its
   words can be changed before Download (changes stay in this tab; nothing is saved back). Everything comes from
   /audit/mine, which answers for the signed-in creator only. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RENDER = () => (window.__auditRender ??= import("/audit/js/audit-render.js"));
  /* Slides are drawn by the editor's own renderer (the bundle the editor runs), so the row, the open carousel and
     Download match the editor to the pixel; the older copy draws only if the bundle can't load, and still places the
     words the first time (settle). */
  const DRAW = () => (window.__auditDraw ??= import("/audit/js/audit-editor.js").then(
    (m) => (typeof m.renderSlide === "function" ? m : RENDER()),
    () => { window.__auditDraw = null; return RENDER(); },
  ));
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
  const ICON = {
    up: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.5v-11M5.5 9 10 4.5 14.5 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    download: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  };
  const PAGE = 12; // carousels shown at first, and with each "Show more"
  const SLIDES = 6;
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

  const st = { data: null, shown: PAGE, drafts: new Map(), shots: new Map(), note: "", busy: false };
  const view = () => (location.pathname.replace(/\/+$/, "").endsWith("/whats-new") ? "whats-new" : "create");

  /* ---------- Data ---------- */
  async function load() {
    const r = await fetch("/audit/mine", { cache: "no-store" }).catch(() => null);
    if (r?.status === 404) { location.reload(); throw new Error("signed out"); }
    if (!r?.ok) throw new Error("load");
    return r.json();
  }
  async function placed(d) {
    if (!d?.slides || !d.cloud || d.cloud.placed) return d;
    const r = await RENDER();
    const out = await r.settle(d, d.cloud.place, d.cloud.subjects || []);
    return { ...out, cloud: { ...d.cloud, placed: true } };
  }
  function draftOf(id) {
    if (!st.drafts.has(id)) {
      st.drafts.set(id, fetch(`/audit/mine/carousel/${encodeURIComponent(id)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => (d?.slides?.length ? placed(d) : null))
        .catch(() => null)
        .then((d) => { if (!d) st.drafts.delete(id); return d; }));
    }
    return st.drafts.get(id);
  }

  /* ---------- Drawing slides, one at a time in idle moments ---------- */
  const idle = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 150 }) : setTimeout(ok, 16)));
  const queue = [];
  let pumping = false;
  const small = (d, i) => {
    const sl = d.slides[i];
    if (!/^\/audit\/mine\/photo\/[^?"]+\.(jpe?g|png|webp)$/i.test(sl?.photoUri || "")) return d;
    const slides = d.slides.slice();
    slides[i] = { ...sl, photoUri: `${sl.photoUri}?w=800` };
    return { ...d, slides };
  };
  /* `el`: the slide's place on the page. Slides on screen are drawn first (then the newest asked for), so a row
     scrolled to after many others doesn't wait behind them; a slide with no place (full screen) goes first. */
  function shot(d, i, width = 540, el = null) {
    const key = `${width}|${d.aspectRatio || ""}|${JSON.stringify(d.slides[i])}`;
    if (!st.shots.has(key)) {
      const p = new Promise((ok, no) => { queue.push({ d, i, width, ok, no, el }); pump(); });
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
        const onScreen = (x) => { if (!x.el) return true; const r = x.el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
        const at = queue.findIndex(onScreen);
        const [x] = queue.splice(at >= 0 ? at : queue.length - 1, 1);
        try { x.ok(await (await DRAW()).renderSlide(x.width < 1080 ? small(x.d, x.i) : x.d, x.i, x.width)); } catch (e) { x.no(e); }
      }
    } finally { pumping = false; }
  }

  /* ---------- The pages ---------- */
  const dayOf = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: "long", day: "numeric" }) : "");
  const shortDay = (ymd) => new Date(`${ymd}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  function rowHtml(c, i) {
    return `<article class="st-item" data-id="${esc(c.id)}">
      <header class="st-h"><p class="st-p">Carousel ${esc(String(i))}</p><span class="st-s">${esc(dayOf(c.at))}</span>
        <button type="button" class="st-ib" data-a="download" aria-label="Download slides" title="Download slides">${ICON.download}</button></header>
      <div class="st-rail" role="list">${Array.from({ length: SLIDES }, (_, k) => `<figure class="st-sl ph" role="listitem" data-i="${k}"><img alt=""></figure>`).join("")}</div>
    </article>`;
  }
  /* One being made (a few minutes), or one that didn't work: that one never counts against their limit. */
  function pendingHtml(p) {
    if (p.failed) return `<article class="st-item failed" data-pending="${esc(p.id)}"><header class="st-h"><p class="st-p">New carousel</p><span class="st-s">Didn't work · not counted</span></header>
      <p class="me-fail">This one couldn't be made, so it doesn't count toward your limit.</p></article>`;
    return `<article class="st-item pending" data-pending="${esc(p.id)}"><header class="st-h"><p class="st-p">New carousel</p><span class="st-s">Being made · a few minutes</span></header>
      <div class="st-rail" role="list">${Array.from({ length: SLIDES }, (_, k) => `<figure class="st-sl ph" role="listitem" data-i="${k}"><img alt=""></figure>`).join("")}</div></article>`;
  }

  function createView() {
    const d = st.data, all = d.carousels, n = all.length;
    const box = d.canCreate ? `<form class="st-box" novalidate><label class="st-sr" for="st-q">Describe a carousel</label>
        <textarea id="st-q" rows="1" maxlength="280" placeholder="Describe your next carousel" autocomplete="off" enterkeyhint="send"></textarea>
        <button class="st-go" type="submit" aria-label="Make carousel" title="Make carousel (Enter)">${ICON.up}</button></form><p class="st-meta" aria-live="polite"></p>` : d.preview ? `<p class="me-closed">Preview of ${esc(d.creator.name)}'s page. New carousels start only from their own sign-in.</p>` : `<p class="me-closed">New carousels aren't open on your page right now.</p>`;
    const rows = all.slice(0, st.shown).map((c, i) => rowHtml(c, n - i)).join("");
    return `<div class="st"><h1 class="me-h">Your carousels</h1>
      <p class="me-sub">${n ? `${n} made for you so far` : "None yet"}</p>${box}
      <div class="st-feed">${(d.pending || []).map(pendingHtml).join("")}${n ? rows : `<p class="me-none">Your carousels will appear here as they're made.</p>`}</div>
      ${n > st.shown ? `<button type="button" class="st-txt me-more" data-a="more">Show more</button>` : ""}</div>`;
  }
  function newsView() {
    const list = st.data.changelog || [];
    return `<div class="st"><h1 class="me-h me-new-h">What's new</h1><p class="me-sub me-new-sub">Recent improvements to how your carousels are made.</p>
      ${list.length ? `<ul class="me-new">${list.map((e) => `<li><time datetime="${esc(e.at)}">${esc(shortDay(e.at))}</time><span>${esc(e.text)}</span></li>`).join("")}</ul>` : `<p class="me-none">Nothing new yet.</p>`}</div>`;
  }

  function draw() {
    const root = $("#me-view"), v = view();
    $$(".me-links a").forEach((a) => a.classList.toggle("on", a.dataset.v === v));
    if (!st.data) return;
    document.title = v === "whats-new" ? "What's new · Slides" : "Your carousels · Slides";
    root.innerHTML = v === "whats-new" ? newsView() : createView();
    if (v === "create") { meta(); watchRows(); }
  }
  function who() {
    const c = st.data.creator;
    $(".me-id b").textContent = c.name;
    $(".me-id small").textContent = `@${c.handle}`;
    const av = $(".me-av");
    if (av) { av.hidden = false; av.src = `/audit/mine/avatar?h=${encodeURIComponent(c.handle)}`; }
    previewBar();
  }
  /* The main password's preview of a creator's page: pick whose, or go back to the team's pages (no Log out here). */
  function previewBar() {
    const p = st.data.preview, out = $(".me-out");
    if (!p || !out) return;
    const box = document.createElement("div");
    box.className = "me-preview";
    box.innerHTML = `<label for="me-as">Preview as</label><select id="me-as">${p.choices.map((c) => `<option value="${esc(c.handle)}"${c.handle === st.data.creator.handle ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select><a href="/slides/internal/create">Team pages</a>`;
    out.replaceWith(box);
    box.querySelector("select").addEventListener("change", (e) => {
      location.href = `/slides${view() === "whats-new" ? "/whats-new" : ""}?as=${encodeURIComponent(e.target.value)}`;
    });
  }

  /* Rows fill as they come near the screen. */
  const seen = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); fill(e.target); }
  }, { rootMargin: "400px 0px" });
  function watchRows() { $$("#me-view .st-item[data-id]").forEach((el) => seen.observe(el)); }
  async function fill(el) {
    const d = await draftOf(el.dataset.id);
    if (!el.isConnected) return;
    const rail = $(".st-rail", el);
    if (!d) { rail.innerHTML = ""; $(".st-s", el).textContent += " · couldn't load"; return; }
    const figs = $$("figure", rail);
    for (let i = figs.length; i < d.slides.length; i++) rail.insertAdjacentHTML("beforeend", `<figure class="st-sl ph" role="listitem" data-i="${i}"><img alt=""></figure>`);
    $$("figure", rail).slice(d.slides.length).forEach((f) => f.remove());
    const n = d.slides.length;
    counts(rail, n);
    $$("figure", rail).forEach((fig, i) => {
      shot(d, i, 540, fig).then((u) => {
        const img = $("img", fig);
        img.onload = () => { fig.classList.remove("ph"); fig.classList.add("st-in"); fig.tabIndex = 0; fig.setAttribute("aria-label", `Open slide ${i + 1} of ${n}`); };
        img.src = u;
        img.alt = `Slide ${i + 1} of ${n}`;
      }, () => fig.classList.add("bad"));
    });
  }

  /* ---------- New carousels, up to their limit (counted on the server) ---------- */
  function meta() {
    const el = $(".st-meta"), q = $("#st-q");
    if (!el || !q) return;
    const { left, limit } = st.data;
    el.textContent = st.busy ? "Starting your carousel…" : st.note || (left ? `${left} of ${limit} left` : `You've used all ${limit} of your new carousels.`);
    q.disabled = !left;
    $(".st-go").disabled = st.busy || !q.value.trim() || !left;
  }
  const REFUSED = {
    "used-up": "You've used all your new carousels.",
    prompt: "Write a few words about the carousel you want (up to 280 characters).",
    busy: "We're making a lot of carousels right now. Try again in a few minutes. This didn't count.",
    offline: "That didn't go through. Try again in a few minutes.",
    "not-ready": "New carousels aren't ready for your page yet.",
    off: "New carousels aren't open on your page."
  };
  async function ask(prompt) {
    if (st.busy || !prompt) return;
    st.busy = true; st.note = ""; meta();
    try {
      const r = await fetch("/audit/mine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        st.note = REFUSED[body.reason] || REFUSED.offline;
        if (body.reason === "used-up") { st.data = await load().catch(() => st.data); st.note = ""; draw(); }
        return;
      }
      $("#st-q").value = "";
      st.data = await load();
      draw();
      poll();
    } catch { st.note = REFUSED.offline; } finally { st.busy = false; meta(); }
  }
  let timer = 0;
  function poll() {
    clearTimeout(timer);
    if (!st.data?.pending?.some((p) => !p.failed)) return;
    timer = setTimeout(async () => {
      if (!document.hidden) {
        try {
          const before = JSON.stringify([st.data.carousels.length, st.data.pending, st.data.left]);
          st.data = await load();
          if (JSON.stringify([st.data.carousels.length, st.data.pending, st.data.left]) !== before && !$("#st-q:focus")) draw();
        } catch {}
      }
      poll();
    }, 15000);
  }

  /* ---------- Full screen, in the shared editor ---------- */
  const sx = { id: null, d: null, ed: null };
  async function open(id, at, from) {
    sx.ed?.unmount();
    Object.assign(sx, { id, d: null, ed: null, from });
    let el = $("#sx");
    if (!el) { document.body.insertAdjacentHTML("beforeend", `<div id="sx" role="dialog" aria-modal="true" aria-label="Carousel"></div>`); el = $("#sx"); }
    el.className = "ed on";
    el.innerHTML = `<div class="cx-bg"></div><div class="cx-ed"></div>
      <header class="cx-top"><span class="sp"></span>
        <button type="button" class="cx-btn" data-sx="download" aria-label="Download slides as PNGs" title="Download slides as PNGs">${ICON.download}</button>
        <button type="button" class="cx-btn" data-sx="close" aria-label="Close" title="Close (Esc)">${ICON.close}</button></header>`;
    document.documentElement.style.overflow = "hidden";
    if (!RM) $(".cx-bg", el).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    const [d, box] = await Promise.all([draftOf(id), EDITOR().catch(() => null)]);
    if (sx.id !== id) return;
    if (!d) { $(".cx-ed", el).innerHTML = `<p class="cx-fail">This carousel didn't load. Close it and open it again.</p>`; return; }
    sx.d = structuredClone(d);
    sx.d.selectedSlideIndex = Math.min(at, sx.d.slides.length - 1);
    const host = $(".cx-ed", el);
    if (box) {
      sx.ed = box.mountActionBox(host, {
        draft: sx.d, nodeId: `mine-${id}`, photos: [], keepPlacement: true,
        onChange: (next) => { if (sx.id === id) sx.d = next; },
        /* A photo of their own, for this tab only: nothing goes to the server, so it shows here and in Download. */
        onUpload: async (blob) => URL.createObjectURL(blob),
        action: { label: "Download", icon: "download", onClick: () => download(id) },
        onClose: close,
      });
    } else {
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
  function close() {
    const el = $("#sx");
    if (!el?.classList.contains("on")) return;
    sx.id = null;
    const done = () => {
      if (sx.id) return;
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

  /* ---------- Download: the slides as 1080 wide PNGs in a zip ---------- */
  async function download(id, btn) {
    btn?.classList.add("busy");
    try {
      const d = sx.id === id && sx.d ? sx.d : await draftOf(id);
      if (!d) throw new Error("no draft");
      const lib = FFLATE(), files = {}, r = await DRAW();
      for (let i = 0; i < d.slides.length; i++) {
        const b = await r.renderSlide(d, i, 1080);
        files[`slide-${String(i + 1).padStart(2, "0")}.png`] = new Uint8Array(await b.arrayBuffer());
      }
      const blob = new Blob([(await lib).zipSync(files, { level: 0 })], { type: "application/zip" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `carousel-${id}.zip` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
    } catch {
      btn?.setAttribute("title", "The slides couldn't be saved. Try again.");
    } finally {
      btn?.classList.remove("busy");
    }
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const link = t.closest(".me-links a");
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      if (link.getAttribute("href") !== location.pathname) history.pushState(null, "", link.getAttribute("href"));
      draw();
      scrollTo(0, 0);
      return;
    }
    const sxEl = $("#sx.on");
    if (sxEl?.contains(t)) {
      const b = t.closest("[data-sx]");
      if (b?.dataset.sx === "close") return close();
      if (b?.dataset.sx === "download") return download(sx.id, b);
      if (t.id === "sx" || ["deck-stage", "cx-bg", "cx-ed", "deck", "cx-fail", "sx-pics"].some((c) => t.classList.contains(c))) close();
      return;
    }
    const a = t.closest("#me-view [data-a]");
    if (a?.dataset.a === "more") { st.shown += PAGE; draw(); return; }
    if (a?.dataset.a === "download") return download(a.closest(".st-item").dataset.id, a);
    const fig = t.closest("#me-view .st-item[data-id] .st-sl:not(.ph)");
    if (fig) open(fig.closest(".st-item").dataset.id, Number(fig.dataset.i), fig);
  });
  document.addEventListener("keydown", (e) => {
    if ($("#sx.on")) {
      if (e.key === "Escape") {
        const doneBtn = $("#sx .tb .tb-done");
        if (doneBtn) { e.preventDefault(); return doneBtn.click(); }
        return close();
      }
      if ($("#sx .sx-pics") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) picture(sx.i + (e.key === "ArrowRight" ? 1 : -1));
      return;
    }
    const fig = e.target.closest?.("#me-view .st-sl");
    if (fig && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fig.click(); }
    if (e.target.id === "st-q" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  document.addEventListener("submit", (e) => {
    if (!e.target.closest?.(".st-box")) return;
    e.preventDefault();
    ask($("#st-q").value.trim());
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "st-q") return;
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
    st.note = "";
    meta();
  });
  addEventListener("popstate", () => { close(); draw(); });

  /* ---------- Start ---------- */
  draw();
  RENDER().catch(() => {});
  DRAW().catch(() => {});
  (async function start(tries = 0) {
    try {
      st.data = await load();
      who();
      draw();
      poll();
    } catch {
      $("#me-view").innerHTML = `<p class="me-none">Your page didn't load. Trying again…</p>`;
      if (tries < 5) setTimeout(() => start(tries + 1), 5000 * (tries + 1));
    }
  })();
})();
