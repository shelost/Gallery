// What the Mac's carousels cost, counted from the calls themselves, never from the OpenRouter key's bill:
// the sandbox runs on Stan's company key, whose usage is mostly everyone else's.
//
// A Mac job spends in two places, both priced by OpenRouter's own figure (`usage.cost`):
//  - Stanley in the sandbox: every model call he makes lands in his tenant's usage_ledger
//    (`gen:<generation id>` rows) in the sandbox's local Durable Object storage. A row counts when it falls
//    inside a job's run (from its START to its end, plus 90 seconds for what he finishes after replying).
//  - generate.ts's own calls (the plan, the logic check): the runner preloads audit-cost-tap.mjs into it,
//    which writes each reply's cost to a file; take() keeps them in _spend/scripts.json.
// Everything is counted again from those sources each time, so a run is never counted twice and a late
// row still lands. The result is _spend/mac.json (local, and Blob when BLOB_READ_WRITE_TOKEN is set).
//
// Backfill or refresh by hand: SAHASRA_DIR=/path/to/sahasra node --env-file=.env.blob scripts/audit-spend.mjs
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { get, put } from '@vercel/blob';

const FILES = 'audit-data/files';
const AFTER = 90_000;
const BEFORE = 5_000;
export const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const cents = (n) => Math.round(n * 1e4) / 1e4;

export async function readJson(rel, token) {
	const local = await readFile(join(FILES, rel), 'utf8').then(JSON.parse, () => null);
	if (local || !token) return local;
	const got = await get(`audit/${rel}`, { access: 'private', token, useCache: false }).catch(() => null);
	return got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : null;
}
export async function writeJson(rel, value, token) {
	const body = JSON.stringify(value, null, 1);
	await mkdir(dirname(join(FILES, rel)), { recursive: true });
	await writeFile(join(FILES, rel), body);
	if (token) await put(`audit/${rel}`, body, { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
}

/* Every carousel run the Mac has made, finished or not: <handle>/gens/<id>, whose id starts with its start time. */
async function runs(audit) {
	const out = [];
	for (const handle of await readdir(audit).catch(() => [])) {
		const gens = join(audit, handle, 'gens');
		for (const id of await readdir(gens).catch(() => [])) {
			const start = parseInt(id.split('-')[0], 36);
			if (!Number.isFinite(start) || start < 1.7e12) continue;
			const dir = join(gens, id);
			const run = await readFile(join(dir, 'run.json'), 'utf8').then(JSON.parse, () => null);
			let end = run ? start + (Number(run.seconds) || 0) * 1000 : start;
			if (!run) for (const f of await readdir(dir).catch(() => [])) end = Math.max(end, (await stat(join(dir, f))).mtimeMs);
			const planned = !!run?.plan || (await stat(join(dir, 'plan.json')).then(() => true, () => false));
			out.push({ key: `${handle}/${id}`, start, end, planned });
		}
	}
	return out;
}

/* Stanley's priced calls in the sandbox: each tenant root's usage_ledger (a facet's file has a .<n> suffix and none). */
async function stanleyCalls(sahasra) {
	const dir = join(sahasra, '.wrangler/state/v3/do/sahasra-SahasraAgent');
	const rows = [];
	for (const name of await readdir(dir).catch(() => [])) {
		if (!/^[0-9a-f]{64}\.sqlite$/.test(name)) continue;
		let db;
		try {
			db = new DatabaseSync(join(dir, name), { readOnly: true });
			const has = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'usage_ledger'").get();
			if (has) rows.push(...db.prepare("SELECT key, at, cost_usd AS cost FROM usage_ledger WHERE kind = 'model_cost'").all());
		} catch {
			/* a file being written can't be read this time; the next count reads it */
		} finally {
			db?.close();
		}
	}
	return rows;
}

export async function recount({ sahasra, audit = join(sahasra, '.context/audit'), token = process.env.BLOB_READ_WRITE_TOKEN } = {}) {
	const [jobs, calls, scripts] = await Promise.all([runs(audit), stanleyCalls(sahasra), readJson('_spend/scripts.json', token).then((s) => s || {})]);
	jobs.sort((a, b) => a.start - b.start);
	const days = {};
	const day = (d) => (days[d] ??= { stanley: 0, scripts: 0, jobs: 0 });
	const perJob = Object.fromEntries(jobs.map((j) => [j.key, { day: utcDay(j.start), stanley: 0, scripts: 0 }]));
	for (const j of jobs) day(utcDay(j.start)).jobs++;
	let outside = 0;
	const seen = new Set();
	for (const c of calls) {
		if (seen.has(c.key)) continue;
		seen.add(c.key);
		const cost = Number(c.cost) || 0;
		const hit = jobs.filter((j) => c.at >= j.start - BEFORE && c.at <= j.end + AFTER);
		if (!hit.length) {
			outside += cost;
			continue;
		}
		day(utcDay(c.at)).stanley += cost;
		// Two runs at once share a call they both could have made.
		for (const j of hit) perJob[j.key].stanley += cost / hit.length;
	}
	let noCost = 0;
	for (const [key, s] of Object.entries(scripts)) {
		day(utcDay(s.at)).scripts += s.cost || 0;
		noCost += s.unpriced || 0;
		(perJob[key] ??= { day: utcDay(s.at), stanley: 0, scripts: 0 }).scripts += s.cost || 0;
	}
	const unplanned = jobs.filter((j) => j.planned && !scripts[j.key]).length;
	const notCounted = [
		unplanned && `Planning and checks for ${unplanned} Mac jobs (made before their cost was recorded)`,
		noCost && `${noCost} Mac script calls with no cost given`,
		outside > 0.005 && `$${outside.toFixed(2)} of sandbox use outside any job`,
		'Analysis and batch scripts'
	].filter(Boolean);
	for (const d of Object.values(days)) Object.assign(d, { stanley: cents(d.stanley), scripts: cents(d.scripts) });
	for (const j of Object.values(perJob)) Object.assign(j, { stanley: cents(j.stanley), scripts: cents(j.scripts) });
	const out = { updatedAt: new Date().toISOString(), days, jobs: perJob, outside: cents(outside), notCounted };
	await writeJson('_spend/mac.json', out, token);
	return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const sahasra = process.env.SAHASRA_DIR;
	if (!sahasra) throw new Error('Set SAHASRA_DIR to the sahasra checkout that runs the sandbox.');
	const out = await recount({ sahasra, audit: process.env.AUDIT_DIR || undefined });
	const total = (f) => Object.values(out.days).reduce((n, d) => n + f(d), 0);
	for (const [d, v] of Object.entries(out.days).sort()) console.log(d, `stanley $${v.stanley.toFixed(2)}`, `scripts $${v.scripts.toFixed(2)}`, `${v.jobs} jobs`);
	console.log(`all time $${total((d) => d.stanley + d.scripts).toFixed(2)} · outside jobs $${out.outside.toFixed(2)}`);
	console.log('not counted:', out.notCounted.join('; '));
}
