/* ---------- Download on a phone (audit-phone.js) ----------
   The first tap makes the pictures, one per slide, from the carousel as it is now (the button counts them). The
   share sheet can only open from a tap, so once they are made the button says "Save or share": the next tap opens
   the phone's share menu with the pictures (Save to Photos is in it), straight from that tap. Where the phone can't
   share pictures, it says "Save" and the tap downloads them as one zip, as on a computer. Any change to the
   carousel after they are made, or 2 minutes, sets the button back to Download. */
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
const phMainIdle = () => (ph.files ? (ph.files.share ? "Save or share" : "Save") : ph.making ? ph.making : "Download");

async function phMake() {
  const d = cx.d, j = cx.j;
  if (!d?.slides?.length || !j || ph.making) return;
  const at = ph.undo.length + ":" + ph.redo.length;
  const n = d.slides.length, files = [];
  const say = (i) => {
    ph.making = `Making ${Math.min(i + 1, n)} of ${n}`;
    if (!phTyping()) phMainLabel(ph.making, true);
  };
  try {
    const draw = await DRAW();
    for (let i = 0; i < n; i++) {
      say(i);
      const blob = await draw.renderSlide(d, i, SLIDE_W);
      files.push(new File([blob], `${j.handle}-${String(i + 1).padStart(2, "0")}.png`, { type: "image/png" }));
      if (cx.d !== d || !ph.el) break; // changed while it was making them: they'd be stale
    }
  } catch {
    files.length = 0;
  }
  ph.making = null;
  if (!ph.el) return;
  if (cx.d !== d || files.length !== n) {
    ph.files = null;
    phMainLabel(phTyping() ? "Done" : "Download");
    if (files.length !== n && cx.d === d) phToastSay("Couldn't make the pictures. Try again.");
    return;
  }
  ph.files = { list: files, d, at, share: phCanShare(files), made: Date.now(), zip: `${j.handle}-${j.id}.zip` };
  if (!phTyping()) phMainLabel(phMainIdle());
}
/* Straight from the tap: the share menu, or the zip. */
async function phSave() {
  const f = ph.files;
  if (!f) return;
  if (f.share) {
    try {
      await navigator.share({ files: f.list });
      phToastSay("Saved");
    } catch (e) {
      if (e?.name !== "AbortError") phSaveZip(f); // the share menu refused them: a plain download instead
    }
    return;
  }
  phSaveZip(f);
}
async function phSaveZip(f) {
  const files = {};
  for (const file of f.list) files[file.name] = new Uint8Array(await file.arrayBuffer());
  saveBlob(new Blob([(await FFLATE()).zipSync(files, { level: 0 })], { type: "application/zip" }), f.zip);
  phToastSay("Downloaded");
}
function phDownload() {
  const f = ph.files;
  if (f && cx.d === f.d && Date.now() - f.made < PH_FILES_TTL) return phSave();
  ph.files = null;
  phMake();
}
/* Any change after they're made: back to Download (called whenever the history changes). */
function phFilesCheck() {
  if (!ph.files || cx.d === ph.files.d) return;
  ph.files = null;
  if (!phTyping()) phMainLabel(phMainIdle());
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
