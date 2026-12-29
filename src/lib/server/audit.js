import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, extname } from 'node:path';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, list, put } from '@vercel/blob';
import { THUMB_WIDTHS, imageCache, thumbnail } from './thumbs.js';
import { cloudBoard } from './cloud-board.js';
import { inProgressOf, isInProgress, splitCreators } from './creators.js';
import { INDEX as FEED_INDEX, checkUpload, draftHash, dropUnless, pictureKey, readToken, withFeed, writeSig } from './feed-pictures.js';
import { SETTINGS as STANLEY_SETTINGS, engineFor, stanleyConfigured, stanleyEngine } from './stanley-engine.js';

/*
 * The /slides/internal site (once /audit) is private: one shared password (AUDIT_PASSWORD, set in Vercel), kept as a
 * signed cookie. Its data never ships with the site: in production it is read from a private
 * Vercel Blob store (BLOB_READ_WRITE_TOKEN) under audit/; locally, from the gitignored audit-data/.
 */
export const COOKIE = 'audit';
/* The site lives at /slides/internal and its data at /audit/*, so the cookie covers both. (It used to be kept for /audit only.) */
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
 * How long a browser keeps a file: pictures as thumbs.js imageCache says (a week for a sandbox run's, which never
 * change; five minutes for the rest, which can be written again). Data files change as the pipelines run, so they
 * are always asked again, and come back as a 304 when unchanged. Thumbnails (?w=, THUMB_WIDTHS) are thumbs.js's.
 */
const FRESH = 'private, no-cache';
const isImage = (type) => type.startsWith('image/') && type !== 'image/svg+xml';

/** One file of the audit's data, as a Response (404 if missing). opts: { w } a thumbnail width, { etag } the If-None-Match. */
export async function file(path, opts = {}) {
	const clean = normalize(path).replace(/^(\.\.(\/|$))+/, '');
	if (!clean || clean.startsWith('/') || clean.includes('..')) return new Response('Not found', { status: 404 });
	const type = TYPES[extname(clean).toLowerCase()] ?? 'application/octet-stream';
	const image = isImage(type);
	const headers = { ...ROBOTS, 'cache-control': image ? imageCache(clean) : FRESH, 'content-type': type };
	if (clean === '_gens/state.json' && (cloudOn() || stanleyConfigured(env))) return withCloudGens(headers);
	if (clean === 'remix/page.json') return remixRules(headers);
	/* A cloud run's carousel as the engine made it, and the copy the editor saved over it, apart (`editedCopy`). */
	const run = RUN_COPY.exec(clean);
	if (run?.[2] === 'original') return cloudFile(`${run[1]}/carousel.json`, headers);
	if (run?.[2] === 'edited') return editedCopy(`${run[1]}/carousel.json`, headers);
	const w = Number(opts.w);
	if (image && THUMB_WIDTHS.includes(w)) {
		const thumb = await thumbFile(clean, w, opts.etag).catch(() => null);
		if (thumb) return thumb;
	}
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (token) {
		const got = await get(`audit/${clean}`, { access: 'private', token, useCache: image, ...(opts.etag ? { ifNoneMatch: opts.etag } : {}) }).catch(() => null);
		if (got?.statusCode === 304) return new Response(null, { status: 304, headers: { ...headers, etag: got.blob.etag } });
		if (got?.statusCode === 200) return new Response(got.stream, { headers: { ...headers, etag: got.blob.etag } });
		const png = PNG_FOR(clean) && (await get(`audit/${PNG_FOR(clean)}`, { access: 'private', token }).catch(() => null));
		if (png?.statusCode === 200) return new Response(png.stream, { headers: { ...headers, 'content-type': 'image/png', etag: png.blob.etag } });
		return cloudFile(clean, headers);
	}
	try {
		const body = await readFile(join(process.cwd(), 'audit-data/files', clean));
		return new Response(body, { headers });
	} catch {
		const png = PNG_FOR(clean) && (await readFile(join(process.cwd(), 'audit-data/files', PNG_FOR(clean))).catch(() => null));
		if (png) return new Response(png, { headers: { ...headers, 'content-type': 'image/png' } });
		return cloudFile(clean, headers);
	}
}

