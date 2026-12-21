// The failure this names (Dec 20): the Cloudflare account spent its Durable Object reads for the day, the cloud's
// job board answered 500 (error 1101) on /jobs and /gens until 00:00 UTC, and the page's list of finished
// carousels came back empty. The Remix page said "No carousels have been remade from a reel yet." with every
// carousel still in storage. A board that answers 500 must never turn into an empty list that reads as "none".
// The fake cloud below is made-up data only: its board can be taken down, its bucket listed a page at a time.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { SAVED, cloudGens, _reset } from '../src/lib/server/cloud-gens.js';

const T0 = Date.parse('2026-12-19T10:00:00Z');
const idAt = (ms, tail) => `${ms.toString(36)}-${tail}`;
const A = idAt(T0, 'aaaa'), B = idAt(T0 + 60e3, 'bbbb'), Q = idAt(T0 + 120e3, 'qqqq'), P = idAt(T0 + 180e3, 'pppp'), N = idAt(T0 + 240e3, 'nnnn');
const reel = (code) => ({ kind: 'reel', url: `https://www.instagram.com/reel/${code}/`, plays: 1000 });

function fakeCloud({ board = 'up', bucket = 'up' } = {}) {
	const files = new Map();
	const run = (h, id, run, ...more) => {
		files.set(`${h}/gens/${id}/run.json`, run);
		for (const n of ['carousel', 'source', ...more]) files.set(`${h}/gens/${id}/${n}.json`, {});
	};
	run('made.up', A, { id: A, prompt: 'one', seconds: 90, source: reel('FakeReel0001'), series: { id: 's1', name: 'One', by: 'x' } });
	run('made.up', B, { id: B, prompt: 'two', seconds: 80, source: reel('FakeReel0002') });
	run('other.one', P, { id: P, prompt: 'purged', source: reel('FakeReel0003') });
	/* A queued remix: its source.json is written before it runs, so it has no run.json or carousel yet. */
	files.set(`made.up/gens/${Q}/source.json`, {});
	/* A carousel from a prompt, not a reel: no source.json. */
	files.set(`made.up/gens/${N}/run.json`, { id: N, prompt: 'not a remix' });
	files.set(`made.up/gens/${N}/carousel.json`, {});
	files.set('_purge/do-not-ship.json', { gens: [`other.one/${P}`] });
	for (let i = 0; i < 5; i++) files.set(`made.up/gens/${A}/slide-${i}.jpg`, null);
	const boardJobs = [{ id: A, handle: 'made.up', status: 'done', remix: reel('FakeReel0001') }];
	const calls = [];
	const res = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
	const ask = async (path) => {
		calls.push(path);
		const u = new URL(path, 'https://cloud');
		if (u.pathname === '/gens' || u.pathname === '/jobs') return board === 'up' ? res(200, u.pathname === '/gens' ? { jobs: boardJobs } : { items: [] }) : res(500, 'error code: 1101');
		if (bucket === 'down') return null;
		if (u.pathname === '/list') {
			const keys = [...files.keys()].sort();
			const from = Number(u.searchParams.get('cursor') ?? 0), size = 4;
			return res(200, { files: keys.slice(from, from + size).map((key) => ({ key, size: 1 })), cursor: from + size < keys.length ? String(from + size) : null });
		}
		if (u.pathname.startsWith('/files/')) {
			const f = files.get(decodeURIComponent(u.pathname.slice('/files/'.length)));
			return f === undefined ? res(404, { error: 'not found' }) : res(200, f);
		}
		return res(404, {});
	};
	return { ask, calls, boardJobs };
}

function fakeStore(initial = {}) {
	const data = new Map(Object.entries(initial));
	const writes = [];
	return {
		data,
		writes,
		read: async (name) => structuredClone(data.get(name) ?? {}),
		write: async (name, value) => {
			writes.push(name);
			data.set(name, structuredClone(value));
		}
	};
}

beforeEach(() => _reset());

test('the board answering 500 with a saved copy: the copy, and the board marked down', async () => {
	const cloud = fakeCloud({ board: 'down' });
	const store = fakeStore({ [SAVED]: { at: '2026-12-19T12:00:00.000Z', jobs: [{ id: A, handle: 'made.up', status: 'done', remix: reel('FakeReel0001') }] } });
	const out = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write });
	assert.equal(out.jobs.length, 1, 'the saved list, not an empty one');
	assert.deepEqual(out.cloud, { ok: false, from: 'saved', at: '2026-12-19T12:00:00.000Z' });
	assert.deepEqual(store.writes, [], 'the copy is not written over with anything');
});

