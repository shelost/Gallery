// The failure this names (Dec 21): every open tab polled the cloud's job board every 2-5 s, each poll one GET /jobs
// read from a Durable Object, and the Cloudflare account read 5.1M Durable Object rows by 03:49 UTC. Requests on one
// server instance must share the board's answer for a few seconds, and a board that answers 500 must leave the last
// answer showing, not a blank page. The fake board below is made-up data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAILED_TTL, GENS_TTL, JOBS_TTL, cloudBoard, sharedCache } from '../src/lib/server/cloud-board.js';
import { _reset } from '../src/lib/server/cloud-gens.js';

function fakeBoard() {
	const calls = [];
	const board = { up: true, items: [{ id: 'job-1', handle: 'made.up', status: 'running' }], gens: [{ id: 'gen-1', handle: 'made.up', status: 'done' }] };
	const ask = async (path) => {
		calls.push(path);
		await new Promise((ok) => setTimeout(ok, 1));
		if (!board.up) return new Response('error code: 1101', { status: 500 });
		if (path === '/jobs') return new Response(JSON.stringify({ items: board.items, spentToday: 1.5, capUsd: 20 }));
		if (path === '/gens') return new Response(JSON.stringify({ jobs: board.gens }));
		return new Response('{}', { status: 404 });
	};
	const store = new Map();
	const read = async (name) => structuredClone(store.get(name) ?? {});
	const write = async (name, value) => void store.set(name, structuredClone(value));
	let t = Date.parse('2026-12-21T04:00:00Z');
	const clock = { now: () => t, pass: (ms) => (t += ms) };
	return { board, calls, clock, cloud: cloudBoard({ ask, read, write, now: clock.now }) };
}
const count = (calls, path) => calls.filter((p) => p === path).length;

test('two asks for /jobs within its TTL reach the board once', async () => {
	const { calls, clock, cloud } = fakeBoard();
	const a = await cloud.jobs();
	clock.pass(JOBS_TTL - 1);
	const b = await cloud.jobs();
	assert.equal(count(calls, '/jobs'), 1);
	assert.deepEqual(b, a);
	clock.pass(2);
	await cloud.jobs();
	assert.equal(count(calls, '/jobs'), 2, 'past its TTL the board is asked again');
});

test('asks that come while the board is being asked share that one call', async () => {
	const { calls, cloud } = fakeBoard();
	const all = await Promise.all([cloud.jobs(), cloud.jobs(), cloud.jobs()]);
	assert.equal(count(calls, '/jobs'), 1);
	assert.equal(all[0].items[0].id, 'job-1');
});

test('a 500 from the board serves the last answer, marked stale, and holds off asking again', async () => {
	const { board, calls, clock, cloud } = fakeBoard();
	const before = await cloud.jobs();
	board.up = false;
	clock.pass(JOBS_TTL);
	const down = await cloud.jobs();
	assert.equal(count(calls, '/jobs'), 2);
	assert.deepEqual(down.items, before.items, 'the page keeps what it had');
	assert.equal(down.stale, true);
	clock.pass(FAILED_TTL - 1);
	await cloud.jobs();
	assert.equal(count(calls, '/jobs'), 2, 'a down board is not asked on every request');
	board.up = true;
	board.items = [];
	clock.pass(2);
	const back = await cloud.jobs();
	assert.deepEqual(back.items, []);
	assert.equal(back.stale, undefined);
});

test('a board that never answered gives null, as before', async () => {
	const { board, cloud } = fakeBoard();
	board.up = false;
	assert.equal(await cloud.jobs(), null);
});

test('a new request makes the next ask reach the board', async () => {
	const { calls, cloud } = fakeBoard();
	await cloud.jobs();
	cloud.jobsChanged();
	await cloud.jobs();
	assert.equal(count(calls, '/jobs'), 2);
});

test('/gens is asked once a minute, and a 500 keeps the last list, saying the board is down', async () => {
	_reset();
	const { board, calls, clock, cloud } = fakeBoard();
	const live = await cloud.gens();
	assert.deepEqual(live.cloud, { ok: true });
	clock.pass(GENS_TTL - 1);
	await cloud.gens();
	assert.equal(count(calls, '/gens'), 1);
	board.up = false;
	clock.pass(2);
	const down = await cloud.gens();
	assert.equal(count(calls, '/gens'), 2);
	assert.deepEqual(down.jobs, live.jobs, 'never an empty list while the board is down');
	assert.equal(down.cloud.ok, false);
	assert.equal(down.cloud.from, 'memory');
	clock.pass(GENS_TTL - 1);
	await cloud.gens();
	assert.equal(count(calls, '/gens'), 2);
});