/*
 * The page asks for .jpg wherever the pipeline wrote a .png (src() in audit-ui.js), and the upload keeps a .png
 * only when there is no .jpg beside it. So a picture kept only as .png (a creator's profile-grid-1.png, for one,
 * which the Posts tab showed broken) is served as it is when its .jpg is asked for. Null for anything not a .jpg.
 */
const PNG_FOR = (clean) => (/\.jpg$/i.test(clean) ? clean.replace(/\.jpg$/i, '.png') : null);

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

/**
 * When the editor saved a copy of a run (ms), or null when it saved none. Throws when the store can't say, so a
 * caller can tell "no copy" from "couldn't look" (editedCopy answers 404 for both).
 */
export async function editedCopyAt(handle, id) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (!token) return null;
	try {
		const blob = await head(`audit/${handle}/gens/${id}/carousel.json`, { token });
		return new Date(blob.uploadedAt).getTime();
	} catch (e) {
		if (e instanceof BlobNotFoundError) return null;
		throw e;
	}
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

/* A thumbnail of one picture, as a Response (thumbs.js makes and keeps it), or null to serve the picture whole. */
async function thumbFile(clean, w, inm) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	const headers = { ...ROBOTS, 'cache-control': imageCache(clean), 'content-type': 'image/webp' };
	const store = token && {
		head: (path) => head(path, { token }),
		get: (path, o = {}) => get(path, { access: 'private', token, ...o }),
		put: (path, body, o = {}) => put(path, body, { access: 'private', token, ...o })
	};
	const t = await thumbnail({ store, sharp: await loadSharp(), clean, w, inm, otherBytes: token ? cloudBytes : localBytes });
	if (!t) return null;
	if (t.status === 304) return new Response(null, { status: 304, headers: { ...headers, etag: t.etag } });
	return new Response(t.stream ?? t.bytes, { headers: t.etag ? { ...headers, etag: t.etag } : headers });
}

