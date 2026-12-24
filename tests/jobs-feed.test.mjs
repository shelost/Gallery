/* Create's feed of carousels being made (src/lib/audit/js/audit-feed.js): which requests take a row at the top of
   the list, and when a row hands over to its finished carousel. The page's scripts are plain browser scripts, so
   the file is run in a bare context here and its functions read off it. One test per way it could fail:
   - the hand-off: a finished request's row must not blink out in the gap between the queue saying done and the
     list having its carousel, and must hand over (once its carousel is listed) only for a row actually on the page;
   - a finished request whose carousel never lands must not keep its row for good;
   - a reload mid-run: the rows come back from the server's queue alone, newest first, each status in, and a
     request whose carousel is already listed is not drawn twice;
   - the filters: a row follows them as the carousel it becomes would;
   - a malformed answer from the queue draws nothing rather than throwing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../src/lib/audit/js/audit-feed.js', import.meta.url), 'utf8');
const { feedRows, feedHandoffs, feedMatch, feedHolding } = vm.runInNewContext(`${code}\n;({ feedRows, feedHandoffs, feedMatch, feedHolding })`);

const NOW = Date.parse('2026-12-24T18:00:00Z');
const ago = (min) => new Date(NOW - min * 60e3).toISOString();
const req = (id, status, extra = {}) => ({ id, handle: 'creator.a', prompt: `p ${id}`, status, at: ago(30), ...extra });
const listed = (ids) => (q) => ids.includes(q.jobId);
/* Arrays made in the script's own context, as plain ones here, so they compare by value. */
const plain = (x) => JSON.parse(JSON.stringify(x));
const ids = (rows) => plain(rows.map((q) => q.id));

test('a finished request keeps its row until its carousel is in the list, then hands over', () => {
  const q = req('r1', 'done', { jobId: 'j1', endedAt: ago(0.2) });
  // The queue says done, the list doesn't have it yet: the row stays.
  assert.deepEqual(ids(feedRows([q], { has: listed([]), now: NOW })), ['r1']);
  assert.equal(feedHolding(q, listed([]), NOW), true);
  assert.deepEqual(ids(feedHandoffs([q], new Set(['r1']), listed([]))), []);
  // The list has it: no row of its own any more, and the row on the page hands over.
  assert.deepEqual(ids(feedRows([q], { has: listed(['j1']), now: NOW })), []);
  assert.deepEqual(ids(feedHandoffs([q], new Set(['r1']), listed(['j1']))), ['r1']);
});

test('only a row that is on the page hands over, and only once its carousel is listed', () => {
  const done = req('r1', 'done', { jobId: 'j1', endedAt: ago(1) });
  const running = req('r2', 'running', { jobId: 'j2' });
  const noJob = req('r3', 'done', { endedAt: ago(1) });
  const queue = [done, running, noJob];
  assert.deepEqual(ids(feedHandoffs(queue, new Set(), listed(['j1', 'j2']))), [], 'nothing on the page, nothing to hand over');
  assert.deepEqual(ids(feedHandoffs(queue, new Set(['r1', 'r2', 'r3']), listed(['j1', 'j2']))), ['r1'], 'a running one and one with no carousel never hand over');
});

test('a finished request whose carousel never lands lets its row go', () => {
  const late = req('r1', 'done', { jobId: 'j1', endedAt: ago(11) });
  const noEnd = req('r2', 'done', { jobId: 'j2', at: ago(60) });
  const noJob = req('r3', 'done', { endedAt: ago(1) });
  assert.deepEqual(ids(feedRows([late, noEnd, noJob], { has: listed([]), now: NOW })), []);
});

test('a reload mid-run draws the same rows from the queue alone, newest first, nothing twice', () => {
  const queue = [
    req('old-fail', 'failed', { at: ago(50) }),
    req('run', 'running', { at: ago(5), jobId: 'jr', plan: { slides: 7 }, live: 'l1', slides: 3 }),
    req('wait', 'queued', { at: ago(2), engine: 'cloud' }),
    req('study', 'waiting', { at: ago(3) }),
    req('fin-listed', 'done', { at: ago(20), jobId: 'jf', endedAt: ago(1) }),
    req('fin-late', 'done', { at: ago(8), jobId: 'jl', endedAt: ago(0.5) })
  ];
  const before = feedRows(queue, { has: listed(['jf']), now: NOW });
  // A reload is the same queue read again (a copy, as JSON brings it), with nothing kept on the page.
  const after = feedRows(JSON.parse(JSON.stringify(queue)), { has: listed(['jf']), now: NOW });
  assert.deepEqual(ids(after), ['wait', 'study', 'run', 'fin-late', 'old-fail']);
  assert.deepEqual(plain(after), plain(before));
  assert.equal(after.find((q) => q.id === 'run').slides, 3, 'a running row comes back with how far it got');
});

test('rows follow the page filters as their carousels would', () => {
  const verOf = (q) => (Date.parse(q.at) > NOW - 60 * 60e3 ? '0.9' : '0.8');
  const q = req('r', 'running', { series: { id: 'how-to', name: 'How to' }, at: ago(5) });
  assert.equal(feedMatch(q, { who: '', ver: '', ser: '', st: '' }, verOf), true);
  assert.equal(feedMatch(q, { who: 'creator.a' }, verOf), true);
  assert.equal(feedMatch(q, { who: 'creator.b' }, verOf), false);
  assert.equal(feedMatch(q, { ser: 'creator.a/how-to' }, verOf), true);
  assert.equal(feedMatch(q, { ser: 'creator.a/other' }, verOf), false);
  assert.equal(feedMatch({ ...q, series: 'how-to' }, { ser: 'creator.a/how-to' }, verOf), true, 'a series given as its id alone');
  assert.equal(feedMatch({ ...q, series: undefined }, { ser: 'creator.a/how-to' }, verOf), false);
  assert.equal(feedMatch(q, { ver: '0.9' }, verOf), true);
  assert.equal(feedMatch(q, { ver: '0.8' }, verOf), false);
  for (const st of ['ungraded', 'live']) assert.equal(feedMatch(q, { st }, verOf), true, st);
  for (const st of ['graded', 'notes', 'pictures']) assert.equal(feedMatch(q, { st }, verOf), false, st);
  // The page passes its filters as `keep`.
  const rows = feedRows([q, { ...q, id: 'other', handle: 'creator.b' }], { keep: (x) => feedMatch(x, { who: 'creator.b' }, verOf), now: NOW });
  assert.deepEqual(ids(rows), ['other']);
});

test('a malformed answer from the queue draws nothing', () => {
  for (const bad of [null, undefined, {}, 'x', 3]) {
    assert.deepEqual(plain(feedRows(bad, { now: NOW })), []);
    assert.deepEqual(plain(feedHandoffs(bad, new Set(), () => true)), []);
  }
  assert.deepEqual(ids(feedRows([null, 'a', { status: 'running' }, req('ok', 'queued')], { now: NOW })), ['ok']);
});
