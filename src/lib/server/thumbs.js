/*
 * Thumbnails of the audit's pictures (?w=): WebP with the shorter side at least w pixels, so one still covers a
 * 4:5 slide that wide. Each is made once with sharp and kept in the private store under audit/_thumbs/, beside
 * the data. Kept apart from audit.js (no SvelteKit imports) so its tests can run it against a fake store.
 *
 * A picture can be written again in place (a creator's examples/ fixed and re-uploaded). Two things keep its
 * thumbnail from outliving that:
 *  - The thumbnail is keyed on the ETag of the bytes it was made from, and those bytes are read from the
 *    store's origin, never its CDN. On Dec 20 a thumbnail was made from the CDN's copy of the old picture and
 *    kept under the new picture's ETag, so the Posts tab showed the old, dark cover with no way to clear it.
 *    Keys made before that fix live under audit/_thumbs/<w>/ and are no longer read (THUMB_V).
 *  - A browser keeps a picture that can be written again for five minutes, then asks again (imageCache).
 */

export const THUMB_WIDTHS = [96, 400, 800];

/* A sandbox run's files (<handle>/gens/<id>/…) are written once and never change. */
const WRITTEN_ONCE = /(^|\/)gens\/[\w-]+\//;
export const writtenOnce = (clean) => WRITTEN_ONCE.test(clean);

/* How long a browser keeps a picture. Written-once pictures keep for a week. Any other can be written again, so
   it keeps for five minutes and is then asked again (a 304 while unchanged); no stale-while-revalidate, which
   would show the old picture once more after it changed. */
export const imageCache = (clean) => (writtenOnce(clean) ? 'private, max-age=604800, immutable' : 'private, max-age=300');

/* The thumbnails' namespace. v2: keyed on the ETag of the bytes read from origin. */
const THUMB_V = 'v2';
const tagOf = (etag) => String(etag).replace(/\W/g, '').slice(-16);
export const thumbKey = (w, clean, etag) => (etag ? `audit/_thumbs/${THUMB_V}/${w}/${clean}@${tagOf(etag)}.webp` : `audit/_thumbs/${w}/${clean}.webp`);

export const shrink = (sharp, bytes, w) => sharp(bytes, { failOn: 'none' }).rotate().resize(w, w, { fit: 'outside', withoutEnlargement: true }).webp({ quality: 74, effort: 3 }).toBuffer();

const bytesOf = async (stream) => Buffer.from(await new Response(stream).arrayBuffer());

/**
 * One thumbnail. store: the private store's head/get/put for this token (null where there is none, locally);
 * sharp: the loaded sharp, or null; otherBytes(clean): the picture from elsewhere (the cloud, or audit-data/
 * locally). Returns { status: 304, etag }, { stream, etag }, { bytes }, or null when there is no thumbnail to
 * give (the caller then serves the picture whole).
 */
export async function thumbnail({ store, sharp, clean, w, inm, otherBytes }) {
	if (!store) {
		const original = sharp && (await otherBytes(clean));
		return original ? { bytes: await shrink(sharp, original, w) } : null;
	}
	const once = writtenOnce(clean);
	let key = thumbKey(w, clean);
	if (!once) {
		const meta = await store.head(`audit/${clean}`).catch(() => null);
		if (!meta) return null;
		key = thumbKey(w, clean, meta.etag);
	}
	const kept = await store.get(key, inm ? { ifNoneMatch: inm } : {}).catch(() => null);
	if (kept?.statusCode === 304) return { status: 304, etag: kept.blob.etag };
	if (kept?.statusCode === 200) return { stream: kept.stream, etag: kept.blob.etag };
	if (!sharp) return null;
	/* The picture from origin, and the key from what was read: if it was written again since the head above,
	   the thumbnail is kept under the newer ETag, never the older one. */
	const got = await store.get(`audit/${clean}`, { useCache: false }).catch(() => null);
	let original = null;
	if (got?.statusCode === 200) {
		original = await bytesOf(got.stream);
		if (!once) key = thumbKey(w, clean, got.blob.etag);
	} else if (once) original = await otherBytes(clean);
	if (!original) return null;
	const bytes = await shrink(sharp, original, w);
	await store.put(key, bytes, { addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp' }).catch(() => {});
	return { bytes };
}
