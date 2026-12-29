// Stanley's engine as a second way to write a carousel, beside the Ovid cloud. Written before the module, one test per
// way it could fail quietly and cost something:
//   1. With no setting, an unreadable one, or one naming an unknown engine, a carousel goes to Ovid (the default must
//      never move by accident: merging this changes nothing live).
//   2. A setting that names Stanley while Stanley isn't configured (no address or key) still goes to Ovid, not nowhere.
//   3. An explicit choice on the Create page ('mac', 'next', 'ovid') is never taken over by the setting.
//   4. A refusal from Stanley records no job (nothing would ever finish it) and says why.
//   5. The service key is only ever sent to Stanley's own address, never to a picture's host elsewhere.
//   6. A finished carousel whose pictures can't all be copied stays unfinished and is tried again, never shown with
//      slides missing.
//   7. A job Stanley never finishes stops waiting (failed) instead of polling forever.
//   8. Two carousels started at once both stay on the list (a write must not drop the other's job).
//   9. A finished job is listed like the other engines' runs: a valid run id, its pictures, and a draft the editor and
//      the creator pages can open.
// Added with the layout (Stanley's route now returns each slide's layers):
//  10. Asking after a job names the creator: Stanley's route refuses a status read without it, which would leave the
//      job waiting until it is given up on.
//  11. A slide that is a photo with words opens with its words as editable text over its photo, copied in, and the
//      key never goes to the photo's host.
//  12. A photo that won't copy leaves that slide its finished picture: never a job stuck, nor a slide with no photo.
// Everything below is made-up data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GIVE_UP_MS, JOBS, SYNC_MS, engineFor, stanleyConfigured, stanleyEngine } from '../src/lib/server/stanley-engine.js';

const KEY = 'k'.repeat(40);
const ENV = { STANLEY_ENGINE_URL: 'https://stanley.example.test', STANLEY_ENGINE_KEY: KEY };
const PNG = (() => {
	// The 24 bytes a PNG's size is read from: signature, IHDR length and type, width 1080, height 1350.
	const b = Buffer.alloc(40);
	Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
	b.writeUInt32BE(13, 8);
	b.write('IHDR', 12, 'ascii');
	b.writeUInt32BE(1080, 16);
	b.writeUInt32BE(1350, 20);
	return b;
})();

function fakeStanley({ env = ENV } = {}) {
	const calls = [];
	const remote = { jobs: new Map(), refuse: null, down: false, pictures: new Map(), nextId: 1 };
	const fetch = async (url, init = {}) => {
		const u = new URL(url);
		const headers = new Headers(init.headers ?? {});
		calls.push({ url: u.href, method: init.method ?? 'GET', key: headers.get('x-service-key') });
		if (remote.down) throw new Error('connection refused');
		if (u.origin === 'https://stanley.example.test' && u.pathname === '/v1/internal/carousel-build' && init.method === 'POST') {
			if (remote.refuse) return Response.json({ reason: remote.refuse }, { status: 409 });
			const id = `sj${remote.nextId++}`;
			remote.jobs.set(id, { status: 'queued', body: JSON.parse(init.body) });
			return Response.json({ job_id: id }, { status: 202 });
		}
		const m = /^\/v1\/internal\/carousel-build\/([\w-]+)$/.exec(u.pathname);
		if (u.origin === 'https://stanley.example.test' && m) {
			const j = remote.jobs.get(m[1]);
			return j ? Response.json(j.answer ?? { status: j.status }) : Response.json({ reason: 'not-found' }, { status: 404 });
		}
		const pic = remote.pictures.get(u.href);
		if (pic) return pic === 'fail' ? new Response('nope', { status: 500 }) : new Response(pic, { headers: { 'content-type': 'image/png' } });
		return new Response('not found', { status: 404 });
	};
	const store = new Map();
	const files = new Map();
	const read = async (name) => structuredClone(store.get(name) ?? {});
	const update = async (name, edit) => {
		const value = structuredClone(store.get(name) ?? {});
		const out = edit(value);
		store.set(name, value);
		return out;
	};
	const write = async (name, value) => void store.set(name, structuredClone(value));
	const putFile = async (path, bytes, type) => void files.set(path, { bytes, type });
	let t = Date.parse('2026-12-29T15:00:00Z');
	const clock = { now: () => t, pass: (ms) => (t += ms) };
	const engine = stanleyEngine({ env, fetch, read, update, write, putFile, now: clock.now });
	return { engine, remote, calls, store, files, clock };
}

