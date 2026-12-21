import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, extname } from 'node:path';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { BlobPreconditionFailedError, get, head, list, put } from '@vercel/blob';

/*
 * The /carousel site (once /audit) is private: one shared password (AUDIT_PASSWORD, set in Vercel), kept as a
 * signed cookie. Its data never ships with the site: in production it is read from a private
 * Vercel Blob store (BLOB_READ_WRITE_TOKEN) under audit/; locally, from the gitignored audit-data/.
 */
export const COOKIE = 'audit';
/* The site lives at /carousel and its data at /audit/*, so the cookie covers both. (It used to be kept for /audit only.) */
export const COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 };
const sign = (password) => createHmac('sha256', password).update('audit-v1').digest('hex');

/** The cookie value for a correct password, or null if the page isn't set up. */
export function tokenFor(password) {
	const want = env.AUDIT_PASSWORD;
	if (!want || typeof password !== 'string') return null;
	const a = Buffer.from(sign(password));
	const b = Buffer.from(sign(want));
	return timingSafeEqual(a, b) ? sign(want) : null;
}

/** Whether this request may see the page. Locally, with no password set, it may. */
export function allowed(cookies) {
	const want = env.AUDIT_PASSWORD;
	if (!want) return dev;
	const got = cookies.get(COOKIE);
	if (!got) return false;
	const a = Buffer.from(got);
	const b = Buffer.from(sign(want));
	return a.length === b.length && timingSafeEqual(a, b);
}

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.webp': 'image/webp'
};
const ROBOTS = { 'x-robots-tag': 'noindex, nofollow' };
/*
 * How long a browser keeps a file. A sandbox run's files (<handle>/gens/<id>/…) are written once and never
 * change, so they keep for a week; the rest of the images keep a day and refresh behind the scenes for a week.
 * Data files change as the pipelines run, so they are always asked again, and come back as a 304 when unchanged.
 */
const WRITTEN_ONCE = /(^|\/)gens\/[\w-]+\//;
const IMAGE_CACHE = (clean) => (WRITTEN_ONCE.test(clean) ? 'private, max-age=604800, immutable' : 'private, max-age=86400, stale-while-revalidate=604800');
const FRESH = 'private, no-cache';
const isImage = (type) => type.startsWith('image/') && type !== 'image/svg+xml';

/*
 * Thumbnail widths a page may ask for (?w=): the picture comes back as WebP with its shorter side at least
 * that many pixels, so it still covers a 4:5 slide that wide. Each one is made once with sharp and kept in
 * the private store under audit/_thumbs/, beside the data, so the next visitor gets it straight away.
 */
export const THUMB_WIDTHS = [96, 400, 800];

/** One file of the audit's data, as a Response (404 if missing). opts: { w } a thumbnail width, { etag } the If-None-Match. */
export async function file(path, opts = {}) {
	const clean = normalize(path).replace(/^(\.\.(\/|$))+/, '');
	if (!clean || clean.startsWith('/') || clean.includes('..')) return new Response('Not found', { status: 404 });
	const type = TYPES[extname(clean).toLowerCase()] ?? 'application/octet-stream';
	const image = isImage(type);
	const headers = { ...ROBOTS, 'cache-control': image ? IMAGE_CACHE(clean) : FRESH, 'content-type': type };
	if (clean === '_gens/state.json' && cloudOn()) return withCloudGens(headers);
	/* A cloud run's carousel as the engine made it, and the copy the editor saved over it, apart (`editedCopy`). */
	const run = RUN_COPY.exec(clean);
	if (run?.[2] === 'original') return cloudFile(`${run[1]}/carousel.json`, headers);
	if (run?.[2] === 'edited') return editedCopy(`${run[1]}/carousel.json`, headers);
	const w = Number(opts.w);
	if (image && THUMB_WIDTHS.includes(w)) {
		const thumb = await thumbnail(clean, w, opts.etag).catch(() => null);
		if (thumb) return thumb;
	}
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (token) {
		const got = await get(`audit/${clean}`, { access: 'private', token, useCache: image, ...(opts.etag ? { ifNoneMatch: opts.etag } : {}) }).catch(() => null);
		if (got?.statusCode === 304) return new Response(null, { status: 304, headers: { ...headers, etag: got.blob.etag } });
		if (got?.statusCode === 200) return new Response(got.stream, { headers: { ...headers, etag: got.blob.etag } });
		return cloudFile(clean, headers);
	}
	try {
		const body = await readFile(join(process.cwd(), 'audit-data/files', clean));
		return new Response(body, { headers });
	} catch {
		return cloudFile(clean, headers);
	}
}

