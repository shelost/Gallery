// Runs the carousels asked for in the /audit Sandbox, on the machine that has the Stanley sandbox.
// Run: SAHASRA_DIR=/path/to/sahasra node --env-file=.env.blob scripts/audit-runner.mjs
// It takes queued requests, up to CONCURRENCY (default 3) at once, from _queue/ (the Blob store when BLOB_READ_WRITE_TOKEN is set,
// and the local audit-data/ too), runs scripts/assembly-audit/generate.ts in the sahasra checkout against
// the sandbox on SANDBOX_PORT (default 8810), copies the carousel into audit-data/, adds it to
// _gens/state.json, uploads both, and marks the request done. _runner.json says it is online.
// A request typed on the page goes before anything a script queued (src/lib/audit/queue-order.js).
// While a carousel is written, its request carries what is real so far, for the page to draw: the plan
// (`plan`: its shape, claim and slide count, once plan.json is written) and each new draft (`live`).
// --dry-run prints the queue in the order it would be taken, and changes nothing.
import { spawn } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { get, list, put } from '@vercel/blob';
import { takeOrder } from '../src/lib/audit/queue-order.js';
import { readJson, recount, writeJson } from './audit-spend.mjs';

const DRY = process.argv.includes('--dry-run');
const SAHASRA = process.env.SAHASRA_DIR;
if (!SAHASRA && !DRY) throw new Error('Set SAHASRA_DIR to the sahasra checkout that runs the sandbox.');
const AUDIT = process.env.AUDIT_DIR || join(SAHASRA || '.', '.context/audit');
const PORT = process.env.SANDBOX_PORT || '8810';
const FILES = 'audit-data/files';
const token = process.env.BLOB_READ_WRITE_TOKEN;

