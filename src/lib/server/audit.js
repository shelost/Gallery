import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, extname } from 'node:path';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { BlobPreconditionFailedError, get, list, put } from '@vercel/blob';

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
const HEADERS = { 'cache-control': 'private, max-age=3600', 'x-robots-tag': 'noindex, nofollow' };
const FRESH = { 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow' };

/** One file of the audit's data, as a Response (404 if missing). */
export async function file(path) {
	const clean = normalize(path).replace(/^(\.\.(\/|$))+/, '');
	if (!clean || clean.startsWith('/') || clean.includes('..')) return new Response('Not found', { status: 404 });
	const type = TYPES[extname(clean).toLowerCase()] ?? 'application/octet-stream';
	/* Data files change as the pipelines run, so they are always read fresh; images keep their hour. */
	const headers = { ...(type.startsWith('application/json') || type.startsWith('text/') ? FRESH : HEADERS), 'content-type': type };
	if (clean === '_gens/state.json' && cloudOn()) return withCloudGens(headers);
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/${clean}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: !headers['cache-control'].includes('no-cache') }).catch(() => null);
		if (got?.statusCode === 200) return new Response(got.stream, { headers });
		return cloudFile(clean, headers);
	}
	try {
		const body = await readFile(join(process.cwd(), 'audit-data/files', clean));
		return new Response(body, { headers });
	} catch {
		return cloudFile(clean, headers);
	}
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

async function cloudFile(clean, headers) {
	if (!cloudOn()) return new Response('Not found', { status: 404 });
	const res = await cloud(`/files/${clean.split('/').map(encodeURIComponent).join('/')}`).catch(() => null);
	if (!res?.ok) return new Response('Not found', { status: 404 });
	return new Response(res.body, { headers });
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

/* What the cloud is doing: its requests, and today's spending against its cap. Null when it is off or down. */
export async function readCloudQueue() {
	if (!cloudOn()) return null;
	return cloud('/jobs').then((r) => (r.ok ? r.json() : null), () => null);
}

/** A visitor as the cloud's limits see them: their address, hashed with a secret so it can't be read back. */
export const visitorOf = (address) => createHmac('sha256', env.AUDIT_PASSWORD || 'local').update(`visitor:${address}`).digest('hex').slice(0, 24);

/** Ask the cloud for a carousel: the queued item, or the reason it said no. */
export async function addCloudJob(handle, prompt, visitor) {
	const res = await cloud('/jobs', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'x-ovid-visitor': visitor },
		body: JSON.stringify({ handle, prompt })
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

export async function addToQueue(handle, prompt) {
	const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
	const item = { id, handle, prompt, status: 'queued', at: new Date().toISOString() };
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
export async function editorBundle(name) {
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/_editor/${name}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: false }).catch(() => null);
		if (got?.statusCode === 200) return got.stream;
	}
	return readFile(join(process.cwd(), 'audit-data/_editor', name)).catch(() => null);
}
