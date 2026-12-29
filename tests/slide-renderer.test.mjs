/* Which renderer draws the slide pictures on /slides/internal/create and the Studio (DRAW in audit-sandbox.js and
   audit-studio.js). The editor's bundle carries the renderer the editor draws and types with; audit-render.js is an
   older copy whose boxes stood up to ~60 px off the editor's (Dec 24: a slide opened with its first line's box 9 px
   short, then grew when clicked). Each way it could come back, all silent (a picture still shows, just not the
   editor's):
   - a slide picture (the list, the slide an open grows out of, Download, the Studio) drawn by the older copy;
   - Download drawing with the editor's renderer only once the full-screen editor has loaded it (#135), so a visit
     that never opened it saves boxes a few px off;
   - the loader keeping the older copy for good after one failed load of the bundle, or using a bundle that has no
     renderSlide;
   - the loader taking the whole editor bundle (three times the bytes) when the renderer alone, audit-editor-draw.js,
     is there, or giving up on the editor's renderer when only the renderer alone is missing;
   - a reveal or selection frame placed on the older copy's boxes over a slide the editor's renderer drew.
   The pixels themselves are checked by scripts/audit-editor/textbox-check.mjs against a server with the bundle. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../src/lib/audit/js/${f}`, import.meta.url), "utf8");
const FILES = ["audit-sandbox.js", "audit-studio.js", "audit-viewer.js", "audit-create.js", "audit-layout.js", "audit-app.js", "audit-quality.js"];

/* The loader's own source, run with a stand-in for import(). */
function loader(file) {
  const src = read(file);
  const m = /const drawWith = [^\n]*\n\s*const DRAW = \(\) => \(window\.__auditDraw \?\?= import\("\/audit\/js\/audit-editor-draw\.js"\)[\s\S]*?RENDER\(\)\)\)\);/.exec(src);
  assert.ok(m, `${file} defines DRAW, loading the editor's renderer`);
  return (importer, RENDER, window = {}) => new Function("window", "__import", "RENDER", `${m[0].replaceAll("import(", "__import(")}\nreturn DRAW;`)(window, importer, RENDER);
}

const OLD = { renderSlide: () => "old", textBoxes: () => [] };
const RENDER = () => Promise.resolve(OLD);

for (const file of ["audit-sandbox.js", "audit-studio.js"]) {
  test(`${file}: DRAW hands over the editor's renderer`, async () => {
    const editor = { renderSlide: () => "editor" };
    const DRAW = loader(file)(async () => editor, RENDER);
    assert.equal(await DRAW(), editor);
  });

  test(`${file}: a bundle that failed to load falls back once, and is asked for again next time`, async () => {
    const editor = { renderSlide: () => "editor" };
    let fail = true;
    const window = {};
    const DRAW = loader(file)(async () => { if (fail) throw new Error("offline"); return editor; }, RENDER, window);
    assert.equal(await DRAW(), OLD);
    fail = false;
    assert.equal(await DRAW(), editor);
  });

  test(`${file}: a bundle without renderSlide draws with the older copy`, async () => {
    const DRAW = loader(file)(async () => ({ mountActionBox() {} }), RENDER);
    assert.equal(await DRAW(), OLD);
  });

  test(`${file}: the renderer alone is taken when it is there, and the whole bundle is never asked for`, async () => {
    const draw = { renderSlide: () => "draw" }, asked = [];
    const DRAW = loader(file)(async (path) => { asked.push(path); return path.endsWith("-draw.js") ? draw : { renderSlide: () => "editor" }; }, RENDER);
    assert.equal(await DRAW(), draw);
    assert.deepEqual(asked, ["/audit/js/audit-editor-draw.js"]);
  });

  test(`${file}: without the renderer alone, the whole bundle draws`, async () => {
    const editor = { renderSlide: () => "editor" };
    const DRAW = loader(file)(async (path) => { if (path.endsWith("-draw.js")) throw new Error("404"); return editor; }, RENDER);
    assert.equal(await DRAW(), editor);
  });
}

test("every slide picture is drawn through DRAW, never the older copy", () => {
  for (const file of FILES) {
    const src = read(file);
    for (const m of src.matchAll(/renderSlide\(/g)) {
      const before = src.slice(Math.max(0, m.index - 400), m.index);
      const draw = before.lastIndexOf("DRAW()"), old = before.lastIndexOf("RENDER()");
      assert.ok(draw >= 0 && draw > old, `${file}: renderSlide at ${src.slice(0, m.index).split("\n").length} is not reached through DRAW()`);
    }
  }
});

test("Download draws through DRAW, whether or not the editor was opened", () => {
  const src = read("audit-sandbox.js");
  const zip = /async function zipSlides[\s\S]*?\n}\n/.exec(src)?.[0];
  assert.ok(zip, "zipSlides is there");
  assert.match(zip, /DRAW\(\)\.then\(\(r\) => r\.renderSlide\(/);
  assert.doesNotMatch(zip, /__auditEditor/, "Download must not wait on the full-screen editor having loaded");
});

test("a new line's reveal and frame use the boxes of the renderer that drew its slide", () => {
  const src = read("audit-sandbox.js");
  const at = src.indexOf("R.textBoxes(");
  assert.ok(at > 0);
  const before = src.slice(Math.max(0, at - 3000), at);
  assert.match(before, /const D = await DRAW\(\), R = typeof D\.textBoxes === "function" \? D : await RENDER\(\);/);
});
