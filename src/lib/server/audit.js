import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, extname } from 'node:path';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { get, list, put } from '@vercel/blob';

/*
 * The /audit page is private: one shared password (AUDIT_PASSWORD, set in Vercel), kept as a
 * signed cookie. Its data never ships with the site: in production it is read from a private
 * Vercel Blob store (BLOB_READ_WRITE_TOKEN) under audit/; locally, from the gitignored audit-data/.
 */
export const COOKIE = 'audit';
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
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/${clean}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN, useCache: !headers['cache-control'].includes('no-cache') }).catch(() => null);
		if (!got || got.statusCode !== 200) return new Response('Not found', { status: 404 });
		return new Response(got.stream, { headers });
	}
	try {
		const body = await readFile(join(process.cwd(), 'audit-data/files', clean));
		return new Response(body, { headers });
	} catch {
		return new Response('Not found', { status: 404 });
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

/* Grades: what the reviewer thought of each generated carousel, keyed by "<handle>/<run id>". */
export const readGrades = () => readStore('_grades.json');
export const writeGrades = (grades) => writeStore('_grades.json', grades);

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