/* `<handle>/gens/<id>/carousel.original.json` and `carousel.edited.json`: names for the two copies of one carousel.json. */
const RUN_COPY = /^([\w.]+\/gens\/[\w-]+)\/carousel\.(original|edited)\.json$/;

/*
 * The copy of a run's carousel the editor saved, only where it saved one: carousel.json in Blob. A
 * cloud run's own carousel.json lives in the cloud and is never written over, so a copy in Blob is
 * always an edit. 404 when there is none (and locally, where nothing tells them apart).
 */
async function editedCopy(clean, headers) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (!token) return new Response('Not found', { status: 404 });
	const got = await get(`audit/${clean}`, { access: 'private', token, useCache: false }).catch(() => null);
	if (got?.statusCode !== 200) return new Response('Not found', { status: 404 });
	return new Response(got.stream, { headers: { ...headers, 'last-modified': new Date(got.blob.uploadedAt).toUTCString() } });
}

/*
 * An edited copy's own quality record (the cloud's quality.edited.json): the engine's five checks on
 * the deck as edited, measured on the photos it now draws. The run's own record (quality.json) and its
 * carousel stay as the engine made them. Costs nothing (no judge). Null when the cloud is off or says no.
 */
export async function gradeEdited(handle, id, carousel) {
	if (!cloudOn()) return null;
	const q = `handle=${encodeURIComponent(handle)}&id=${encodeURIComponent(id)}&edited=1`;
	const res = await cloud(`/quality?${q}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(carousel) }).catch(() => null);
	return res?.ok ? (await res.json().catch(() => null))?.quality ?? null : null;
}

/* The edited copy saved for a run, graded (`gradeEdited`); null when it has none. */
export async function gradeSavedEdit(handle, id) {
	const res = await editedCopy(`${handle}/gens/${id}/carousel.json`, {});
	if (!res.ok) return null;
	const carousel = await res.json().catch(() => null);
	return carousel?.slides ? gradeEdited(handle, id, carousel) : null;
}

/* sharp is loaded the first time a thumbnail is made; where it can't load, pictures are served whole. */
let sharpLib;
const loadSharp = () => (sharpLib ??= import('sharp').then((m) => m.default ?? m, (e) => { console.warn('audit thumbnails off: sharp did not load', e?.message); return null; }));

/*
 * A thumbnail of one picture. A sandbox run's pictures never change, so theirs is kept by path; any other
 * picture's is kept under its ETag, so a picture written again gets a new thumbnail.
 */
async function thumbnail(clean, w, inm) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	const headers = { ...ROBOTS, 'cache-control': IMAGE_CACHE(clean), 'content-type': 'image/webp' };
	let tag = '';
	if (token && !WRITTEN_ONCE.test(clean)) {
		const meta = await head(`audit/${clean}`, { token }).catch(() => null);
		if (!meta) return null;
		tag = `@${meta.etag.replace(/\W/g, '').slice(-12)}`;
	}
	const key = `audit/_thumbs/${w}/${clean}${tag}.webp`;
	if (token) {
		const got = await get(key, { access: 'private', token, ...(inm ? { ifNoneMatch: inm } : {}) }).catch(() => null);
		if (got?.statusCode === 304) return new Response(null, { status: 304, headers: { ...headers, etag: got.blob.etag } });
		if (got?.statusCode === 200) return new Response(got.stream, { headers: { ...headers, etag: got.blob.etag } });
	}
	const sharp = await loadSharp();
	if (!sharp) return null;
	const original = await sourceBytes(clean);
	if (!original) return null;
	const bytes = await sharp(original, { failOn: 'none' }).rotate().resize(w, w, { fit: 'outside', withoutEnlargement: true }).webp({ quality: 74, effort: 3 }).toBuffer();
	if (token) await put(key, bytes, { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp' }).catch(() => {});
	return new Response(bytes, { headers });
}

/* A file's bytes, wherever it lives: the private store, the cloud generator, or audit-data/ locally. */
async function sourceBytes(clean) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (token) {
		const got = await get(`audit/${clean}`, { access: 'private', token }).catch(() => null);
		if (got?.statusCode === 200) return Buffer.from(await new Response(got.stream).arrayBuffer());
	} else {
		const local = await readFile(join(process.cwd(), 'audit-data/files', clean)).catch(() => null);
		if (local) return local;
	}
	const got = await cloudGet(clean);
	return got ? Buffer.from(await got.res.arrayBuffer()) : null;
}

/*
 * The cloud generator (sahasra packages/ovid-cloud, a Cloudflare Worker): it writes carousels with
 * nobody's Mac on, several at once. This server is its only caller (AUDIT_WORKER_URL and
 * AUDIT_WORKER_TOKEN, set in Vercel), so the page's password stays the only way in. Its runs live
 * where the Mac's do (<handle>/gens/<id>/), in its own storage: a file Blob doesn't have is asked of it.
 */
const cloudOn = () => !!(env.AUDIT_WORKER_URL && env.AUDIT_WORKER_TOKEN);
function cloud(path, init = {}) {
	return fetch(`${env.AUDIT_WORKER_URL.replace(/\/$/, '')}${path}`, {
		...init,
		headers: { authorization: `Bearer ${env.AUDIT_WORKER_TOKEN}`, ...(init.headers ?? {}) },
		signal: AbortSignal.timeout(8000)
	});
}

/*
 * One file from the cloud's storage. The page asks for .jpg wherever the Mac recompressed a .png, but the
 * cloud keeps its pictures as it wrote them, so a .jpg it lacks is asked again as .png (a creator's
 * examples/avatar.png, for one, which otherwise showed as initials). { res, type } (type set only for that
 * stand-in .png), or null when it has neither.
 */
async function cloudGet(clean) {
	if (!cloudOn()) return null;
	const ask = (p) => cloud(`/files/${p.split('/').map(encodeURIComponent).join('/')}`).catch(() => null);
	const res = await ask(clean);
	if (res?.ok) return { res };
	if (!/\.jpg$/i.test(clean)) return null;
	const png = await ask(clean.replace(/\.jpg$/i, '.png'));
	return png?.ok ? { res: png, type: 'image/png' } : null;
}

async function cloudFile(clean, headers) {
	const got = await cloudGet(clean);
	if (!got) return new Response('Not found', { status: 404 });
	return new Response(got.res.body, { headers: got.type ? { ...headers, 'content-type': got.type } : headers });
}

/* The finished carousels: the Mac's (_gens/state.json in Blob) and the cloud's, newest first. */
async function withCloudGens(headers) {
	const [mac, cloudJobs] = await Promise.all([
		readStore('_gens/state.json').catch(() => ({})),
		cloud('/gens').then((r) => (r.ok ? r.json() : { jobs: [] }), () => ({ jobs: [] }))
	]);
	const jobs = [...(mac.jobs ?? []), ...(cloudJobs.jobs ?? [])];
	return new Response(JSON.stringify({ ...mac, jobs }), { headers });
}

/*
 * Screenshots of a creator's real Instagram profile grid (<handle>/profile-grid*.png), wherever they were put:
 * Blob or the cloud's storage. Their paths, oldest name first; [] when there are none.
 */
export async function profileGrids(handle) {
	if (!/^[\w.]{1,40}$/.test(handle)) return [];
	const prefix = `${handle}/profile-grid`;
	const ok = (p) => p.startsWith(prefix) && /\.(png|jpe?g|webp)$/i.test(p);
	const token = env.BLOB_READ_WRITE_TOKEN;
	const [fromBlob, fromCloud] = await Promise.all([
		token ? list({ prefix: `audit/${prefix}`, token }).then((r) => r.blobs.map((b) => b.pathname.replace(/^audit\//, '')), () => []) : [],
		cloudOn() ? cloud(`/list?prefix=${encodeURIComponent(prefix)}`).then((r) => (r.ok ? r.json() : { files: [] })).then((r) => (r.files ?? []).map((f) => f.key), () => []) : []
	]);
	return [...new Set([...fromBlob, ...fromCloud].filter(ok))].sort();
}

/* What the cloud is doing: its requests, and today's spending against its cap. Null when it is off or down. */
export async function readCloudQueue() {
	if (!cloudOn()) return null;
	return cloud('/jobs').then((r) => (r.ok ? r.json() : null), () => null);
}

/*
 * What carousels have cost, today (the UTC day, as the cloud's cap counts it) and all time, Mac and cloud apart.
 * The Mac's comes from _spend/mac.json, which the runner counts from each call's own price (scripts/audit-spend.mjs).
 * The cloud reports only today's spending, so each day it reports is kept in _spend/cloud.json as it grows.
 */
export async function readSpend() {
	const [mac, kept, live] = await Promise.all([readStore('_spend/mac.json'), readStore('_spend/cloud.json'), readCloudQueue()]);
	const today = new Date().toISOString().slice(0, 10);
	let days = kept.days ?? {};
	const now = Number(live?.spentToday);
	if (Number.isFinite(now) && now > (days[today] ?? 0)) {
		days = await updateStore('_spend/cloud.json', (s) => {
			s.days ??= {};
			s.days[today] = Math.max(s.days[today] ?? 0, now);
			s.since ??= today;
			return s.days;
		}).catch(() => ({ ...days, [today]: now }));
	}
	const sum = (xs) => Math.round(xs.reduce((n, x) => n + (Number(x) || 0), 0) * 100) / 100;
	const macDays = mac.days ?? {};
	const since = kept.since ?? (Number.isFinite(now) ? today : null);
	const named = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
	return {
		day: today,
		mac: mac.updatedAt ? { today: sum([macDays[today]?.stanley, macDays[today]?.scripts]), all: sum(Object.values(macDays).flatMap((d) => [d.stanley, d.scripts])), at: mac.updatedAt } : null,
		cloud: since ? { today: sum([days[today]]), all: sum(Object.values(days)), since } : null,
		notCounted: [...(mac.notCounted ?? (mac.updatedAt ? [] : ['Mac runs (not counted yet)'])), ...(since ? [`Cloud before ${named(since)}`] : [])]
	};
}

/** A visitor as the cloud's limits see them: their address, hashed with a secret so it can't be read back. */
export const visitorOf = (address) => createHmac('sha256', env.AUDIT_PASSWORD || 'local').update(`visitor:${address}`).digest('hex').slice(0, 24);

/**
 * Ask the cloud for a carousel: the queued item, or the reason it said no. `source: 'manual'` tells its
 * picker a person typed it, so it goes before the batches scripts queued (src/lib/audit/queue-order.js).
 */
export async function addCloudJob(handle, prompt, visitor, series = null) {
	const res = await cloud('/jobs', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'x-ovid-visitor': visitor },
		body: JSON.stringify({ handle, prompt, source: 'manual', ...(series ? { series } : {}) })
	}).catch(() => null);
	if (!res) return { reason: 'offline' };
	const body = await res.json().catch(() => ({}));
	if (res.ok && body.item) return { item: body.item };
	return { reason: body.reason ?? (res.status === 404 ? 'no-profile' : 'offline') };
}
export const cloudReady = cloudOn;

/*
 * The page's own notes (removals and feedback in _jobs.json, grades in _grades.json) are training data
 * too: each change is copied whole to the cloud engine's storage, so it holds the same file. A copy that
 * fails is retried by the next change; it never fails the change itself.
 */
async function mirrorToCloud(name, value) {
	if (!cloudOn()) return;
	try {
		const body = JSON.stringify(value ?? (await readStore(name)), null, 1);
		await cloud(`/files/${name}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body });
	} catch {
		/* the next change copies it again */
	}
}

