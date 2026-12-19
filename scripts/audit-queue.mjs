// Asks for carousels the way the page does, from this machine: to the cloud generator by default,
// several at once, or with --mac to the Mac sandbox's queue (scripts/audit-runner.mjs takes those).
//
//   node scripts/audit-queue.mjs <handle> "<prompt>" ["<prompt>" ...]
//   node --env-file=.env.blob scripts/audit-queue.mjs --mac <handle> "<prompt>" ...
//
// The cloud's address and token are read from ~/.config/ovid-cloud/ (url, token), never from this
// repository, and never printed. A batch goes in as the operator: the page's per-visitor limits
// don't apply to it, its daily spending cap and queue limit still do. Both are marked `source: 'script'`,
// so a prompt someone types on the page goes ahead of them (src/lib/audit/queue-order.js).
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const mac = args[0] === '--mac';
const [handle, ...prompts] = mac ? args.slice(1) : args;
if (!handle || !prompts.length) throw new Error('usage: [--mac] <handle> "<prompt>" ...');

if (mac) {
	const { put } = await import('@vercel/blob');
	const token = process.env.BLOB_READ_WRITE_TOKEN;
	if (!token) throw new Error('Run with --env-file=.env.blob to reach the Mac queue');
	for (const prompt of prompts) {
		const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
		await put(`audit/_queue/${id}.json`, JSON.stringify({ id, handle, prompt, source: 'script', status: 'queued', at: new Date().toISOString() }, null, 1), { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
		console.log(id, 'mac', handle, prompt);
		await new Promise((r) => setTimeout(r, 5));
	}
} else {
	const dir = join(homedir(), '.config/ovid-cloud');
	const url = (process.env.OVID_URL || (await readFile(join(dir, 'url'), 'utf8'))).trim().replace(/\/$/, '');
	const token = (await readFile(join(dir, 'token'), 'utf8')).trim();
	for (const prompt of prompts) {
		const res = await fetch(`${url}/jobs`, {
			method: 'POST',
			headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-ovid-visitor': 'operator' },
			body: JSON.stringify({ handle, prompt, source: 'script' })
		});
		const body = await res.json().catch(() => ({}));
		console.log(body.item ? `${body.item.id} cloud ${handle} ${prompt}` : `refused (${body.reason || body.error || res.status}): ${handle} ${prompt}`);
	}
}