/* A picture's bytes from the cloud generator, or (locally, with no store) audit-data/ and then the cloud. */
async function cloudBytes(clean) {
	const got = await cloudGet(clean);
	return got ? Buffer.from(await got.res.arrayBuffer()) : null;
}
async function localBytes(clean) {
	return (await readFile(join(process.cwd(), 'audit-data/files', clean)).catch(() => null)) ?? cloudBytes(clean);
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

/* The board's /jobs and /gens, asked once for many requests (cloud-board.js). */
const board = cloudBoard({ ask: (path) => cloud(path).catch(() => null), read: readStore, write: writeStore });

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

/*
 * One JSON file as the cloud keeps it: the creators' profiles are rebuilt there, a cloud run's records are written
 * there, and Blob can hold an older copy of the same path. Only where the cloud says it hasn't got the file (a Mac
 * sandbox run's), or is off (locally without its keys, the smoke test), the store's copy: Blob, or audit-data/
 * locally. A cloud that doesn't answer in time gives null, never the older copy, so a stale profile is never
 * shown as today's. One ask of each.
 */
export async function freshJson(path) {
	const clean = normalize(path).replace(/^(\.\.(\/|$))+/, '');
	if (!clean || clean.startsWith('/') || clean.includes('..')) return null;
	if (cloudOn()) {
		const url = `${env.AUDIT_WORKER_URL.replace(/\/$/, '')}/files/${clean.split('/').map(encodeURIComponent).join('/')}`;
		const res = await fetch(url, { headers: { authorization: `Bearer ${env.AUDIT_WORKER_TOKEN}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
		if (!res) return null;
		if (res.ok) return res.json().catch(() => null);
		if (res.status !== 404) return null;
	}
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (token) {
		const blob = await get(`audit/${clean}`, { access: 'private', token, useCache: false }).catch(() => null);
		return blob?.statusCode === 200 ? new Response(blob.stream).json().catch(() => null) : null;
	}
	const body = await readFile(join(process.cwd(), 'audit-data/files', clean)).catch(() => null);
	if (!body) return null;
	try { return JSON.parse(body.toString('utf8')); } catch { return null; }
}

/*
 * The Remix page's rules (remix/page.json: { hide: [reel codes] }), from wherever they were written: the cloud's
 * storage and Blob both, their hide lists joined, so a reel kept off the page in one is never shown for the
 * other's older copy. Null when neither has them.
 */
async function remixRules(headers) {
	const token = env.BLOB_READ_WRITE_TOKEN;
	const [cloudCopy, storeCopy] = await Promise.all([
		cloudGet('remix/page.json').then((g) => (g ? g.res.json() : null)).catch(() => null),
		token
			? get('audit/remix/page.json', { access: 'private', token, useCache: false }).then((b) => (b?.statusCode === 200 ? new Response(b.stream).json() : null)).catch(() => null)
			: readFile(join(process.cwd(), 'audit-data/files/remix/page.json')).then((b) => JSON.parse(b.toString('utf8'))).catch(() => null)
	]);
	const copies = [cloudCopy, storeCopy].filter((c) => c && Array.isArray(c.hide));
	if (!copies.length) return new Response('Not found', { status: 404 });
	const hide = [...new Set(copies.flatMap((c) => c.hide.map(String)))];
	return new Response(JSON.stringify({ ...copies[0], hide }), { headers });
}

/*
 * The finished carousels: the Mac's (_gens/state.json in Blob) and the cloud's, newest first. The cloud's come
 * from its job board, or while that is down from the last copy of its list or its storage (cloud-gens.js);
 * `cloud` says which, so the page can tell "new runs are paused" from "there are none". The board is asked
 * at most once a minute per instance, however many pages load (cloud-board.js).
 */
async function withCloudGens(headers) {
	const [mac, fromCloud, index, r, fromStanley] = await Promise.all([readStore('_gens/state.json').catch(() => ({})), cloudOn() ? board.gens() : { jobs: [] }, readStore(FEED_INDEX).catch(() => ({})), editorVersion(), stanleyGens()]);
	const jobs = withFeed([...(mac.jobs ?? []), ...fromCloud.jobs, ...fromStanley], index, r);
	return new Response(JSON.stringify({ ...mac, jobs, cloud: fromCloud.cloud, feed: feedAccess(jobs, r) }), { headers });
}

/*
 * The Create feed's saved slide pictures (feed-pictures.js says why and how they are kept). The page is told the
 * renderer's version (`r`: pictures drawn by another are drawn again), and for pictures kept in R2, where the worker
 * is and a read token for each creator in the list: the only creators it may see. Pictures kept in Blob come through
 * /audit/files like the run's other files, under the same password.
 */
const feedR2 = () => !!(env.FEED_WORKER_URL && env.FEED_SECRET && env.FEED_SECRET.length >= 32);
function feedAccess(jobs, r) {
	if (!feedR2()) return { r };
	const tokens = {};
	for (const j of jobs) if (j?.feed?.s === 'r2' && !tokens[j.handle]) tokens[j.handle] = readToken(env.FEED_SECRET, j.handle);
	return { r, base: env.FEED_WORKER_URL.replace(/\/$/, ''), tokens };
}

/*
 * The editor bundle's version, which draws the feed's pictures (the list's DRAW): its ETag in the store, or a hash of
 * the local copy. Asked at most once a minute per instance. Null when there is none, and then no picture is marked old.
 */
let edVer = { at: 0, v: null };
async function editorVersion() {
	if (Date.now() - edVer.at < 60e3) return edVer.v;
	const short = (s) => (s ? String(s).replace(/\W/g, '').slice(-16) || null : null);
	let v = null;
	const local = async (dir) => {
		const b = await readFile(join(process.cwd(), dir, 'audit-editor.js')).catch(() => null);
		return b ? createHash('sha256').update(b).digest('hex').slice(0, 16) : null;
	};
	if (dev) v = await local('audit-data/_editor-dev');
	if (!v && env.BLOB_READ_WRITE_TOKEN) v = short((await head('audit/_editor/audit-editor.js', { token: env.BLOB_READ_WRITE_TOKEN }).catch(() => null))?.etag);
	if (!v) v = await local('audit-data/_editor');
	edVer = { at: Date.now(), v };
	return v;
}

/* A run's draft as the page reads it (the edited copy in the store first, else the cloud's), or null. */
async function currentDraft(handle, id) {
	const res = await file(`${handle}/gens/${id}/carousel.json`).catch(() => null);
	return res?.ok ? res.json().catch(() => null) : null;
}

/**
 * Keep a carousel's slide pictures (WebPs the page drew): { handle, id, src, r, colors, files }. Kept only when `src`
 * is the hash of its draft as stored now. Answers { ok: true, v } or { error }.
 */
export async function saveFeedPictures(up) {
	const draft = up && /^[\w.]{1,40}$/.test(up.handle) && /^[\w-]{1,40}$/.test(up.id) ? await currentDraft(up.handle, up.id) : null;
	const why = checkUpload(up, draft?.slides ? await draftHash(draft) : null);
	if (why) return { error: why };
	const v = `${up.src}-${up.r}`;
	const r2 = feedR2();
	await Promise.all(up.files.map(async (bytes, i) => {
		const key = pictureKey(up.handle, up.id, v, i);
		if (r2) {
			const res = await fetch(`${env.FEED_WORKER_URL.replace(/\/$/, '')}/${key}`, { method: 'PUT', headers: { 'content-type': 'image/webp', 'x-feed-sig': writeSig(env.FEED_SECRET, key) }, body: bytes, signal: AbortSignal.timeout(15000) });
			if (!res.ok) throw new Error(`the picture store said ${res.status}`);
		} else if (env.BLOB_READ_WRITE_TOKEN) {
			await put(`audit/${key}`, Buffer.from(bytes), { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp' });
		} else {
			const at = join(process.cwd(), 'audit-data/files', key);
			await mkdir(dirname(at), { recursive: true });
			await writeFile(at, bytes);
		}
	}));
	const entry = { v, src: up.src, r: up.r, n: up.files.length, c: up.colors, s: r2 ? 'r2' : 'blob', at: new Date().toISOString() };
	await updateStore(FEED_INDEX, (idx) => { idx[`${up.handle}/${up.id}`] = entry; });
	/* An edit saved while these were being written found no entry to drop (saveCarousel): look again now it is in. */
	const now = await currentDraft(up.handle, up.id);
	const nowSrc = now?.slides ? await draftHash(now) : null;
	if (nowSrc !== up.src) {
		await updateStore(FEED_INDEX, (idx) => dropUnless(idx, `${up.handle}/${up.id}`, nowSrc ?? ''));
		return { error: 'draft changed' };
	}
	return { ok: true, v };
}

/* Every finished carousel the page lists, the Mac's and the cloud's, with the page's own edits (removed, …) laid over. */
export async function allGenJobs() {
	const [mac, fromCloud, edits, fromStanley] = await Promise.all([readStore('_gens/state.json').catch(() => ({})), cloudOn() ? board.gens() : { jobs: [] }, readJobEdits().catch(() => ({})), stanleyGens()]);
	return [...(mac.jobs ?? []), ...(fromCloud.jobs ?? []), ...fromStanley].map((j) => {
		const e = edits[`${j?.handle}/${j?.id}`];
		return e?.status ? { ...j, status: e.status } : j;
	});
}

/*
 * Screenshots of a creator's real Instagram profile grid (<handle>/profile-grid*.png), wherever they were put:
 * Blob (audit-data/ locally) or the cloud's storage. Their paths, oldest name first; [] when there are none.
 */
export async function profileGrids(handle) {
	if (!/^[\w.]{1,40}$/.test(handle)) return [];
	const prefix = `${handle}/profile-grid`;
	const ok = (p) => p.startsWith(prefix) && /\.(png|jpe?g|webp)$/i.test(p);
	const token = env.BLOB_READ_WRITE_TOKEN;
	const [fromBlob, fromCloud] = await Promise.all([
		token
			? list({ prefix: `audit/${prefix}`, token }).then((r) => r.blobs.map((b) => b.pathname.replace(/^audit\//, '')), () => [])
			: readdir(join(process.cwd(), 'audit-data/files', handle)).then((names) => names.map((n) => `${handle}/${n}`), () => []),
		cloudOn() ? cloud(`/list?prefix=${encodeURIComponent(prefix)}`).then((r) => (r.ok ? r.json() : { files: [] })).then((r) => (r.files ?? []).map((f) => f.key), () => []) : []
	]);
	return [...new Set([...fromBlob, ...fromCloud].filter(ok))].sort();
}

/*
 * What the cloud is doing: its requests, and today's spending against its cap. Null when it is off, or down with
 * no answer kept; `stale: true` when it is down and this is its last answer. Shared by every request on this
 * instance for a few seconds (cloud-board.js), so the page's polls and the spend line don't each read the board.
 */
export async function readCloudQueue() {
	const [fromCloud, fromStanley] = await Promise.all([cloudOn() ? board.jobs() : null, stanleyConfigured(env) ? stanley.queueItems().catch(() => []) : []]);
	/* Stanley's requests ride along with the cloud's (never written into its shared answer). */
	if (!fromStanley.length) return fromCloud;
	return { ...(fromCloud ?? {}), items: [...fromStanley, ...(fromCloud?.items ?? [])] };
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
export async function addCloudJob(handle, prompt, visitor, series = null, engine = null) {
	if (await inProgress(handle)) return { reason: 'in-progress' };
	const res = await cloud('/jobs', {
		method: 'POST',
		/* engine 'next': the cloud's current engine writes it, whether or not its own list names the creator yet. */
		headers: { 'content-type': 'application/json', 'x-ovid-visitor': visitor, ...(engine === 'next' ? { 'x-ovid-engine': 'next' } : {}) },
		body: JSON.stringify({ handle, prompt, source: 'manual', ...(series ? { series } : {}) })
	}).catch(() => null);
	if (!res) return { reason: 'offline' };
	const body = await res.json().catch(() => ({}));
	if (res.ok && body.item) {
		board.jobsChanged();
		return { item: body.item };
	}
	return { reason: body.reason ?? (res.status === 404 ? 'no-profile' : 'offline') };
}
export const cloudReady = cloudOn;

/*
 * Stanley's engine (stanley-engine.js), the other way to write a carousel. Off unless STANLEY_ENGINE_URL and
 * STANLEY_ENGINE_KEY are set, and then only where _stanley/settings.json names it: unset, every carousel is Ovid's
 * as before. Its finished carousels are listed with the others only while it is configured.
 */
const stanley = stanleyEngine({ env, read: readStore, update: updateStore, putFile });
const stanleyGens = () => (stanleyConfigured(env) ? stanley.gens().catch(() => []) : Promise.resolve([]));

/** Which engine writes a carousel for `handle`: 'stanley' or 'ovid'. `asked` is an engine picked by hand. */
export async function engineOf(handle, asked = null) {
	if (!stanleyConfigured(env)) return 'ovid';
	const settings = await readStore(STANLEY_SETTINGS).catch(() => ({}));
	return engineFor(settings, handle, asked, env);
}

/**
 * Ask for a carousel from whichever engine writes it for `handle` (engineOf): { item } or { reason }, as addCloudJob.
 * `engine` is one picked by hand ('stanley', 'next', 'ovid'); 'next' still goes to the cloud's current engine.
 */
export async function addCarouselJob(handle, prompt, visitor, { series = null, engine = null } = {}) {
	if ((await engineOf(handle, engine)) !== 'stanley') return addCloudJob(handle, prompt, visitor, series, engine === 'next' ? 'next' : null);
	if (await inProgress(handle)) return { reason: 'in-progress' };
	return stanley.start(handle, prompt);
}

/*
 * Whether `handle` is a creator whose profile isn't built yet (_creators.json, judged against their data: see
 * creators.js): nothing may start or save a carousel for them. The list is read fresh each time; only the few calls
 * that write a carousel ask, and only a listed creator's data is looked at.
 */
export const inProgress = async (handle) => {
	const doc = await readStore('_creators.json').catch(() => ({}));
	if (!isInProgress(doc, handle)) return false;
	return isInProgress(doc, handle, { [handle]: await creatorFacts(handle) });
};

/* The listed creators, split by where their data says they stand: { inProgress, ready } (creators.js splitCreators). */
export async function listedCreators() {
	const doc = await readStore('_creators.json').catch(() => ({}));
	const listed = inProgressOf(doc);
	/* The page waits for this before its first paint: a creator whose stores haven't answered in a few seconds is
	   judged by the list this time (null facts), and asked again on the next load. */
	const inTime = (p) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), 4000))]);
	const facts = Object.fromEntries(await Promise.all(listed.map(async (c) => [c.handle, await inTime(creatorFacts(c.handle))])));
	return splitCreators(doc, facts);
}

/*
 * What the store holds on one creator, for creators.js `standing`: whether their analysis.json, profile.json and
 * picture are kept (the cloud's storage, else Blob, as /audit/files reads them), the posts collected
 * (examples/posts.json) and the name on their profile. Null when neither store answered, so a failed read never
 * decides. Remembered for a few minutes per creator, so the page's loads don't each reach the stores.
 */
const factsKept = new Map();
async function creatorFacts(handle) {
	if (!/^[\w.]{1,40}$/.test(handle)) return null;
	const kept = factsKept.get(handle);
	if (kept && Date.now() - kept.at < 5 * 60e3) return kept.facts;
	const [analysis, profile, avatar, posts] = await Promise.all([
		storeHas(`${handle}/analysis.json`),
		storeJson(`${handle}/profile.json`),
		storeHas(`${handle}/examples/avatar.png`),
		storeJson(`${handle}/examples/posts.json`)
	]);
	if (analysis === null && profile === undefined) return null;
	const facts = {
		analysis: analysis === true,
		profile: !!profile && typeof profile === 'object',
		avatar: avatar === true,
		posts: posts && typeof posts === 'object' ? Object.keys(posts).length : null,
		slides: null,
		name: typeof profile?.name === 'string' ? profile.name : null
	};
	/* Kept only when both answers were definite, so a store that didn't answer is asked again next time. */
	if (analysis !== null && profile !== undefined) factsKept.set(handle, { facts, at: Date.now() });
	return facts;
}

/* Whether a file is kept: true, false, or null when no store could say. The cloud first, as freshJson reads. */
async function storeHas(path) {
	/* "Missing" only when every store that is on said so: a cloud that timed out or failed is no answer. */
	let cloudSaid = cloudOn() ? null : false;
	if (cloudOn()) {
		const res = await cloud(`/files/${path.split('/').map(encodeURIComponent).join('/')}`).catch(() => null);
		await res?.body?.cancel().catch(() => {});
		if (res?.ok) return true;
		if (res?.status === 404) cloudSaid = false;
	}
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (token) {
		try {
			await head(`audit/${path}`, { token });
			return true;
		} catch (e) {
			return e instanceof BlobNotFoundError ? cloudSaid : null;
		}
	}
	return readFile(join(process.cwd(), 'audit-data/files', path)).then(() => true, () => cloudSaid);
}

/* A small JSON file as freshJson reads it; undefined when no store could say (freshJson's null means missing or unread). */
async function storeJson(path) {
	const has = await storeHas(path);
	if (has === null) return undefined;
	return has ? freshJson(path) : null;
}

/*
 * Whether the cloud holds a profile for `handle` (its profile.json). The Studio asks before it queues anything for
 * its house profile: a request for a creator with no profile waits on the board until one lands, and would never run.
 * Remembered for a few minutes either way, so the Studio's asks don't each reach the cloud.
 */
const profiles = new Map();
export async function hasCloudProfile(handle) {
	if (!cloudOn() || !/^[\w.]{1,40}$/.test(handle)) return false;
	const kept = profiles.get(handle);
	if (kept && Date.now() - kept.at < 5 * 60e3) return kept.ok;
	const res = await cloud(`/files/${encodeURIComponent(handle)}/profile.json`).catch(() => null);
	const ok = !!res?.ok;
	await res?.body?.cancel().catch(() => {});
	profiles.set(handle, { ok, at: Date.now() });
	return ok;
}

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

/*
 * readStore, but only a missing file reads as {}: a store that can't be reached, or answers anything else, throws.
 * For a file whose absence must never be guessed (the creator sessions ended early, creator-pages.js).
 */
export async function readStoreStrict(name) {
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/${name}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: false });
		if (!got) return {};
		if (got.statusCode !== 200) throw new Error(`store answered ${got.statusCode}`);
		return JSON.parse(await new Response(got.stream).text());
	}
	try {
		return JSON.parse(await readFile(join(process.cwd(), 'audit-data/files', name), 'utf8'));
	} catch (e) {
		if (e?.code === 'ENOENT') return {};
		throw e;
	}
}

/* A small JSON object kept beside the data (Blob in production, audit-data/ locally). */
export async function readStore(name) {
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
/*
 * A read that came back compressed carries a weak ETag (W/"…"), which If-Match never matches, so every guarded write
 * of a larger file failed as if someone else kept writing it. The tag names the same stored file either way.
 */
const strongEtag = (tag) => (typeof tag === 'string' ? tag.replace(/^W\//, '') : tag);
export async function updateStore(name, edit) {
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
			await put(`audit/${name}`, JSON.stringify(value, null, 1), { access: 'private', token, addRandomSuffix: false, contentType: 'application/json', ...(exists ? { ifMatch: strongEtag(got.blob.etag) } : { allowOverwrite: false }) });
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

/*
 * The send set (the Remix page): which carousels Heewon picked to send each creator, by slot. Keyed by handle:
 * { remix: [key | null, …3], original: [key | null, …2] }, each key "<handle>/<run id>", null an open slot. Only
 * the picks live here; the page suggests carousels for the open slots itself, and nothing here sends anything.
 */
export const SEND_SLOTS = { remix: 3, original: 2 };
export const readPicks = () => readStore('_picks.json');
/** One creator's picks of one kind set whole; answers that creator's picks as stored. */
export const setPicks = (handle, kind, keys) =>
	updateStore('_picks.json', (all) => {
		const mine = { ...(all[handle] ?? {}) };
		const list = keys.slice(0, SEND_SLOTS[kind]);
		while (list.length && list[list.length - 1] === null) list.pop();
		if (list.length) mine[kind] = list;
		else delete mine[kind];
		if (Object.keys(mine).length) all[handle] = mine;
		else delete all[handle];
		return all[handle] ?? {};
	});

/*
 * Ratings on the Sprint 1 page: Heewon's 1 to 3 for any carousel made for a creator, 3 the ones to send, kept
 * beside the picks so everyone signed in sees the same. Keyed "<handle>/<run id>" → 1 | 2 | 3. A rating sends
 * nothing.
 */
export const readRatings = () => readStore('_ratings.json');
/** One carousel's rating set (null clears it); answers every rating as stored. */
export const setRating = (key, n) =>
	updateStore('_ratings.json', (all) => {
		if (n === null) delete all[key];
		else all[key] = n;
		return all;
	});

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
	/* The feed's saved pictures of the draft before go (unless they are of this one): it draws the new draft itself until it saves pictures of it. */
	await forgetPictures(handle, id, carousel).catch((e) => console.warn('feed pictures: could not drop', `${handle}/${id}`, String(e?.message ?? e)));
	/* What the page now draws gets its own grade; a grade that fails to come back is asked again by the page. */
	await gradeEdited(handle, id, carousel).catch(() => null);
}

async function forgetPictures(handle, id, carousel) {
	const key = `${handle}/${id}`;
	const src = await draftHash(JSON.parse(JSON.stringify(carousel)));
	if (!(await readStore(FEED_INDEX))[key]) return;
	await updateStore(FEED_INDEX, (idx) => dropUnless(idx, key, src));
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

/* A file of any kind in the private store (Blob in production, audit-data/ locally), written whole. */
async function putFile(path, bytes, type) {
	if (env.BLOB_READ_WRITE_TOKEN) {
		await put(`audit/${path}`, bytes, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: false, allowOverwrite: true, contentType: type });
		return;
	}
	const at = join(process.cwd(), 'audit-data/files', path);
	await mkdir(dirname(at), { recursive: true });
	await writeFile(at, bytes);
}

/**
 * The carousel action box (audit-editor.js and .css), bundled from sahasra's ovid engine by
 * scripts/audit-editor/build.mjs. It is Stan's code, so it lives in the private store under
 * audit/_editor/ (locally, the gitignored audit-data/_editor/), never in this public repo.
 */
export async function editorBundle(name, inm) {
	/* Dev only: a build made with `build.mjs --dev` (audit-data/_editor-dev, gitignored) is tried first, so a new
	   editor can be seen on this machine before it goes to the store, which every site reads at once. */
	if (dev) {
		const local = await readFile(join(process.cwd(), 'audit-data/_editor-dev', name)).catch(() => null);
		if (local) return { status: 200, body: local };
	}
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/_editor/${name}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: false, ...(inm ? { ifNoneMatch: inm } : {}) }).catch(() => null);
		if (got?.statusCode === 304) return { status: 304, etag: got.blob.etag };
		if (got?.statusCode === 200) return { status: 200, body: got.stream, etag: got.blob.etag };
	}
	const body = await readFile(join(process.cwd(), 'audit-data/_editor', name)).catch(() => null);
	return body && { status: 200, body };
}
