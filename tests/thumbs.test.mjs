// The failure this names (Dec 20): a creator's example picture was written again in place, and its thumbnail
// was made from the store's CDN copy of the old picture, then kept under the new picture's ETag. The Posts tab
// showed the old, dark cover from then on. The fake store below has a CDN that never lets go of the first copy
// it served, the worst case, so a thumbnail made from anything but origin comes out wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { imageCache, thumbnail, thumbKey } from '../src/lib/server/thumbs.js';

const solid = (v) => sharp({ create: { width: 1080, height: 1350, channels: 3, background: { r: v, g: v, b: v } } }).jpeg().toBuffer();
const brightness = async (bytes) => (await sharp(bytes).greyscale().stats()).channels[0].mean;

function fakeStore() {
	const origin = new Map(); // pathname -> { bytes, etag }
	const cdn = new Map(); // pathname -> the first copy the CDN served
	let n = 0;
	const stream = (bytes) => new Response(bytes).body;
	return {
		origin,
		write(path, bytes) {
			origin.set(path, { bytes: Buffer.from(bytes), etag: `"etag-${++n}"` });
		},
		async head(path) {
			const o = origin.get(path);
			return o ? { etag: o.etag } : null;
		},
		async get(path, { useCache = true, ifNoneMatch } = {}) {
			let o = origin.get(path);
			if (!o) return null;
			if (useCache) {
				if (!cdn.has(path)) cdn.set(path, o);
				o = cdn.get(path);
			}
			if (ifNoneMatch && ifNoneMatch === o.etag) return { statusCode: 304, stream: null, blob: { etag: o.etag } };
			return { statusCode: 200, stream: stream(o.bytes), blob: { etag: o.etag } };
		},
		async put(path, bytes) {
			this.write(path, bytes);
		}
	};
}

const bytesOf = async (t) => t.bytes ?? Buffer.from(await new Response(t.stream).arrayBuffer());
const ask = (store, clean, w = 96) => thumbnail({ store, sharp, clean, w, otherBytes: async () => null });

test('a picture written again gets a thumbnail of its new bytes, even while the CDN holds the old ones', async () => {
	const store = fakeStore();
	const clean = 'somecreator/examples/AAAAAAAAAAA_01.jpg';
	store.write(`audit/${clean}`, await solid(30));
	assert.ok((await brightness(await bytesOf(await ask(store, clean)))) < 60, 'the first thumbnail is of the dark picture');
	// The full-size picture is drawn too, which puts the dark copy in the CDN.
	await store.get(`audit/${clean}`);
	store.write(`audit/${clean}`, await solid(230));
	const fresh = await ask(store, clean);
	assert.ok((await brightness(await bytesOf(fresh))) > 200, 'the thumbnail after the overwrite is of the bright picture');
	// And the one kept for the next visitor is the bright one too.
	const kept = await ask(store, clean);
	assert.ok(kept.stream, 'the second ask is served from the kept thumbnail');
	assert.ok((await brightness(await bytesOf(kept))) > 200, 'the kept thumbnail is of the bright picture');
});

test("a thumbnail is kept under the ETag of the bytes it was made from, not the one the head saw first", async () => {
	const store = fakeStore();
	const clean = 'somecreator/examples/BBBBBBBBBBB_01.jpg';
	store.write(`audit/${clean}`, await solid(30));
	const headSaw = (await store.head(`audit/${clean}`)).etag;
	// Written again between the head and the read.
	const head = store.head.bind(store);
	store.head = async (p) => {
		const h = await head(p);
		store.write(`audit/${clean}`, await solid(230));
		store.head = head;
		return h;
	};
	await ask(store, clean);
	assert.equal(store.origin.has(thumbKey(96, clean, headSaw)), false, 'nothing kept under the ETag of bytes it never read');
	const now = store.origin.get(`audit/${clean}`).etag;
	assert.ok((await brightness(store.origin.get(thumbKey(96, clean, now)).bytes)) > 200, 'kept under the new ETag, made from the new bytes');
});

test('a picture that can be written again is never kept by a browser for more than five minutes', () => {
	for (const clean of ['somecreator/examples/AAAAAAAAAAA_01.jpg', 'somecreator/examples/avatar.jpg', 'somecreator/profile-grid.png']) {
		const cc = imageCache(clean);
		const age = Number(cc.match(/max-age=(\d+)/)?.[1]);
		assert.ok(age <= 300, `${clean}: max-age ${age}`);
		assert.doesNotMatch(cc, /stale-while-revalidate|immutable/, `${clean}: ${cc}`);
	}
	assert.match(imageCache('somecreator/gens/abc-123/photos/p.jpg'), /immutable/, "a sandbox run's pictures never change, so they keep");
});
