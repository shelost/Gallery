/*
 * Saved slide pictures for the Create feed. A carousel kept only as its draft (every cloud run) used to be drawn in
 * the browser, slide by slide, each time it scrolled into view: ~1 s a slide on the main thread, so older carousels
 * sat grey for seconds while scrolling. Now each finished carousel's slides are kept as small WebPs (540 wide, the
 * size the feed shows them), drawn once by the editor's own renderer: by the page that first draws it, after an edit,
 * or by the backfill (scripts/feed-backfill.mjs). The feed shows those; live drawing is left to the open editor.
 *
 * Where they are kept: a private R2 bucket behind its own small worker (workers/feed-pictures) when FEED_WORKER_URL
 * and FEED_SECRET are set, else the private Blob store beside the run's other files. Either way the key is the same:
 * <handle>/gens/<id>/feed/<src>-<r>/<i>.webp, where src is the hash of the draft the pictures were drawn from and r
 * the renderer's version, so a new draft or renderer is a new address and an old address never changes (cached for
 * good). _feed/index.json says which version each carousel has; the list (state.json) carries it to the page.
 *
 * Kept apart from audit.js (no SvelteKit imports) so its tests run on their own (tests/feed-pictures.test.mjs). The
 * worker checks the same two signatures with WebCrypto; their formats are defined here.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const INDEX = '_feed/index.json';
const HANDLE = /^\w[\w.]{0,39}$/;
const ID = /^[\w-]{1,40}$/;
const VERSION = /^[0-9a-f]{16}-[\w]{1,40}$/;
/* The only keys a read link opens: one creator's feed pictures, nothing else of theirs. */
export const PICTURE = /^(\w[\w.]{0,39})\/gens\/[\w-]{1,40}\/feed\/[0-9a-f]{16}-\w{1,40}\/\d{1,2}\.webp$/;
export const MAX_SLIDES = 30;
export const MAX_BYTES = 400_000;

const hmac = (secret, msg) => createHmac('sha256', secret).update(msg).digest('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** The draft's version: the first 16 hex of the SHA-256 of its JSON (as parsed, so spacing doesn't count). */
export async function draftHash(draft) {
	return createHash('sha256').update(JSON.stringify(draft)).digest('hex').slice(0, 16);
}

/** Where slide `i` of a carousel's pictures drawn as version `v` is kept. */
export function pictureKey(handle, id, v, i) {
	if (!HANDLE.test(handle) || !ID.test(id) || !/^[\w-]{1,100}$/.test(v) || !Number.isInteger(i) || i < 0 || i >= MAX_SLIDES) throw new Error('bad picture key');
	return `${handle}/gens/${id}/feed/${v}/${i}.webp`;
}

/*
 * A read link's token, for every feed picture of one creator: "<expiry>.<hmac>". The expiry is rounded to 12 hours and
 * lands 12 to 24 hours ahead, so the same token (and the same picture address) holds for hours and the browser's
 * copy is used instead of a new download. The page is given tokens only for the creators it may see.
 */
const SLOT = 12 * 36e5;
export function readToken(secret, handle, now = Date.now()) {
	if (!HANDLE.test(handle)) throw new Error('bad handle');
	const exp = (Math.floor(now / SLOT) + 2) * SLOT;
	return `${exp}.${hmac(secret, `read|${handle}|${exp}`)}`;
}
export function readTokenOk(secret, key, token, now = Date.now()) {
	const m = PICTURE.exec(key ?? '');
	const [exp, sig] = String(token ?? '').split('.');
	const e = Number(exp);
	if (!m || !Number.isFinite(e) || e <= now || e > now + 3 * SLOT) return false;
	return same(sig, hmac(secret, `read|${m[1]}|${e}`));
}

/* A write's signature: one key, for ten minutes. Only Gallery's server holds the secret. */
export function writeSig(secret, key, now = Date.now()) {
	const exp = now + 10 * 60e3;
	return `${exp}.${hmac(secret, `put|${key}|${exp}`)}`;
}
export function writeSigOk(secret, key, sig, now = Date.now()) {
	const [exp, h] = String(sig ?? '').split('.');
	const e = Number(exp);
	if (!PICTURE.test(key ?? '') || !Number.isFinite(e) || e <= now || e > now + 15 * 60e3) return false;
	return same(h, hmac(secret, `put|${key}|${e}`));
}

const isWebp = (b) => b?.length > 12 && b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70 && b[8] === 87 && b[9] === 69 && b[10] === 66 && b[11] === 80;

/**
 * Why an upload can't be kept, or null. `current`: the hash of the carousel's draft as it is stored now (null when
 * there is none), so pictures drawn from a draft that has since been edited are never kept as its pictures.
 */
export function checkUpload({ handle, id, src, r, colors, files }, current) {
	if (typeof handle !== 'string' || !HANDLE.test(handle)) return 'bad handle';
	if (typeof id !== 'string' || !ID.test(id)) return 'bad id';
	if (!VERSION.test(`${src}-${r}`)) return 'bad version';
	if (!Array.isArray(files) || files.length < 1 || files.length > MAX_SLIDES) return `need 1 to ${MAX_SLIDES} slides`;
	if (!Array.isArray(colors) || colors.length !== files.length || colors.some((c) => typeof c !== 'string' || !/^[0-9a-f]{0,24}$/.test(c))) return 'bad colors';
	for (const f of files) {
		if (!isWebp(f)) return 'not a webp';
		if (f.length > MAX_BYTES) return 'too big';
	}
	if (!current) return 'no draft';
	if (current !== src) return 'draft changed';
	return null;
}

/**
 * The jobs with their saved pictures, where they have them: { v, n, c, s } (s: 'r2' or 'blob', where they are kept),
 * plus old: true when an older renderer drew them (shown, and drawn again by the page). New objects; `jobs` is kept.
 */
export function withFeed(jobs, index, renderer) {
	return jobs.map((j) => {
		const e = index?.[`${j?.handle}/${j?.id}`];
		if (!e?.v || !e.n) return j;
		const feed = { v: e.v, n: e.n, c: e.c ?? [], s: e.s ?? 'blob' };
		if (renderer && e.r !== renderer) feed.old = true;
		return { ...j, feed };
	});
}

/** On a save: forget a carousel's pictures unless they were drawn from the draft just saved (hash `src`). */
export function dropUnless(index, key, src) {
	if (index[key] && index[key].src !== src) delete index[key];
	return index;
}