const readLocal = (rel) => readFile(join(FILES, rel), 'utf8').then(JSON.parse, () => null);
async function writeLocal(rel, value) {
	await mkdir(dirname(join(FILES, rel)), { recursive: true });
	await writeFile(join(FILES, rel), JSON.stringify(value, null, 1));
}
async function readBlob(rel) {
	const got = await get(`audit/${rel}`, { access: 'private', token, useCache: false }).catch(() => null);
	return got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : null;
}
const writeBlob = (rel, value) => put(`audit/${rel}`, JSON.stringify(value, null, 1), { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
/* An item is written back to the store it came from, one write at a time, so an older copy never lands last. */
const saving = new Map();
const save = (item) => {
	const write = () => (item.from === 'blob' ? writeBlob(`_queue/${item.id}.json`, strip(item)) : writeLocal(`_queue/${item.id}.json`, strip(item)));
	const next = (saving.get(item.id) || Promise.resolve()).then(write, write);
	saving.set(item.id, next.catch(() => {}));
	return next;
};
const strip = ({ from, ...rest }) => rest;

async function queued(statuses = ['queued']) {
	const local = await readdir(join(FILES, '_queue')).catch(() => []);
	const items = (await Promise.all(local.filter((n) => n.endsWith('.json')).map((n) => readLocal(`_queue/${n}`)))).filter(Boolean).map((i) => ({ ...i, from: 'local' }));
	if (token) {
		const { blobs } = await list({ prefix: 'audit/_queue/', token, limit: 1000 });
		for (const b of blobs) {
			const i = await readBlob(b.pathname.slice('audit/'.length));
			if (i) items.push({ ...i, from: 'blob' });
		}
	}
	// A prompt typed on the page first, then the scripts' requests in their order (src/lib/audit/queue-order.js).
	return items.filter((i) => statuses.includes(i.status)).sort(takeOrder);
}

const MAX = Math.max(1, Number(process.env.CONCURRENCY) || 3);
// Runs start this far apart, so two never sign in to the sandbox at the same moment.
const STAGGER = 15_000;
const running = new Set();
async function heartbeat() {
	const r = { at: new Date().toISOString(), busy: running.size > 0, running: running.size, max: MAX };
	await writeLocal('_runner.json', r);
	if (token) await writeBlob('_runner.json', r).catch(() => {});
}
// A helper that hangs (a dropped connection) is stopped after five minutes so the queue keeps moving.
const node = (args) => new Promise((ok) => spawn('node', [...(token ? ['--env-file=.env.blob'] : []), ...args], { stdio: 'ignore', timeout: 300_000 }).on('close', ok));
const progress = (handle, status, note = '') => node(['scripts/audit-progress.mjs', handle, 'generate', status, note]);

const shown = new Set();
/* The carousel so far while Stanley assembles it (its live draft), put where the page can draw it. */
async function showLive(item, id, n) {
	const rel = `${item.handle}/gens/${id}/live.json`;
	const body = await readFile(join(AUDIT, rel));
	await mkdir(dirname(join(FILES, rel)), { recursive: true });
	// The photos it has picked so far, saved beside it by generate.ts; each goes up once.
	const photos = `${item.handle}/gens/${id}/photos`;
	for (const name of await readdir(join(AUDIT, photos)).catch(() => [])) {
		const p = `${photos}/${name}`;
		if (shown.has(p)) continue;
		const bytes = await readFile(join(AUDIT, p));
		await mkdir(join(FILES, photos), { recursive: true });
		await writeFile(join(FILES, p), bytes);
		if (token) await put(`audit/${p}`, bytes, { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg' });
		shown.add(p);
	}
	await writeFile(join(FILES, rel), body);
	if (token) await put(`audit/${rel}`, body, { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
	Object.assign(item, { jobId: id, live: n, liveAt: item.liveAt ?? new Date().toISOString() });
	await save(item);
}

// Why a generator that crashed stopped: its `error: …` line, not the runtime's trailer ("Bun v1.4.4
// (macOS arm64)") or a stack frame, which is all the last line holds after a crash.
const crashReason = (out) => {
	const lines = out.split('\n').map((l) => l.trim()).filter(Boolean);
	const said = lines.findLast((l) => /^(error|\w*Error)\b:?/.test(l));
	return said || lines.findLast((l) => !/^(Bun v|Node\.js v|at |\^|\d+ \|)/.test(l)) || 'no output';
};

/* The argument generate.ts planned (plan.json, written before Stanley starts): its shape, claim and slide count go on the request. */
async function watchPlan(item, id, until) {
	const file = join(AUDIT, item.handle, 'gens', id, 'plan.json');
	while (!until.done) {
		const plan = await readFile(file, 'utf8').then(JSON.parse, () => null);
		if (plan?.claim) {
			const beats = Array.isArray(plan.beats) ? plan.beats.length : 0;
			Object.assign(item, { plan: { shape: String(plan.shape || '').slice(0, 80), claim: String(plan.claim).slice(0, 300), slides: beats + 2 }, planAt: new Date().toISOString() });
			return save(item);
		}
		await new Promise((r) => setTimeout(r, 1000));
	}
}

/*
 * generate.ts prints START <handle>/gens/<id> when it begins, LIVE <handle>/gens/<id> <n> each time
 * the carousel's draft changes, and DONE <handle>/gens/<id> … or FAIL <handle>/gens/<id> <reason> at the end.
 */
/*
 * What the team said on the Jobs page (_jobs.json: notes and Remove, keyed <handle>/<id>) becomes the
 * creator's feedback.json before each run; generate.ts hands it to Stanley as rules and things to avoid.
 * A job made on the Mac has its prompt and slide text beside it in run.json.
 */
async function writeFeedback(handle) {
	const edits = (token ? await readBlob('_jobs.json') : await readLocal('_jobs.json')) || {};
	const notes = [], removed = [];
	for (const [key, edit] of Object.entries(edits)) {
		const [h, id] = key.split('/');
		if (h !== handle || !id) continue;
		const run = await readFile(join(AUDIT, h, 'gens', id, 'run.json'), 'utf8').then(JSON.parse, () => ({}));
		for (const f of edit.feedback ?? []) if (f?.text?.trim()) notes.push({ prompt: run.prompt, text: f.text.trim(), at: f.at });
		if (edit.status === 'removed') removed.push({ prompt: run.prompt, texts: run.texts ?? [] });
	}
	const file = join(AUDIT, handle, 'feedback.json');
	if (!notes.length && !removed.length) return rm(file, { force: true });
	await writeFile(file, JSON.stringify({ notes, removed }, null, 1));
}

/*
 * What a job's own model calls cost (the plan, the logic check): audit-cost-tap.mjs, preloaded into
 * generate.ts, writes each reply's cost to <tap>; it is kept in _spend/scripts.json under the job, and the
 * Mac's spending is counted again (audit-spend.mjs), with Stanley's calls from the sandbox's ledger.
 */
const TAP = join(import.meta.dirname, 'audit-cost-tap.mjs');
const tapFile = (item) => join(FILES, '_spend', 'taps', `${item.id}.jsonl`);
async function keepCost(item, jobId) {
	const lines = (await readFile(tapFile(item), 'utf8').catch(() => '')).split('\n').filter(Boolean).map((l) => JSON.parse(l));
	await rm(tapFile(item), { force: true });
	const scripts = (await readJson('_spend/scripts.json', token)) || {};
	if (lines.length) {
		const cost = lines.reduce((n, l) => n + (l.cost || 0), 0);
		scripts[`${item.handle}/${jobId || item.id}`] = { at: lines[0].at, cost, calls: lines.length, unpriced: lines.filter((l) => l.cost == null).length };
		await writeJson('_spend/scripts.json', scripts, token);
	}
	await recount({ sahasra: SAHASRA, audit: AUDIT, token });
}

function generate(item) {
	return new Promise((ok) => {
		const env = { ...process.env, CONDUCTOR_PORT: PORT, AUDIT_DIR: AUDIT, PARALLEL: '1', OVID_COST_FILE: join(process.cwd(), tapFile(item)) };
		const child = spawn('bun', ['--preload', TAP, 'scripts/assembly-audit/generate.ts', item.handle, item.prompt], { cwd: SAHASRA, env });
		let out = '';
		let showing = false;
		let ended = { done: true };
		child.stdout.on('data', (d) => {
			out += d;
			// The run's id as soon as it starts, so the plan can be read the moment it is written. A run that
			// starts over (a spent sign-in) prints a new START: its plan is the one shown.
			const start = [...String(d).matchAll(/^START \S+\/gens\/(\S+)$/gm)].at(-1);
			if (start && start[1] !== item.jobId) {
				ended.done = true;
				ended = { done: false };
				Object.assign(item, { jobId: start[1], plan: undefined, planAt: undefined, live: undefined });
				save(item).catch(() => {});
				watchPlan(item, start[1], ended).catch(() => {});
			}
			// Only the newest draft, and one at a time: a slow upload skips drafts rather than queueing them.
			const last = [...String(d).matchAll(/^LIVE \S+\/gens\/(\S+) (\d+)$/gm)].at(-1);
			if (!last || showing) return;
			showing = true;
			showLive(item, last[1], Number(last[2])).catch(() => {}).finally(() => (showing = false));
		});
		child.stderr.on('data', (d) => (out += d));
		child.on('close', () => {
			ended.done = true;
			const done = out.match(/^DONE \S+\/gens\/(\S+)/m), fail = out.match(/^FAIL \S+\/gens\/\S+ (.*)$/m);
			const started = [...out.matchAll(/^START \S+\/gens\/(\S+)$/gm)].at(-1)?.[1];
			ok(done ? { id: done[1] } : { error: (fail?.[1] || crashReason(out)).slice(0, 200), started });
		});
	});
}

// Runs finish in any order: each change to the shared jobs list waits for the one before it.
let jobsList = Promise.resolve();
const inOrder = (fn) => (jobsList = jobsList.then(fn, fn));

async function take(item) {
	await heartbeat();
	Object.assign(item, { status: 'running', startedAt: new Date().toISOString() });
	await save(item);
	await progress(item.handle, 'running', item.prompt.slice(0, 80));
	await writeFeedback(item.handle).catch((e) => console.log(item.handle, 'feedback not read:', e.message));
	await mkdir(dirname(tapFile(item)), { recursive: true });
	await rm(tapFile(item), { force: true });
	const r = await generate(item);
	if (r.id) {
		const from = join(AUDIT, item.handle, 'gens', r.id), to = join(FILES, item.handle, 'gens', r.id);
		await rm(to, { recursive: true, force: true });
		await cp(from, to, { recursive: true });
		const run = JSON.parse(await readFile(join(from, 'run.json'), 'utf8'));
		const live = await readFile(join(from, 'carousel.json')).then(() => true, () => false);
		const now = new Date().toISOString();
		await inOrder(async () => {
			const state = (await readLocal('_gens/state.json')) || { jobs: [], accounts: [], libraries: {} };
			state.jobs.unshift({ id: r.id, handle: item.handle, prompt: run.prompt || item.prompt, status: 'done', slides: run.slides, texts: run.texts || [], reply: run.reply || '', seconds: run.seconds, createdAt: now, endedAt: now, from: 'sandbox', carousel: live });
			await writeLocal('_gens/state.json', state);
			if (token) await node(['scripts/audit-upload.mjs', `${item.handle}/gens/${r.id}`, '_gens']);
		});
		Object.assign(item, { status: 'done', jobId: r.id, endedAt: now, live: undefined });
		await progress(item.handle, 'done', `${run.slides.length} slides`);
	} else {
		Object.assign(item, { status: 'failed', error: r.error, endedAt: new Date().toISOString() });
		await progress(item.handle, 'failed', r.error);
	}
	await save(item);
	await inOrder(() => keepCost(item, r.id || r.started)).catch((e) => console.log(item.handle, 'cost not counted:', e.message));
	console.log(item.handle, item.status, item.jobId || item.error || '');
}

if (DRY) {
	// What the runner would take next, in order, without taking it: nothing is written.
	const order = await queued();
	for (const [n, i] of order.entries()) console.log(`${n + 1}. ${i.source === 'manual' ? 'manual' : 'script'} ${i.at} ${i.from} ${i.id} ${i.handle}: ${String(i.prompt).slice(0, 60)}`);
	if (!order.length) console.log('Nothing queued.');
	process.exit(0);
}
setInterval(() => heartbeat().catch(() => {}), 20000);
await heartbeat();
// A request left running by a runner that stopped mid-carousel goes back in the queue.
for (const item of await queued(['running']).catch(() => [])) {
	Object.assign(item, { status: 'queued', live: undefined, jobId: undefined, plan: undefined, planAt: undefined, liveAt: undefined });
	await save(item);
}
// What the Mac has spent so far, counted again at start, so a restart picks up runs made while it was off.
await recount({ sahasra: SAHASRA, audit: AUDIT, token }).catch((e) => console.log('spending not counted:', e.message));
console.log(`Waiting for sandbox requests, up to ${MAX} at once…`);
// A sandbox that is down or restarting is waited for, rather than failing every request in the queue.
const sandboxUp = () => fetch(`http://127.0.0.1:${PORT}/`, { signal: AbortSignal.timeout(10_000) }).then(() => true, () => false);
let started = 0;
for (;;) {
	const free = running.size < MAX && Date.now() - started >= STAGGER && (await sandboxUp());
	const next = free && (await queued().catch((e) => (console.error(e.message), []))).find((i) => !running.has(i.id));
	if (!next) {
		await new Promise((r) => setTimeout(r, 5000));
		continue;
	}
	running.add(next.id);
	started = Date.now();
	take(next)
		.catch((e) => console.error(e))
		.finally(() => {
			running.delete(next.id);
			heartbeat().catch(() => {});
		});
}