const finish = (remote, id, slides) => {
	remote.jobs.get(id).answer = { status: 'done', slides };
};

/* 1, 2, 3 */
test('no setting, a broken one, or an unknown engine goes to Ovid', () => {
	for (const settings of [undefined, null, {}, 'stanley', { engine: 'STANLEY!' }, { engine: 42 }, { creators: 'x' }]) {
		assert.equal(engineFor(settings, 'made.up', null, ENV), 'ovid', JSON.stringify(settings));
	}
});

test('a setting naming Stanley goes to Stanley only once Stanley is configured', () => {
	assert.equal(engineFor({ engine: 'stanley' }, 'made.up', null, ENV), 'stanley');
	assert.equal(engineFor({ engine: 'stanley' }, 'made.up', null, {}), 'ovid');
	assert.equal(engineFor({ engine: 'stanley' }, 'made.up', null, { STANLEY_ENGINE_URL: ENV.STANLEY_ENGINE_URL, STANLEY_ENGINE_KEY: 'short' }), 'ovid', 'a short key is no key');
	assert.equal(engineFor({ engine: 'stanley' }, 'made.up', null, { ...ENV, STANLEY_ENGINE_URL: 'ftp://stanley.example.test' }), 'ovid');
	assert.equal(stanleyConfigured(ENV), true);
});

test('one creator can be set apart from the default, either way', () => {
	assert.equal(engineFor({ creators: { 'made.up': 'stanley' } }, 'made.up', null, ENV), 'stanley');
	assert.equal(engineFor({ creators: { 'made.up': 'stanley' } }, 'other.one', null, ENV), 'ovid');
	assert.equal(engineFor({ engine: 'stanley', creators: { 'made.up': 'ovid' } }, 'made.up', null, ENV), 'ovid');
	assert.equal(engineFor({ creators: { __proto__: 'stanley' } }, '__proto__', null, ENV), 'ovid');
});

test('an engine picked by hand wins over the setting', () => {
	for (const asked of ['mac', 'next', 'ovid']) assert.equal(engineFor({ engine: 'stanley' }, 'made.up', asked, ENV), 'ovid', asked);
	assert.equal(engineFor({}, 'made.up', 'stanley', ENV), 'stanley');
	assert.equal(engineFor({}, 'made.up', 'stanley', {}), 'ovid', 'picked by hand but not configured');
});

/* 4 */
test('a refusal records no job and says why', async () => {
	const { engine, remote, store } = fakeStanley();
	remote.refuse = 'not-enrolled';
	assert.deepEqual(await engine.start('made.up', 'a carousel about vans'), { reason: 'not-enrolled' });
	remote.refuse = null;
	remote.down = true;
	assert.deepEqual(await engine.start('made.up', 'a carousel about vans'), { reason: 'offline' });
	assert.equal(store.get(JOBS), undefined);
});

test('an accepted carousel is listed at once as queued, with Stanley named', async () => {
	const { engine, remote } = fakeStanley();
	const got = await engine.start('made.up', 'a carousel about vans');
	assert.equal(got.item.status, 'queued');
	assert.equal(got.item.engine, 'stanley');
	assert.equal(got.item.handle, 'made.up');
	assert.deepEqual(remote.jobs.get('sj1').body, { instagram_handle: 'made.up', prompt: 'a carousel about vans', request_id: got.item.id });
	assert.deepEqual((await engine.queueItems()).map((i) => i.id), [got.item.id]);
});

/* 5 */
test('the key goes to Stanley and nowhere else', async () => {
	const { engine, remote, calls, clock } = fakeStanley();
	const { item } = await engine.start('made.up', 'a carousel about vans');
	remote.pictures.set('https://stanley.example.test/media/a.png', PNG);
	remote.pictures.set('https://cdn.example.test/b.png', PNG);
	finish(remote, 'sj1', [
		{ image_url: 'https://stanley.example.test/media/a.png', text: 'one' },
		{ image_url: 'https://cdn.example.test/b.png', text: 'two' }
	]);
	clock.pass(SYNC_MS);
	await engine.sync();
	const elsewhere = calls.filter((c) => !c.url.startsWith('https://stanley.example.test/'));
	assert.ok(elsewhere.length > 0, 'the picture on the other host was fetched');
	assert.ok(elsewhere.every((c) => c.key === null), 'without the key');
	assert.ok(calls.filter((c) => c.url.startsWith('https://stanley.example.test/')).every((c) => c.key === KEY));
	assert.equal((await engine.gens()).find((g) => g.id === item.id)?.status, 'done');
});

