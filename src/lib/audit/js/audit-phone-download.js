/* ---------- Download on a phone (audit-phone.js) ----------
   The first tap makes the pictures, one per slide, from the carousel as it is now (the button counts them). The
   share sheet can only open from a tap, so once they are made the button says "Save or share": the next tap opens
   the phone's share menu with the pictures (Save to Photos is in it), straight from that tap. Where the phone can't
   share pictures it says "Save", and the tap downloads them as one zip (made ahead, so the download too comes
   straight from the tap). A change to the carousel's content (not just what is selected or open), or 2 minutes,
   sets the button back to Download. */
const PH_FILES_TTL = 120000;
const phCanShare = (files) => {
  try {
    return !!navigator.canShare?.({ files });
  } catch {
    return false;
  }
};
function phMainLabel(text, busy = false) {
  const b = ph.el && $('[data-ph="download"]', ph.el);
  if (!b) return;
  $("span", b).textContent = text;
  b.classList.toggle("busy", busy);
}
/* The button's word when nothing is being typed. */
const phMainIdle = () => (ph.files ? (ph.files.share ? "Save or share" : "Save") : ph.making || "Download");
const phMainShow = () => !phTyping() && phMainLabel(phMainIdle(), !!ph.making);

async function phZip(list) {
  const files = {};
  for (const file of list) files[file.name] = new Uint8Array(await file.arrayBuffer());
  return new Blob([(await FFLATE()).zipSync(files, { level: 0 })], { type: "application/zip" });
}
async function phMake() {
  const d = cx.d, j = cx.j, gen = ph.filesGen;
  if (!d?.slides?.length || !j || ph.making) return;
  const key = phKey(d), n = d.slides.length, list = [];
  const live = () => ph.filesGen === gen && !!ph.el;
  const same = () => live() && phKey(cx.d) === key; // still the carousel they're of
  let made = null;
  try {
    const draw = await DRAW();
    for (let i = 0; i < n && same(); i++) {
      ph.making = `Making ${i + 1} of ${n}`;
      phMainShow();
      const blob = await draw.renderSlide(d, i, SLIDE_W);
      list.push(new File([blob], `${j.handle}-${String(i + 1).padStart(2, "0")}.png`, { type: "image/png" }));
    }
    if (list.length === n && same()) {
      const share = phCanShare(list);
      made = { list, key, share, zip: share ? null : await phZip(list), name: `${j.handle}-${j.id}.zip` };
    }
  } catch {
    made = null;
  }
  if (!live()) return; // closed meanwhile: whatever this was doing is gone
  ph.making = null;
  if (made && same()) {
    ph.files = made;
    clearTimeout(ph.filesT);
    ph.filesT = setTimeout(phFilesDrop, PH_FILES_TTL);
  } else if (same()) phToastSay("Couldn't make the pictures. Try again.");
  phMainShow();
}
function phFilesDrop() {
  clearTimeout(ph.filesT);
  if (!ph.files) return;
  ph.files = null;
  phMainShow();
}
/* Straight from the tap: the share menu, or the zip made ahead. Nothing is awaited before either. */
function phSave() {
  const f = ph.files;
  if (!f || ph.sharing) return;
  if (!f.share) {
    saveBlob(f.zip, f.name);
    return phToastSay("Downloaded");
  }
  ph.sharing = true;
  navigator
    .share({ files: f.list })
    .then(
      () => phToastSay("Saved"),
      async (e) => {
        if (e?.name === "AbortError") return;
        // The phone refused them: the zip instead, on the next tap (a download has to come from a tap too).
        try {
          f.zip = await phZip(f.list);
          f.share = false;
          phMainShow();
          phToastSay("Tap Save to download them");
        } catch {
          phToastSay("Couldn't save the pictures. Try again.");
        }
      },
    )
    .finally(() => (ph.sharing = false));
}
function phDownload() {
  if (ph.files && phKey(cx.d) === ph.files.key) return phSave();
  phFilesDrop();
  phMake();
}
/* Any change to the carousel after they're made: back to Download (called whenever the history changes). */
function phFilesCheck() {
  if (ph.files && cx.d && phKey(cx.d) !== ph.files.key) phFilesDrop();
}
/* The editor closing (or the phone view leaving): the pictures and anything still being made go. */
function phFilesReset() {
  clearTimeout(ph.filesT);
  ph.filesGen = (ph.filesGen || 0) + 1;
  ph.files = ph.making = null;
  ph.sharing = false;
}
/* A short note in the toast's place, without an Undo. */
function phToastSay(what) {
  const t = ph.el && $(".ph-toast", ph.el);
  if (!t) return;
  clearTimeout(ph.toastT);
  ph.toastLen = null;
  t.innerHTML = `<span>${esc(what)}</span>`;
  t.classList.add("on");
  ph.toastT = setTimeout(phToastHide, 2400);
}
