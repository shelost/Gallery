// Saved slide pictures for the Create feed (src/lib/server/feed-pictures.js). Each test names a failure that would
// be silent: a feed showing a carousel as it was before an edit, one creator's pictures opening for another, a
// link that never expires, or something other than a small WebP kept as a slide. Made-up data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftHash, pictureKey, readToken, readTokenOk, writeSig, writeSigOk, checkUpload, withFeed, dropUnless, INDEX } from '../src/lib/server/feed-pictures.js';

const SECRET = 'test-secret-not-real-0123456789abcdef';
const NOW = Date.parse('2026-12-24T12:00:00Z');
const webp = (n = 2000) => { const b = new Uint8Array(n); b.set([82, 73, 70, 70], 0); b.set([87, 69, 66, 80], 8); return b; };

test('a draft hashes the same however its JSON was spaced, and differently once a word changes', async () => {
	const d = { slides: [{ textItems: [{ text: 'one' }] }], aspectRatio: '4:5' };
	const spaced = JSON.parse(JSON.stringify(d, null, 1));
	assert.equal(await draftHash(d), await draftHash(spaced));
	assert.notEqual(await draftHash(d), await draftHash({ ...d, slides: [{ textItems: [{ text: 'two' }] }] }));
});

test('pictures are kept beside their run, under the version they were drawn from', () => {
	assert.equal(pictureKey('made.up', 'mx1-ab', 'aa11-bb22', 3), 'made.up/gens/mx1-ab/feed/aa11-bb22/3.webp');
	assert.throws(() => pictureKey('../x', 'mx1', 'v', 0));
	assert.throws(() => pictureKey('made.up', 'mx1', '../v', 0));
});

test("a read link for one creator never opens another creator's pictures", () => {
	const t = readToken(SECRET, 'made.up', NOW);
	assert.ok(readTokenOk(SECRET, 'made.up/gens/mx1/feed/0123456789abcdef-r1/0.webp', t, NOW));
	assert.ok(!readTokenOk(SECRET, 'other.one/gens/mx1/feed/0123456789abcdef-r1/0.webp', t, NOW));
	assert.ok(!readTokenOk(SECRET, 'made.up.x/gens/mx1/feed/0123456789abcdef-r1/0.webp', t, NOW));
	assert.ok(!readTokenOk(SECRET, 'made.up/../other.one/gens/mx1/feed/0123456789abcdef-r1/0.webp', t, NOW));
	// Only feed pictures: a token never reads a creator's photos or drafts.
	assert.ok(!readTokenOk(SECRET, 'made.up/gens/mx1/carousel.json', t, NOW));
	assert.ok(!readTokenOk(SECRET, 'made.up/examples/avatar.png', t, NOW));
});

test('a read link expires, and a forged or wrong-secret one is refused', () => {
	const t = readToken(SECRET, 'made.up', NOW);
	const key = 'made.up/gens/mx1/feed/0123456789abcdef-r1/0.webp';
	assert.ok(!readTokenOk(SECRET, key, t, NOW + 3 * 864e5));
	assert.ok(!readTokenOk('another-secret-0123456789abcdef0', key, t, NOW));
	assert.ok(!readTokenOk(SECRET, key, '', NOW));
	assert.ok(!readTokenOk(SECRET, key, `${t.split('.')[0]}.${'0'.repeat(64)}`, NOW));
	// Pushing the expiry later breaks the signature.
	const [exp, sig] = t.split('.');
	assert.ok(!readTokenOk(SECRET, key, `${Number(exp) + 864e5}.${sig}`, NOW));
});

test('a read link stays the same for hours, so the browser keeps the picture instead of asking again', () => {
	assert.equal(readToken(SECRET, 'made.up', NOW), readToken(SECRET, 'made.up', NOW + 2 * 36e5));
});

test('only Gallery can write: an unsigned, stale or other-key write is refused', () => {
	const key = 'made.up/gens/mx1/feed/0123456789abcdef-r1/0.webp';
	const s = writeSig(SECRET, key, NOW);
	assert.ok(writeSigOk(SECRET, key, s, NOW));
	assert.ok(!writeSigOk(SECRET, 'made.up/gens/mx1/feed/0123456789abcdef-r1/1.webp', s, NOW));
	assert.ok(!writeSigOk(SECRET, key, s, NOW + 20 * 60e3));
	assert.ok(!writeSigOk(SECRET, key, '', NOW));
	assert.ok(!writeSigOk(SECRET, key, readToken(SECRET, 'made.up', NOW), NOW));
});

test('an upload drawn from an older draft is refused, so an edited carousel never shows as it was', () => {
	const ok = { handle: 'made.up', id: 'mx1-ab', src: 'a'.repeat(16), r: 'b'.repeat(12), colors: ['abcabcabcabc'], files: [webp()] };
	assert.equal(checkUpload(ok, 'a'.repeat(16)), null);
	assert.match(checkUpload(ok, 'c'.repeat(16)), /draft changed/);
	assert.match(checkUpload(ok, null), /no draft/);
});

test('only small WebPs are kept as slides', () => {
	const base = { handle: 'made.up', id: 'mx1-ab', src: 'a'.repeat(16), r: 'b'.repeat(12), colors: ['abcabcabcabc'] };
	assert.match(checkUpload({ ...base, files: [new Uint8Array(2000)] }, base.src), /webp/i);
	assert.match(checkUpload({ ...base, files: [webp(600_000)] }, base.src), /too big/);
	assert.match(checkUpload({ ...base, files: [] }, base.src), /slides/);
	assert.match(checkUpload({ ...base, files: Array.from({ length: 31 }, () => webp()) }, base.src), /slides/);
	assert.match(checkUpload({ ...base, handle: '../x', files: [webp()] }, base.src), /handle/);
});

test("the list carries each carousel's pictures only when they were drawn from its current draft and renderer", () => {
	const jobs = [{ handle: 'made.up', id: 'a' }, { handle: 'made.up', id: 'b' }, { handle: 'other.one', id: 'c' }];
	const index = { 'made.up/a': { v: 'x1-r1', src: 'x1', r: 'r1', n: 6, c: ['abc'], s: 'blob' }, 'other.one/c': { v: 'y1-r0', src: 'y1', r: 'r0', n: 5, c: [], s: 'r2' } };
	const out = withFeed(jobs, index, 'r1');
	assert.deepEqual(out[0].feed, { v: 'x1-r1', n: 6, c: ['abc'], s: 'blob' });
	assert.equal(out[1].feed, undefined);
	// Drawn by an older renderer: shown, marked so the page draws it again and saves the new one.
	assert.equal(out[2].feed.old, true);
	// The jobs given are not changed in place.
	assert.equal(jobs[0].feed, undefined);
});

test("a save drops the carousel's pictures unless they were drawn from what was just saved", () => {
	const idx = { 'made.up/a': { src: 'old' }, 'made.up/b': { src: 'new' } };
	dropUnless(idx, 'made.up/a', 'new');
	dropUnless(idx, 'made.up/b', 'new');
	assert.deepEqual(Object.keys(idx), ['made.up/b']);
	assert.equal(INDEX, '_feed/index.json');
});