// A carousel that finished is in /jobs as done before the shared /gens answer (asked once a minute) lists it, so
// its row on Create could not become the finished carousel for up to a minute. A newly finished job the list
// doesn't have makes the next /gens ask reach the board, once per job: one the board never lists (an id from the
// old engine, say) must not turn every /jobs refresh into a /gens read, or the Durable Object budget runs out again.
test('a job that just finished makes the next /gens ask reach the board, once per job', async () => {
	_reset();
	const { board, calls, clock, cloud } = fakeBoard();
	await cloud.gens();
	await cloud.jobs();
	assert.equal(count(calls, '/gens'), 1);
	board.items = [{ id: 'job-1', jobId: 'job-1', handle: 'made.up', status: 'done', endedAt: new Date(clock.now()).toISOString() }];
	board.gens = [{ id: 'job-1', handle: 'made.up', status: 'done' }, ...board.gens];
	clock.pass(JOBS_TTL);
	await cloud.jobs();
	const next = await cloud.gens();
	assert.equal(count(calls, '/gens'), 2, 'the list is asked again, well inside its minute');
	assert.ok(next.jobs.some((j) => j.id === 'job-1'));
	clock.pass(JOBS_TTL);
	await cloud.jobs();
	await cloud.gens();
	assert.equal(count(calls, '/gens'), 2, 'once it is listed, the minute holds again');
});

test('a finished job the list never has asks for the list again only once', async () => {
	_reset();
	const { board, calls, clock, cloud } = fakeBoard();
	await cloud.gens();
	board.items = [{ id: 'old-1', jobId: 'old-1', handle: 'made.up', status: 'done', endedAt: new Date(clock.now()).toISOString() }];
	for (let i = 0; i < 4; i++) {
		clock.pass(JOBS_TTL);
		await cloud.jobs();
		await cloud.gens();
	}
	assert.equal(count(calls, '/gens'), 2);
});

test('a job that finished long ago does not shorten the minute', async () => {
	_reset();
	const { board, calls, clock, cloud } = fakeBoard();
	await cloud.gens();
	board.items = [{ id: 'old-2', jobId: 'old-2', handle: 'made.up', status: 'done', endedAt: new Date(clock.now() - 60 * 60e3).toISOString() }];
	clock.pass(JOBS_TTL);
	await cloud.jobs();
	await cloud.gens();
	assert.equal(count(calls, '/gens'), 1);
});

// The page asks for the list from whichever server instance answers, not always the one that just read /jobs.
test('asking for the list checks /jobs first, so any instance sees a job that just finished', async () => {
	_reset();
	const { board, calls, clock, cloud } = fakeBoard();
	await cloud.gens();
	board.items = [{ id: 'job-2', jobId: 'job-2', handle: 'made.up', status: 'done', endedAt: new Date(clock.now()).toISOString() }];
	board.gens = [{ id: 'job-2', handle: 'made.up', status: 'done' }, ...board.gens];
	clock.pass(JOBS_TTL);
	const next = await cloud.gens();
	assert.ok(next.jobs.some((j) => j.id === 'job-2'));
	assert.equal(count(calls, '/gens'), 2);
});

// A finish seen while a list ask is already on its way must not be lost: that ask may have left before the job was done.
test('a clear while an ask is on its way keeps that answer from being shared for the full TTL', async () => {
	let loads = 0;
	const cache = sharedCache(async () => (loads++, await new Promise((ok) => setTimeout(ok, 5)), { n: loads }), { ttl: GENS_TTL, now: () => 0 });
	const first = cache.get();
	cache.clear();
	assert.equal((await first).n, 1, 'the ask on its way still answers its callers');
	assert.equal((await cache.get()).n, 2, 'but the next ask loads again');
	assert.equal((await cache.get()).n, 2, 'and that one is shared');
});

// The list is served from its copy without waiting on a slow /jobs.
test('a fresh list does not wait long on a slow /jobs', async () => {
	_reset();
	let slow = false;
	const ask = async (path) => {
		if (path === '/jobs' && slow) await new Promise((ok) => setTimeout(ok, 3000));
		if (path === '/jobs') return new Response(JSON.stringify({ items: [] }));
		return new Response(JSON.stringify({ jobs: [{ id: 'gen-1', handle: 'made.up', status: 'done' }] }));
	};
	let t = Date.parse('2026-12-21T04:00:00Z');
	const cloud = cloudBoard({ ask, read: async () => ({}), write: async () => {}, now: () => t });
	await cloud.gens();
	slow = true;
	t += JOBS_TTL;
	const started = Date.now();
	await cloud.gens();
	assert.ok(Date.now() - started < 1000, 'answered from the copy');
});
