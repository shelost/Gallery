import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { env } from '$env/dynamic/private';
import { get, head, list } from '@vercel/blob';

/*
 * Reel videos for the Posts tab's reel viewer: audit/<handle>/reels/<code>.mp4 in the private store (put there by
 * scripts/audit-reel-videos.mjs, which checks each one first), or audit-data/files/<handle>/reels/ locally.
 * Served signed-in like every other file of the audit, with byte ranges: Safari won't play a video whose
 * server can't answer a Range request with 206 Partial Content.
 */
const HANDLE = /^[\w.]{1,40}$/;
const CODE = /^[\w-]{6,20}$/;
const NOT_FOUND = () => new Response('Not found', { status: 404 });
const HEADERS = {
	'x-robots-tag': 'noindex, nofollow',
	'content-type': 'video/mp4',
	'accept-ranges': 'bytes',
	// A stored video is never written over (the upload refuses to), so a browser may keep it a day.
	'cache-control': 'private, max-age=86400'
};
const localDir = (handle) => join(process.cwd(), 'audit-data/files', handle, 'reels');

/** The shortcodes of a creator's reels that have a video stored. */
export async function reelCodes(handle) {
	if (!HANDLE.test(handle)) return [];
	const token = env.BLOB_READ_WRITE_TOKEN;
	const names = token
		? (await list({ prefix: `audit/${handle}/reels/`, token, limit: 1000 }).catch(() => ({ blobs: [] }))).blobs.map((b) => b.pathname.split('/').pop())
		: await readdir(localDir(handle)).catch(() => []);
	return names.filter((n) => n.endsWith('.mp4')).map((n) => n.slice(0, -4)).filter((c) => CODE.test(c));
}

/*
 * A Vercel Function answers with at most 4.5 MB, so a range is served at most CHUNK bytes at a time: a video
 * element asks "bytes=0-", takes the first piece as a 206, and asks again from where it ended.
 */
const CHUNK = 3 * 1024 * 1024;

/* One byte range of a file `size` long, from a Range header (no longer than CHUNK): { start, end }, null for the whole file, or false when unsatisfiable. */
function rangeOf(header, size) {
	const m = /^bytes=(\d*)-(\d*)$/.exec((header ?? '').trim());
	if (!m || (!m[1] && !m[2])) return null;
	let start, end;
	if (!m[1]) {
		start = Math.max(0, size - Number(m[2]));
		end = size - 1;
	} else {
		start = Number(m[1]);
		end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
	}
	return start <= end && start < size ? { start, end: Math.min(end, start + CHUNK - 1) } : false;
}

/** One reel's video as a Response: 206 for a Range request, 200 for the whole of it, 416 for a range past its end. */
export async function reelVideo(handle, code, range) {
	if (!HANDLE.test(handle) || !CODE.test(code)) return NOT_FOUND();
	const token = env.BLOB_READ_WRITE_TOKEN;
	if (!token) return localVideo(handle, code, range);
	const key = `audit/${handle}/reels/${code}.mp4`;
	const meta = await head(key, { token }).catch(() => null);
	if (!meta) return NOT_FOUND();
	const r = rangeOf(range, meta.size);
	if (r === false) return new Response(null, { status: 416, headers: { ...HEADERS, 'content-range': `bytes */${meta.size}` } });
	const got = await get(key, { access: 'private', token, ...(r ? { headers: { range: `bytes=${r.start}-${r.end}` } } : {}) }).catch(() => null);
	if (!got?.stream) return NOT_FOUND();
	const headers = { ...HEADERS, etag: meta.etag ?? got.blob.etag };
	const span = r && got.headers?.get('content-range');
	if (span) return new Response(got.stream, { status: 206, headers: { ...headers, 'content-range': span, 'content-length': String(r.end - r.start + 1) } });
	return new Response(got.stream, { headers: { ...headers, 'content-length': String(meta.size) } });
}

async function localVideo(handle, code, range) {
	const body = await readFile(join(localDir(handle), `${code}.mp4`)).catch(() => null);
	if (!body) return NOT_FOUND();
	const r = rangeOf(range, body.length);
	if (r === false) return new Response(null, { status: 416, headers: { ...HEADERS, 'content-range': `bytes */${body.length}` } });
	if (!r) return new Response(body, { headers: { ...HEADERS, 'content-length': String(body.length) } });
	return new Response(body.subarray(r.start, r.end + 1), {
		status: 206,
		headers: { ...HEADERS, 'content-range': `bytes ${r.start}-${r.end}/${body.length}`, 'content-length': String(r.end - r.start + 1) }
	});
}