test('a picture that is not an http(s) address is refused', async () => {
	const { engine, remote, clock } = fakeStanley();
	await engine.start('made.up', 'a carousel about vans');
	finish(remote, 'sj1', [{ image_url: 'file:///etc/passwd', text: 'one' }]);
	clock.pass(SYNC_MS);
	await engine.sync();
	assert.deepEqual(await engine.gens(), []);
});

/* 6 */
test('a finished carousel with a picture that will not copy waits and is tried again', async () => {
	const { engine, remote, files, clock } = fakeStanley();
	const { item } = await engine.start('made.up', 'a carousel about vans');
	remote.pictures.set('https://stanley.example.test/media/a.png', PNG);
	remote.pictures.set('https://stanley.example.test/media/b.png', 'fail');
	finish(remote, 'sj1', [
		{ image_url: 'https://stanley.example.test/media/a.png', text: 'one' },
		{ image_url: 'https://stanley.example.test/media/b.png', text: 'two' }
	]);
	clock.pass(SYNC_MS);
	await engine.sync();
	assert.deepEqual(await engine.gens(), [], 'not listed with a slide missing');
	assert.equal((await engine.queueItems())[0].status, 'running');
	assert.equal(files.has(`made.up/gens/${item.id}/carousel.json`), false);
	remote.pictures.set('https://stanley.example.test/media/b.png', PNG);
	clock.pass(SYNC_MS);
	await engine.sync();
	const [gen] = await engine.gens();
	assert.equal(gen.id, item.id);
	assert.deepEqual(gen.slides, ['slide-1.png', 'slide-2.png']);
});

test('asks are shared: a sync within SYNC_MS does not reach Stanley again', async () => {
	const { engine, calls, clock } = fakeStanley();
	await engine.start('made.up', 'a carousel about vans');
	clock.pass(SYNC_MS);
	await engine.sync();
	const n = calls.length;
	await engine.sync();
	await engine.sync();
	assert.equal(calls.length, n);
});

/* 7 */
test('a job Stanley never finishes is given up on', async () => {
	const { engine, remote, clock } = fakeStanley();
	await engine.start('made.up', 'a carousel about vans');
	remote.jobs.get('sj1').status = 'running';
	clock.pass(GIVE_UP_MS + 1);
	await engine.sync();
	const [item] = await engine.queueItems();
	assert.equal(item.status, 'failed');
	assert.equal(item.error, 'timeout');
});

test('a job Stanley says failed is failed, with its reason', async () => {
	const { engine, remote, clock } = fakeStanley();
	await engine.start('made.up', 'a carousel about vans');
	remote.jobs.get('sj1').answer = { status: 'failed', reason: 'no_photos' };
	clock.pass(SYNC_MS);
	await engine.sync();
	const [item] = await engine.queueItems();
	assert.equal(item.status, 'failed');
	assert.equal(item.error, 'no_photos');
});

/* 8 */
test('two carousels started together are both kept', async () => {
	const { engine } = fakeStanley();
	const [a, b] = await Promise.all([engine.start('made.up', 'first carousel'), engine.start('other.one', 'second carousel')]);
	const ids = (await engine.queueItems()).map((i) => i.id).sort();
	assert.deepEqual(ids, [a.item.id, b.item.id].sort());
	assert.notEqual(a.item.id, b.item.id);
});

/* 9 */
test('a finished job is listed like the other engines, with a draft the editor can open', async () => {
	const { engine, remote, files, clock } = fakeStanley();
	const { item } = await engine.start('made.up', 'a carousel about vans');
	assert.match(item.id, /^[\w-]{1,40}$/);
	assert.ok(Math.abs(parseInt(item.id.split('-')[0], 36) - clock.now()) < 1000, 'its id starts with when it was made, as the cloud ids do');
	remote.pictures.set('https://stanley.example.test/media/a.png', PNG);
	finish(remote, 'sj1', [{ image_url: 'https://stanley.example.test/media/a.png', text: 'The hook' }]);
	clock.pass(SYNC_MS);
	await engine.sync();
	const [gen] = await engine.gens();
	assert.equal(gen.handle, 'made.up');
	assert.equal(gen.status, 'done');
	assert.equal(gen.carousel, true);
	assert.equal(gen.from, 'stanley');
	assert.deepEqual(gen.texts, ['The hook']);
	const pic = files.get(`made.up/gens/${item.id}/slide-1.png`);
	assert.equal(pic.type, 'image/png');
	const draft = JSON.parse(files.get(`made.up/gens/${item.id}/carousel.json`).bytes.toString('utf8'));
	assert.equal(draft.aspectRatio, '4:5');
	assert.equal(draft.slides.length, 1);
	assert.equal(draft.slides[0].photoUri, `/audit/files/made.up/gens/${item.id}/slide-1.png`);
	assert.deepEqual(draft.slides[0].textItems, [], 'the words are in the picture');
	assert.deepEqual(await engine.queueItems(), [], 'a finished job leaves the queue');
});