/* A small JSON object kept beside the data (Blob in production, audit-data/ locally). */
async function readStore(name) {
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/${name}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: false }).catch(() => null);
		if (!got || got.statusCode !== 200) return {};
		return JSON.parse(await new Response(got.stream).text());
	}
	try {
		return JSON.parse(await readFile(join(process.cwd(), 'audit-data/files', name), 'utf8'));
	} catch {
		return {};
	}
}

async function writeStore(name, value) {
	const body = JSON.stringify(value, null, 1);
	if (env.BLOB_READ_WRITE_TOKEN) {
		await put(`audit/${name}`, body, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
		return;
	}
	const path = join(process.cwd(), 'audit-data/files', name);
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, body);
}

/*
 * Change a store in place: read it, let edit() change it, and write it back only if no one else wrote it
 * meanwhile (the Blob ETag); if someone did, read again and redo the change. Returns what edit() returns.
 */
async function updateStore(name, edit) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (!token) {
		const value = await readStore(name);
		const out = edit(value);
		await writeStore(name, value);
		return out;
	}
	for (let attempt = 0; attempt < 6; attempt++) {
		const got = await get(`audit/${name}`, { access: 'private', token, useCache: false }).catch(() => null);
		const exists = got?.statusCode === 200;
		const value = exists ? JSON.parse(await new Response(got.stream).text()) : {};
		const out = edit(value);
		try {
			// A store that isn't there yet is only created if it still isn't, so a racing first write is not lost either.
			await put(`audit/${name}`, JSON.stringify(value, null, 1), { access: 'private', token, addRandomSuffix: false, contentType: 'application/json', ...(exists ? { ifMatch: got.blob.etag } : { allowOverwrite: false }) });
			return out;
		} catch (e) {
			if (exists && !(e instanceof BlobPreconditionFailedError)) throw e;
			await new Promise((ok) => setTimeout(ok, 40 * 2 ** attempt + Math.random() * 40));
		}
	}
	throw new Error(`${name} kept changing under us`);
}

