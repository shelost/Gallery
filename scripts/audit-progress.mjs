// Reports one step of a creator's audit pipeline to the /audit page's progress timeline.
// Run: node --env-file=.env.local scripts/audit-progress.mjs <handle> <step> <running|done|failed|pending> [note]
// It writes audit-data/files/_progress.json, and the Blob copy too when BLOB_READ_WRITE_TOKEN is set.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { get, put } from '@vercel/blob';

/* The steps every creator goes through, in order; the page draws them as one line. */
export const STEPS = ['capture', 'read', 'fit', 'detext', 'layout', 'study', 'generate', 'publish'];
const [handle, step, status, note = ''] = process.argv.slice(2);
if (!handle || !STEPS.includes(step) || !['pending', 'running', 'done', 'failed'].includes(status))
	throw new Error(`Usage: audit-progress.mjs <handle> <${STEPS.join('|')}> <pending|running|done|failed> [note]`);

const LOCAL = 'audit-data/files/_progress.json';
const token = process.env.BLOB_READ_WRITE_TOKEN;

async function read() {
	if (token) {
		const got = await get('audit/_progress.json', { access: 'private', token, useCache: false }).catch(() => null);
		if (got?.statusCode === 200) return JSON.parse(await new Response(got.stream).text());
	}
	return JSON.parse(await readFile(LOCAL, 'utf8').catch(() => '{}'));
}

const progress = await read();
const at = new Date().toISOString();
const run = (progress[handle] ??= { steps: {} });
run.steps[step] = { status, at, ...(note ? { note } : {}) };
run.updatedAt = at;
const body = JSON.stringify(progress, null, 1);
await mkdir(dirname(LOCAL), { recursive: true });
await writeFile(LOCAL, body);
if (token) await put('audit/_progress.json', body, { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
console.log(`${handle} ${step} ${status}${note ? `: ${note}` : ''}`);
