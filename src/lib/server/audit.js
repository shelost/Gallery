import { createHmac, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { get } from '@vercel/blob';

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

/** One file of the audit's data, as a Response (404 if missing). */
export async function file(path) {
	const clean = normalize(path).replace(/^(\.\.(\/|$))+/, '');
	if (!clean || clean.startsWith('/') || clean.includes('..')) return new Response('Not found', { status: 404 });
	const type = TYPES[extname(clean).toLowerCase()] ?? 'application/octet-stream';
	if (env.BLOB_READ_WRITE_TOKEN) {
		const got = await get(`audit/${clean}`, { access: 'private', token: env.BLOB_READ_WRITE_TOKEN }).catch(() => null);
		if (!got || got.statusCode !== 200) return new Response('Not found', { status: 404 });
		return new Response(got.stream, { headers: { ...HEADERS, 'content-type': type } });
	}
	try {
		const body = await readFile(join(process.cwd(), 'audit-data/files', clean));
		return new Response(body, { headers: { ...HEADERS, 'content-type': type } });
	} catch {
		return new Response('Not found', { status: 404 });
	}
}
