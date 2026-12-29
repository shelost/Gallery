/*
 * Bundles the carousel action box from sahasra's ovid engine (packages/ovid-engine/src/editor, the
 * editor Assembly's action box imports) for the /audit page:
 *
 *   OVID_DIR=<sahasra>/packages/ovid-engine bun --env-file=.env.blob scripts/audit-editor/build.mjs
 *
 * → audit-editor.js and audit-editor.css, in the private store under audit/_editor/ (when
 * BLOB_READ_WRITE_TOKEN is set) and in the gitignored audit-data/_editor/ for local runs. The bundle is
 * Stan's code, so it never goes in this public repo; /audit/js/ serves it behind the password. Nothing is copied: the entry is the
 * engine's own editor/mount.tsx, and every import resolves inside that sahasra checkout (run
 * `pnpm install` there first). OVID_DIR defaults to a sahasra checkout beside this repo. Rebuild after
 * the editor changes there.
 */
import { execFileSync } from "node:child_process";
import { put } from "@vercel/blob";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const ovid = resolve(process.env.OVID_DIR ?? join(repo, "../sahasra/packages/ovid-engine"));
const entry = join(ovid, "src/editor/mount.tsx");
if (!existsSync(entry)) {
	console.error(`No ovid engine editor at ${ovid}: set OVID_DIR to <sahasra>/packages/ovid-engine.`);
	process.exit(1);
}
/* `--dev`: a build for this machine's dev server only (audit-data/_editor-dev, read first by editorBundle in dev), never uploaded. */
const devOnly = process.argv.includes("--dev");
const out = join(repo, devOnly ? "audit-data/_editor-dev" : "audit-data/_editor");
mkdirSync(out, { recursive: true });
const token = devOnly ? undefined : process.env.BLOB_READ_WRITE_TOKEN;

/*
 * audit-editor-draw.js: the renderer alone, for pages that only draw slides (DRAW in audit-sandbox.js and
 * audit-studio.js), about a third of the bundle's size. Its entry is made here from mount.tsx's own re-exports of the
 * renderer (renderSlide, textBoxes, ...), with their paths made absolute, so it is always built from the same
 * commit as the editor and draws exactly what the editor draws. Nothing is written in the sahasra checkout.
 */
const mountSrc = readFileSync(entry, "utf8");
const drawExports = [...mountSrc.matchAll(/^export \{([^}]*)\} from '([^']*\/exportSlides)';$/gm)].map(
	([, names, from]) => `export {${names}} from ${JSON.stringify(resolve(dirname(entry), from))};`,
);
const drawDir = mkdtempSync(join(tmpdir(), "audit-editor-draw-"));
const drawEntry = join(drawDir, "audit-editor-draw.ts");
if (drawExports.length) writeFileSync(drawEntry, `${drawExports.join("\n")}\n`);
else console.warn("mount.tsx re-exports no renderer: audit-editor-draw.js is not built, and pages draw with the full bundle.");

const result = await Bun.build({
	entrypoints: drawExports.length ? [entry, drawEntry] : [entry],
	target: "browser",
	format: "esm",
	minify: true,
	splitting: false,
	define: { "process.env.NODE_ENV": '"production"' },
	naming: { entry: "[name].[ext]", asset: "[name]-[hash].[ext]" },
	outdir: mkdtempSync(join(tmpdir(), "audit-editor-")),
});
if (!result.success) {
	for (const log of result.logs) console.error(log);
	process.exit(1);
}
const rev = (() => {
	try {
		return execFileSync("git", ["-C", ovid, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
	} catch {
		return "unknown";
	}
})();
for (const file of result.outputs) {
	const name = file.path.split("/").pop().replace(/^mount\./, "audit-editor.");
	if (!/^audit-editor(-draw)?\.(js|css)$/.test(name) || name === "audit-editor-draw.css") {
		console.error(`Unexpected output ${name}: the bundle must be one .js and one .css, and the renderer one .js`);
		process.exit(1);
	}
	const body = readFileSync(file.path, "utf8");
	const head = `/* The ovid engine's carousel action box, built from sahasra ${rev} by scripts/audit-editor/build.mjs. Do not edit. */\n`;
	writeFileSync(join(out, name), head + body);
	if (token) await put(`audit/_editor/${name}`, head + body, { access: "private", token, addRandomSuffix: false, allowOverwrite: true, contentType: name.endsWith(".js") ? "text/javascript" : "text/css" });
	console.log(`${name}: ${(body.length / 1024).toFixed(0)} KB${token ? ", in the private store" : ", local only (no BLOB_READ_WRITE_TOKEN)"}`);
}
rmSync(dirname(result.outputs[0].path), { recursive: true, force: true });
rmSync(drawDir, { recursive: true, force: true });