/*
 * What the page changed about a finished sandbox carousel, keyed by "<handle>/<run id>": { status, feedback }.
 * Kept apart from _gens/state.json because the runner rewrites that file whole from its own copy, which would
 * undo any change made here; the page lays these over it. Removing only hides a job: no file is deleted.
 */
export const readJobEdits = () => readStore('_jobs.json');
export const updateJobEdits = async (edit) => {
	const out = await updateStore('_jobs.json', edit);
	await mirrorToCloud('_jobs.json');
	return out;
};

/* Grades: what the reviewer thought of each generated carousel, keyed by "<handle>/<run id>". */
export const readGrades = () => readStore('_grades.json');
export const writeGrades = async (grades) => {
	await writeStore('_grades.json', grades);
	await mirrorToCloud('_grades.json', grades);
};

/* The engine page's description: one document kept only in the private store, never in the site's source. */
export const readEngine = () => readStore('_engine.json');

/* Progress: each creator's pipeline steps as the local runs report them (scripts/audit-progress.mjs). */
export const readProgress = () => readStore('_progress.json');

/*
 * The sandbox queue: one small file per carousel asked for on the page (_queue/<id>.json). The page only
 * creates them; scripts/audit-runner.mjs, on the machine that runs the sandbox, takes them in turn and
 * writes back their status, and keeps _runner.json fresh so the page can say whether it is online.
 */
