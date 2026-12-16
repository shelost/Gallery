// Uploads the /audit page's data (audit-data/files, gitignored) to the private Vercel Blob store.
// Run: BLOB_READ_WRITE_TOKEN=… node scripts/audit-upload.mjs   (or after `vercel env pull`, with --env-file=.env.local)
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { put } from '@vercel/blob';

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

const files = [];
for await (const f of walk(ROOT)) files.push(f);
let done = 0;
await Promise.all(
	Array.from({ length: 8 }, async () => {
		while (files.length) {
			const f = files.pop();
			const pathname = `audit/${relative(ROOT, f)}`;
			await put(pathname, await readFile(f), { access: 'private', token, addRandomSuffix: false, allowOverwrite: true });
			if (++done % 50 === 0) console.log(done, 'uploaded');
		}
	})
);
console.log(done, 'files uploaded');
