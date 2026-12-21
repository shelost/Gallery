// The publish gate for a creator's Posts: run it before (and after) putting <handle>/analysis.json or
// <handle>/examples/ in the private store. Every post the Posts tab lists must have its cover and slides in
// place, full size, a cover bright enough to read on the grid, and no tile that is a screenshot of Instagram.
//
//   node --env-file=.env.development.local scripts/audit-gate/validate.mjs [handle …]   the private store
//   node scripts/audit-gate/validate.mjs --local audit-data/files [handle …]             a folder laid out the same
//
// With no handle it checks every creator with an analysis.json. --json prints the findings as JSON; --all
// includes posts kept off the tab (<handle>/trained/page.json hide). Exits 1 with the reasons when anything
// fails, 2 when it couldn't run. It reads BLOB_READ_WRITE_TOKEN from the environment and never prints it.
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { measure, judge } from './checks.mjs';

/** Where the data lives: the private store, or a folder laid out like audit-data/files. */
export async function blobSource(token) {
	const { get, list } = await import('@vercel/blob');
	return {
		async read(path) {
			const got = await get(`audit/${path}`, { access: 'private', token, useCache: false }).catch(() => null);
			return got?.statusCode === 200 ? Buffer.from(await new Response(got.stream).arrayBuffer()) : null;
		},
		async names(dir) {
			const out = new Set();
			let cursor;
			do {
				const page = await list({ prefix: `audit/${dir}/`, token, limit: 1000, cursor });
				for (const b of page.blobs) out.add(b.pathname.slice(`audit/${dir}/`.length));
				cursor = page.hasMore ? page.cursor : undefined;
			} while (cursor);
			return out;
		},
		async handles() {
			const out = [];
			let cursor;
			do {
				const page = await list({ prefix: 'audit/', mode: 'folded', token, limit: 1000, cursor });
				for (const f of page.folders) out.push(f.slice('audit/'.length).replace(/\/$/, ''));
				cursor = page.hasMore ? page.cursor : undefined;
			} while (cursor);
			return out;
		}
	};
}

export function localSource(root) {
	return {
		read: (path) => readFile(join(root, path)).catch(() => null),
		names: async (dir) => new Set(await readdir(join(root, dir)).catch(() => [])),
		handles: async () => {
			const out = [];
			for (const d of await readdir(root).catch(() => [])) if ((await stat(join(root, d)).catch(() => null))?.isDirectory()) out.push(d);
			return out;
		}
	};
}

/* The page asks for .jpg wherever the pipeline wrote .png (audit-ui.js src()), so that is the file that must exist. */
const served = (f) => String(f).replace(/\.png$/, '.jpg');
const isReel = (p) => /reel|clip|video/i.test(p.kind || '');
const HANDLE = /^[\w.]{1,40}$/;

/** Every problem with one creator's Posts, as [{ handle, post, slide, file, code, detail }]. */
export async function validateHandle(source, handle, { all = false } = {}) {
	const problems = [];
	const add = (post, slide, file, code, detail) => problems.push({ handle, post, slide, file, code, detail });
	const raw = await source.read(`${handle}/analysis.json`);
	if (!raw) return { checked: 0, problems: [{ handle, post: null, slide: null, file: `${handle}/analysis.json`, code: 'no-analysis', detail: 'no analysis.json' }] };
	let analysis;
	try {
		analysis = JSON.parse(raw);
	} catch {
		add(null, null, `${handle}/analysis.json`, 'bad-json', 'analysis.json does not parse');
		return { checked: 0, problems };
	}
	const posts = analysis?.posts && typeof analysis.posts === 'object' ? Object.entries(analysis.posts) : [];
	if (!posts.length) add(null, null, `${handle}/analysis.json`, 'no-posts', 'analysis.json lists no posts');
	const page = JSON.parse((await source.read(`${handle}/trained/page.json`))?.toString() || 'null');
	const hide = new Set(!all && Array.isArray(page?.hide) ? page.hide.map(String) : []);
	const have = await source.names(`${handle}/examples`);
	const jobs = [];
	let checked = 0;
	for (const [id, p] of posts) {
		if (hide.has(id)) continue;
		checked++;
		const slides = Array.isArray(p?.slides) ? p.slides : [];
		if (!slides.length) {
			add(id, null, null, 'no-slides', 'the post lists no slides');
			continue;
		}
		const reel = isReel(p);
		slides.forEach((f, i) => {
			const name = served(f);
			if (typeof f !== 'string' || !have.has(name)) return add(id, i, `${handle}/examples/${name}`, 'missing', i === 0 ? 'the cover is not in the store' : 'a slide is not in the store');
			jobs.push({ id, i, reel, file: `${handle}/examples/${name}` });
		});
	}
	await pool(jobs, 12, async ({ id, i, reel, file }) => {
		const bytes = await source.read(file);
		if (!bytes) return add(id, i, file, 'missing', 'listed but could not be read');
		for (const r of judge(await measure(bytes), { role: i === 0 ? 'cover' : 'slide', reel })) add(id, i, file, r.code, r.detail);
	});
	return { checked, problems };
}

async function pool(items, n, fn) {
	const queue = items.slice();
	await Promise.all(Array.from({ length: n }, async () => { for (let it; (it = queue.shift()); ) await fn(it); }));
}

async function main(argv) {
	const json = argv.includes('--json'), all = argv.includes('--all');
	const at = argv.indexOf('--local');
	const local = at >= 0 ? argv[at + 1] : null;
	const asked = argv.filter((a, i) => !a.startsWith('--') && !(at >= 0 && i === at + 1));
	let source;
	if (local) source = localSource(local);
	else if (process.env.BLOB_READ_WRITE_TOKEN) source = await blobSource(process.env.BLOB_READ_WRITE_TOKEN);
	else {
		console.error('Set BLOB_READ_WRITE_TOKEN (node --env-file=<the gitignored env file> …) or pass --local <folder>.');
		return 2;
	}
	let handles = asked.filter((h) => HANDLE.test(h));
	if (!handles.length) {
		const found = (await source.handles()).filter((h) => HANDLE.test(h) && !h.startsWith('_'));
		handles = [];
		for (const h of found) if (await source.read(`${h}/analysis.json`)) handles.push(h);
	}
	const results = [];
	for (const h of handles) results.push({ handle: h, ...(await validateHandle(source, h, { all })) });
	const problems = results.flatMap((r) => r.problems);
	if (json) console.log(JSON.stringify({ ok: !problems.length, results }, null, 1));
	else report(results);
	return problems.length ? 1 : 0;
}

/** The findings, one line a problem, and a count of each kind. */
export function report(results, log = console.log) {
	const by = {};
	for (const r of results) {
		log(`${r.problems.length ? 'FAIL' : 'ok  '} ${r.handle}: ${r.checked} posts${r.problems.length ? `, ${r.problems.length} problems` : ''}`);
		for (const p of r.problems) {
			log(`     ${p.code.padEnd(10)} ${p.post ?? ''}${p.slide != null ? ` slide ${p.slide + 1}` : ''}  ${p.detail}`);
			by[p.code] = (by[p.code] || 0) + 1;
		}
	}
	const n = Object.values(by).reduce((a, b) => a + b, 0);
	log(n ? `\n${n} problems: ${Object.entries(by).map(([k, v]) => `${v} ${k}`).join(', ')}` : '\nAll clear.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
	main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(e?.message || e); process.exit(2); });
}