const QUEUE = '_queue';
export const readRunner = () => readStore('_runner.json');

export async function readQueue() {
	if (env.BLOB_READ_WRITE_TOKEN) {
		const { blobs } = await list({ prefix: `audit/${QUEUE}/`, token: env.BLOB_READ_WRITE_TOKEN, limit: 1000 });
		const items = await Promise.all(blobs.map((b) => readStore(b.pathname.slice('audit/'.length)).catch(() => null)));
		return items.filter((i) => i?.id);
	}
	const dir = join(process.cwd(), 'audit-data/files', QUEUE);
	const names = await readdir(dir).catch(() => []);
	const items = await Promise.all(names.filter((n) => n.endsWith('.json')).map((n) => readStore(`${QUEUE}/${n}`)));
	return items.filter((i) => i?.id);
}

/* Only people on the page reach this (scripts write the queue themselves), so what it queues is `manual`: the runner takes it first. */
export async function addToQueue(handle, prompt) {
	const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
	const item = { id, handle, prompt, source: 'manual', status: 'queued', at: new Date().toISOString() };
	await writeStore(`${QUEUE}/${id}.json`, item);
	return item;
}

/*
 * A sandbox carousel's live draft (<handle>/gens/<id>/carousel.json): what the page draws and edits.
 * The first edit keeps the draft as Stanley made it beside it, in carousel.made.json.
 */
