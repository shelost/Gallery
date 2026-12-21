/* The site was /audit, one page with #anchors (#jobs, #<creator>/<view>, …); it is /carousel now, a real path per page.
   legacyPath turns an old anchor into its new address. /audit inlines this file to send old links on, and the
   page uses it for any old anchor it is still handed. isCreator: which first parts are creators (the /audit
   redirect takes anything that isn't a page as one; the page only the creators it knows, so #v0.0.2 stays an anchor). */
const LEGACY_PAGES = { jobs: "/carousel/create", create: "/carousel/create", engine: "/carousel/engine", changelog: "/carousel/changelog", fonts: "/carousel/fonts", devices: "/carousel/devices", detext: "/carousel/recycle", recycle: "/carousel/recycle", recycling: "/carousel/recycle", comparison: "/carousel/changelog#v0.0.2" };
const LEGACY_VIEWS = ["analysis", "trained", "library", "sandbox"];
function legacyPath(hash, isCreator) {
  const [t, v] = decodeURIComponent(String(hash || "").replace(/^#/, "")).split("/");
  if (!t) return "/carousel";
  if (Object.hasOwn(LEGACY_PAGES, t)) return LEGACY_PAGES[t];
  const h = t.replace(/^@/, "");
  if (!/^[\w.]{1,40}$/.test(h) || !isCreator(h)) return null;
  return `/carousel/@${h}${LEGACY_VIEWS.includes(v) ? `/${v}` : ""}`;
}