test('the board answering 500 with no copy yet: the remixes rebuilt from storage, and kept as the copy', async () => {
	const cloud = fakeCloud({ board: 'down' });
	const store = fakeStore();
	const out = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write, now: () => T0 + 1e6 });
	assert.equal(out.cloud.ok, false);
	assert.equal(out.cloud.from, 'storage');
	assert.ok(cloud.calls.filter((c) => c.startsWith('/list')).length > 1, 'every page of the bucket is listed');
	/* The two finished remixes and the purged one; not the queued remix, not the carousel from a prompt. Newest first. */
	assert.deepEqual(out.jobs.map((j) => j.id), [P, B, A]);
	const a = out.jobs.find((j) => j.id === A);
	assert.deepEqual(a.remix, reel('FakeReel0001'));
	assert.equal(a.status, 'done');
	assert.equal(a.createdAt, T0, 'made-at read from the run id');
	assert.equal(a.endedAt, T0 + 90e3);
	assert.deepEqual(a.series, { id: 's1', name: 'One' });
	assert.equal(out.jobs.find((j) => j.id === P).doNotShip, true, 'a purged run stays marked never to ship');
	assert.deepEqual(store.data.get(SAVED).jobs.map((j) => j.id), [P, B, A], 'the next load reads the copy instead of listing again');
});

test('the board and the storage both unreachable: no jobs, but marked as not known, never as none', async () => {
	const cloud = fakeCloud({ board: 'down', bucket: 'down' });
	const store = fakeStore();
	const out = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write });
	assert.deepEqual(out, { jobs: [], cloud: { ok: false, from: null } });
});

test('the board up: its list, and the copy kept only when the list changes', async () => {
	const cloud = fakeCloud();
	const store = fakeStore();
	const out = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write });
	assert.deepEqual(out, { jobs: cloud.boardJobs, cloud: { ok: true } });
	assert.deepEqual(store.data.get(SAVED).jobs, cloud.boardJobs);
	await cloudGens({ ask: cloud.ask, read: store.read, write: store.write });
	assert.equal(store.writes.length, 1, 'an unchanged list is not written again');
	cloud.boardJobs.push({ id: B, handle: 'made.up', status: 'done', remix: reel('FakeReel0002') });
	await cloudGens({ ask: cloud.ask, read: store.read, write: store.write });
	assert.equal(store.writes.length, 2);
	assert.equal(store.data.get(SAVED).jobs.length, 2);
});

// Dec 21: the board answered, but with 43 of its carousels and none of the ~200 remixes still in storage, and that
// list replaced the copy and the page's list: the send set showed no remixes. A list under half the copy's is
// partial: the copy is served under the board's list and kept. A list with no remixes gets storage's added.
test('a board that answers with under half the copy: the copy under the board, and the copy kept', async () => {
	const cloud = fakeCloud();
	const many = Array.from({ length: 40 }, (_, i) => ({ id: idAt(T0 + i * 1e3, `m${String(i).padStart(3, '0')}`), handle: 'made.up', status: 'done', remix: reel('FakeReel0001') }));
	const store = fakeStore({ [SAVED]: { at: '2026-12-19T09:00:00Z', from: 'board', sig: `${many.length}:1`, jobs: many } });
	const got = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write, now: () => T0 });
	assert.equal(got.jobs.length, many.length + 1, "the copy's 40 and the board's one");
	assert.equal(got.jobs[0].id, A, "the board's own first");
	assert.deepEqual(got.cloud, { ok: true, from: 'saved', at: '2026-12-19T09:00:00Z', short: 1 });
	assert.equal(store.writes.length, 0, 'the short list never replaces the copy');
});

test('a board that answers with no remixes: its list with the remixes from storage, kept as the copy', async () => {
	const cloud = fakeCloud();
	cloud.boardJobs.splice(0, 1, { id: N, handle: 'made.up', status: 'done' });
	const store = fakeStore();
	const got = await cloudGens({ ask: cloud.ask, read: store.read, write: store.write, now: () => T0 });
	assert.deepEqual(got.jobs.map((j) => j.id).sort(), [A, B, N, P].sort(), "the board's one plus storage's remixes");
	assert.equal(got.jobs.find((j) => j.id === P).doNotShip, true, 'a purged run stays marked');
	assert.equal(got.cloud.ok, true);
	assert.equal(store.data.get(SAVED).jobs.length, got.jobs.length);
});