export async function saveCarousel(handle, id, carousel) {
	const dir = `${handle}/gens/${id}`;
	const made = await readStore(`${dir}/carousel.made.json`);
	if (!made.slides) {
		const first = await readStore(`${dir}/carousel.json`);
		if (first.slides) await writeStore(`${dir}/carousel.made.json`, first);
	}
	await writeStore(`${dir}/carousel.json`, carousel);
	/* What the page now draws gets its own grade; a grade that fails to come back is asked again by the page. */
	await gradeEdited(handle, id, carousel).catch(() => null);
}

/*
 * A photo added from someone's computer in a sandbox carousel's editor, kept beside the photos
 * Stanley put on it (<handle>/gens/<id>/photos/), so the saved draft can point at it like the rest.
 * Never overwrites: each one gets a new name. Returns its path under the audit's files.
 */
export async function savePhoto(handle, id, bytes, type) {
	const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type];
	if (!ext) throw new Error('unsupported type');
	const path = `${handle}/gens/${id}/photos/upload-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
	if (env.BLOB_READ_WRITE_TOKEN) {
		await put(`audit/${path}`, bytes, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: false, allowOverwrite: false, contentType: type });
		return path;
	}
	const at = join(process.cwd(), 'audit-data/files', path);
	await mkdir(dirname(at), { recursive: true });
	await writeFile(at, bytes);
	return path;
}

/**
 * The carousel action box (audit-editor.js and .css), bundled from sahasra's ovid engine by
 * scripts/audit-editor/build.mjs. It is Stan's code, so it lives in the private store under
 * audit/_editor/ (locally, the gitignored audit-data/_editor/), never in this public repo.
 */
export async function editorBundle(name, inm) {
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/_editor/${name}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: false, ...(inm ? { ifNoneMatch: inm } : {}) }).catch(() => null);
		if (got?.statusCode === 304) return { status: 304, etag: got.blob.etag };
		if (got?.statusCode === 200) return { status: 200, body: got.stream, etag: got.blob.etag };
	}
	const body = await readFile(join(process.cwd(), 'audit-data/_editor', name)).catch(() => null);
	return body && { status: 200, body };
}
