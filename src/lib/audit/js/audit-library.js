/*
 * The audit page's "Photo library" section: every photo Assembly has to build
 * a creator's carousels, and the ones its rule leaves out, with why.
 *
 * Data: .context/audit/<handle>/library/library.json (gitignored), served at
 * /audit/files/. Built by the audit, not by the product: for John it is read
 * from the local sandbox copy of his account; for the others it is their
 * collected posts with the product's rule (dashboard-next/src/server/assembly/
 * photo-library.ts, VISIBLE_PHOTO_WHERE) applied by eye.
 *
 * Loaded as a classic script by audit-page.html, which calls
 * auditLibrary(handle) and appends the returned HTML; the section fills itself
 * in once its JSON arrives.
 */
(() => {
  const FILES = "/audit/files/";
  const cache = new Map();
  const e = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const GROUPS = [
    ["text", "Words on the photo", "for words"],
    ["graphic", "Designed graphics", "graphics"],
    ["sign", "A sign or logo fills the frame", "signs"],
    ["reel", "Reels: never in the library", "reels"],
  ];

  const style = document.createElement("style");
  style.textContent = `
    .lib { margin-top: 8px; }
    .lib .counts { font-size: 15px; font-weight: 500; margin: 0 0 6px; }
    .lib .empty-lib { font-size: 15px; font-weight: 500; margin: 0 0 6px; color: #b42318; }
    .lib-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 14px 12px; margin: 12px 0 0; }
    .lib-grid figure { margin: 0; min-width: 0; }
    .lib-grid img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 4px; background: #f4f4f4; cursor: zoom-in; display: block; }
    .lib-grid figcaption { font-size: 12px; line-height: 1.35; color: #333; margin-top: 5px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .lib-grid figcaption small { color: #888; }
    .lib-out img { opacity: .4; filter: grayscale(.5); transition: opacity .15s, filter .15s; }
    .lib-out figure:hover img { opacity: 1; filter: none; }
    .lib-out figcaption { color: #888; }
    .lib h3 { font-size: 13px; font-weight: 500; color: #555; margin: 26px 0 0; }
    .lib .tag { display: inline-block; font-size: 11px; color: #1a7f37; margin-left: 4px; }
  `;
  document.head.appendChild(style);

  function figure(p, out) {
    const caption = out
      ? `${e(p.reason)}${p.plainCover ? ` <span class="tag">usable if reel covers counted</span>` : ""}`
      : `${e(p.name)}${p.note ? `<br><small>${e(p.note)}</small>` : ""}`;
    const where = p.post ? ` (${p.post}${p.date ? `, ${p.date}` : ""})` : "";
    const title = (out ? p.reason : [p.name, p.note].filter(Boolean).join(" · ")) + where;
    return `<figure><img loading="lazy" src="${e(FILES + p.src)}" alt="${e(p.name || p.reason)}" title="${e(title)}" onclick="zoom(this)"><figcaption>${caption}</figcaption></figure>`;
  }

  function render(lib) {
    if (!lib) return `<p class="note">No library built for this account yet.</p>`;
    const photos = lib.photos || [];
    const out = lib.excluded || [];
    const by = (k) => out.filter((x) => x.kind === k);
    const leftOut = GROUPS.filter(([k]) => k !== "reel").map(([k, , short]) => [by(k).length, short]).filter(([n]) => n);
    const notPhotos = leftOut.reduce((n, [c]) => n + c, 0);
    const reels = by("reel").length;
    const uploads = photos.filter((p) => p.origin === "upload").length;
    const parts = [
      plural(photos.length, "photo"),
      uploads ? `${uploads === photos.length ? "all" : uploads} uploaded` : "",
      notPhotos ? `${notPhotos} left out (${leftOut.map(([n, l]) => `${n} ${l}`).join(", ")})` : "",
      reels ? `${plural(reels, "reel")} not in the library` : "",
    ].filter(Boolean);
    const source = lib.source === "sandbox" ? "the local sandbox copy of the Stanley account" : "their collected public posts";
    const groups = GROUPS.map(([k, label]) => {
      const list = by(k);
      return list.length ? `<h3>Left out · ${e(label)} (${list.length})</h3><div class="lib-grid lib-out">${list.map((p) => figure(p, true)).join("")}</div>` : "";
    }).join("");
    return `${photos.length ? `<p class="counts">${e(parts.join(" · "))}</p>` : `<p class="empty-lib">No photos · ${e(parts.slice(1).join(" · "))}</p>`}
      ${lib.summary ? `<p class="sub">${e(lib.summary)}</p>` : ""}
      <p class="note"><b style="font-weight:500;color:#555">Source: ${e(source)}.</b> ${e(lib.sourceNote)}</p>
      <p class="note">${e(lib.rule)}</p>
      ${photos.length ? `<div class="lib-grid">${photos.map((p) => figure(p, false)).join("")}</div>` : ""}
      ${groups}`;
  }

  function fill(handle) {
    for (const el of document.querySelectorAll(`[data-library="${CSS.escape(handle)}"]`)) {
      el.innerHTML = render(cache.get(handle));
    }
  }

  window.auditLibrary = (handle) => {
    if (!cache.has(handle)) {
      cache.set(handle, undefined);
      fetch(`${FILES}${encodeURIComponent(handle)}/library/library.json`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((lib) => {
          cache.set(handle, lib);
          fill(handle);
        });
    }
    const lib = cache.get(handle);
    const body = lib === undefined ? `<p class="note">Loading…</p>` : render(lib);
    return `<h2>Photo library</h2><section class="lib" data-library="${e(handle)}">${body}</section>`;
  };
})();