/* 10 */
test('asking after a job names the creator', async () => {
	const { engine, calls, clock } = fakeStanley();
	await engine.start('made.up', 'a carousel about vans');
	clock.pass(SYNC_MS);
	await engine.sync();
	const ask = calls.find((c) => c.method === 'GET' && c.url.includes('/v1/internal/carousel-build/'));
	assert.equal(new URL(ask.url).searchParams.get('instagram_handle'), 'made.up');
});

const LAYOUT = {
	slideIndex: 0,
	photoUri: null,
	elements: [
		{ kind: 'photo', id: 'p', z: 0, transform: { x: 0, y: 0, scale: 1, rotation: 0 }, photoId: 'x', uri: 'https://photos.example.test/signed/p.jpg?sig=1', width: 1080, height: 1350, frame: null },
		{ kind: 'text', id: 't1', z: 1, text: 'The hook', size: 36, maxWidth: 300, transform: { x: 0, y: -120, scale: 1, rotation: 0 },
		  textStyle: { fontFamily: 'InterBold', backdropStyle: 'rectangle', color: '#000000', outlineColor: '#ffffff', textAlign: 'center', italic: false, textCase: 'none' } }
	]
};

/* 11 */
test('a photo with words opens with editable words over its photo, and the key stays home', async () => {
	const { engine, remote, files, calls, clock } = fakeStanley();
	const { item } = await engine.start('made.up', 'a carousel about vans');
	remote.pictures.set('https://stanley.example.test/media/a.png', PNG);
	remote.pictures.set(LAYOUT.elements[0].uri, PNG);
	remote.jobs.get('sj1').answer = { status: 'done', aspect_ratio: '4:5', slides: [{ image_url: 'https://stanley.example.test/media/a.png', texts: ['The hook'], layout: LAYOUT }] };
	clock.pass(SYNC_MS);
	await engine.sync();
	const draft = JSON.parse(files.get(`made.up/gens/${item.id}/carousel.json`).bytes.toString('utf8'));
	const [slide] = draft.slides;
	assert.equal(slide.photoUri, `/audit/files/made.up/gens/${item.id}/photo-1.png`);
	assert.ok(files.has(`made.up/gens/${item.id}/photo-1.png`), 'the photo is copied in');
	assert.equal(slide.textItems.length, 1);
	assert.equal(slide.textItems[0].text, 'The hook');
	assert.equal(slide.selectedTextItemId, 't1');
	const [gen] = await engine.gens();
	assert.deepEqual(gen.slides, ['slide-1.png'], 'the run still shows the finished picture');
	assert.deepEqual(gen.texts, ['The hook']);
	const photoAsk = calls.find((c) => c.url.startsWith('https://photos.example.test/'));
	assert.equal(photoAsk.key, null);
});

/* 12 */
test("a photo that won't copy leaves the slide its picture", async () => {
	const { engine, remote, files, clock } = fakeStanley();
	const { item } = await engine.start('made.up', 'a carousel about vans');
	remote.pictures.set('https://stanley.example.test/media/a.png', PNG);
	remote.pictures.set(LAYOUT.elements[0].uri, 'fail');
	remote.jobs.get('sj1').answer = { status: 'done', aspect_ratio: '4:5', slides: [{ image_url: 'https://stanley.example.test/media/a.png', texts: ['The hook'], layout: LAYOUT }] };
	clock.pass(SYNC_MS);
	await engine.sync();
	const [gen] = await engine.gens();
	assert.equal(gen?.status, 'done');
	const draft = JSON.parse(files.get(`made.up/gens/${item.id}/carousel.json`).bytes.toString('utf8'));
	assert.equal(draft.slides[0].photoUri, `/audit/files/made.up/gens/${item.id}/slide-1.png`);
	assert.deepEqual(draft.slides[0].textItems, []);
});
