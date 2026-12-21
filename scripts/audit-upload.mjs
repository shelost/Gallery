// Uploads the /audit page's data (audit-data/files, gitignored) to the private Vercel Blob store.
// Run: BLOB_READ_WRITE_TOKEN=… node scripts/audit-upload.mjs [folder …]   (or after `vercel env pull`, with --env-file=.env.local)
// Only files changed since the last upload go up (audit-data/.uploaded.json keeps their sizes and times);
// name folders (e.g. jayhoovy _gens) to upload just those.
// A creator whose analysis.json or examples/ changed is checked first by the publish gate (audit-gate/validate.mjs):
// if a post it lists would show a missing, small, dim or screenshot tile, nothing goes up. --no-gate skips it.
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { put } from '@vercel/blob';
import { localSource, report, validateHandle } from './audit-gate/validate.mjs';

const ROOT = 'audit-data/files';
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) throw new Error('Set BLOB_READ_WRITE_TOKEN first.');

async function* walk(dir) {
	for (const e of await readdir(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) yield* walk(p);
		// The page asks for .jpg wherever a .png was recompressed, so the .png stays local.
		else if (!e.name.startsWith('.') && !(p.endsWith('.png') && existsSync(p.replace(/\.png$/, '.jpg')))) yield p;
	}
}

const SEEN = 'audit-data/.uploaded.json';
const seen = JSON.parse(await readFile(SEEN, 'utf8').catch(() => '{}'));
const gate = !process.argv.includes('--no-gate');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const files = [];
for await (const f of walk(ROOT)) {
	const rel = relative(ROOT, f);
	// Grades, picks, progress, the engine description and the sandbox queue are written live, on the site and by the scripts: never overwrite them.
	if (rel === '_grades.json' || rel === '_picks.json' || rel === '_jobs.json' || rel === '_progress.json' || rel === '_runner.json' || rel === '_engine.json' || rel.startsWith('_queue/')) continue;
	if (only.length && !only.some((o) => rel === o || rel.startsWith(`${o}/`))) continue;
	const { size, mtimeMs } = await stat(f);
	if (seen[rel] !== `${size}:${mtimeMs}`) files.push([f, rel, `${size}:${mtimeMs}`]);
}
console.log(files.length, 'changed files to upload');
const posts = new Set(files.map(([, rel]) => rel.match(/^([\w.]+)\/(analysis\.json$|examples\/)/)?.[1]).filter(Boolean));
if (gate && posts.size) {
	const results = [];
	for (const h of posts) results.push({ handle: h, ...(await validateHandle(localSource(ROOT), h)) });
	report(results);
	if (results.some((r) => r.problems.length)) {
		console.error('Nothing uploaded: fix the posts above, or hide them in <handle>/trained/page.json. --no-gate uploads anyway.');
		process.exit(1);
	}
}
let done = 0;
await Promise.all(
	Array.from({ length: 8 }, async () => {
		while (files.length) {
			const [f, rel, mark] = files.pop();
			await put(`audit/${rel}`, await readFile(f), { access: 'private', token, addRandomSuffix: false, allowOverwrite: true });
			seen[rel] = mark;
			if (++done % 50 === 0) console.log(done, 'uploaded');
		}
	})
);
await writeFile(SEEN, JSON.stringify(seen));
console.log(done, 'files uploaded');
