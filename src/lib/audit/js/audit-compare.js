/**
 * The audit page's Comparison tab: for each account, the same carousel drawn
 * the way Assembly drew it yesterday (Dec 15: photo library = uploads only,
 * look without measured type) and the way it draws it now, side by side at
 * the same size. Data: `.context/audit/comparison/data.json` (gitignored; the
 * slides are other people's photos). audit-page.html loads this module and
 * calls `window.comparisonView()` from its `draw()`.
 */
const FILES = "/audit/files/";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pic = (p) => `<img loading="lazy" src="${esc(FILES + p)}" alt="" onclick="typeof zoom === 'function' && zoom(this)">`;

const style = document.createElement("style");
style.textContent = `
  .cmp-acct { padding: 30px 0 34px; border-top: 1px solid #eee; }
  .cmp-acct:first-of-type { border-top: 0; }
  .cmp-acct h2 { margin: 0 0 2px; }
  .cmp-topic { color: #666; margin: 0 0 14px; }
  .cmp-theirs { display: flex; gap: 6px; align-items: center; margin: 0 0 18px; }
  .cmp-theirs img { height: 150px; width: auto; border-radius: 4px; cursor: zoom-in; background: #f4f4f4; }
  .cmp-theirs span { font-size: 12px; color: #888; margin-right: 6px; }
  .cmp-sides { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  .cmp-side h3 { font-size: 13px; font-weight: 600; margin: 0 0 8px; }
  .cmp-side.was h3 { color: #b42318; }
  .cmp-side.now h3 { color: #1a7f37; }
  .cmp-slides { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .cmp-slides img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 4px; cursor: zoom-in; display: block; background: #f4f4f4; }
  .cmp-side p { margin: 8px 0 0; font-size: 13px; color: #333; }
  @media (max-width: 760px) { .cmp-sides { grid-template-columns: 1fr; } }
`;
document.head.appendChild(style);

let data;
let failed = false;

function account(a) {
  const side = (key, label, cls) => `<div class="cmp-side ${cls}">
      <h3>${label}</h3>
      <div class="cmp-slides">${a[key].slides.map(pic).join("")}</div>
      <p>${esc(a[key].note)}</p>
    </div>`;
  return `<section class="cmp-acct">
    <h2>@${esc(a.handle)}${a.name ? ` · ${esc(a.name)}` : ""}</h2>
    <p class="cmp-topic">“${esc(a.topic)}”: the same ${a.captions.length} captions on both sides, so only the photos and the type differ.</p>
    ${a.their?.length ? `<div class="cmp-theirs"><span>Their post</span>${a.their.map(pic).join("")}</div>` : ""}
    <div class="cmp-sides">${side("yesterday", "Yesterday · Dec 15", "was")}${side("now", "Now · Dec 16", "now")}</div>
  </section>`;
}

window.comparisonView = () => {
  if (failed) return `<h1>Comparison</h1><p class="empty">comparison/data.json didn't load.</p>`;
  if (!data) return `<h1>Comparison</h1><p class="empty">Loading…</p>`;
  return `<h1>Comparison</h1>
    <p class="sub">The same carousel for each account, drawn the way Assembly did it yesterday and the way it does it now. Every slide on both sides is ${esc(data.size)}, drawn by Assembly's own renderer: yesterday with the code on main before Dec 16 (${esc(data.yesterdayCode)}), now with this branch.</p>
    <p class="note">Yesterday the photo library listed uploads only, so an account that had uploaded nothing got blank placeholder slides, tinted from its first colour; and the look carried only the font, colours and box style, so every caption came out at the renderer's default size, spacing and box. Now the library adds the plain photos from their own posts, and the look carries the size, line height, letter spacing, weight and box measured from their slides.</p>
    ${data.accounts.map(account).join("")}`;
};

fetch(`${FILES}comparison/data.json`, { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
  .then((d) => {
    data = d;
  })
  .catch(() => {
    failed = true;
  })
  .finally(() => {
    if (location.hash === "#comparison" && typeof draw === "function") draw();
  });
