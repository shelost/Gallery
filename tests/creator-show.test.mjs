// The failures this names (Dec 28): a new creator's profile holds carousels that must never reach them: early runs
// that broke, remakes marked don't-send, one too personal to send, and the old engine's originals. Their page is
// set to list only the carousels picked for them (`show`) and never the ones set aside (`hide`). So:
//   - a hidden carousel never shows, even when it is also picked or was started from their page;
//   - with a pick list, no carousel outside it shows, however new;
//   - the picked ones keep the order they were picked in, and one that doesn't exist (or isn't finished) is skipped;
//   - a carousel they started themselves from their page still shows, above the picked ones (where it was being made);
//   - a pick list that isn't a list shows nothing old, rather than everything;
//   - a creator with neither setting sees exactly what they did.
// Ids below are made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idList, ownRunIds, pickShown } from '../src/lib/server/creator-show.js';

const runs = ['n3', 'n2', 'ready-b', 'ready-a', 'broken', 'old-1', 'old-2'].map((id) => ({ id, at: null }));
const ids = (list) => list.map((r) => r.id);

test('without a pick list or a hide list, every carousel shows as before', () => {
	assert.deepEqual(ids(pickShown(runs, {})), ids(runs));
	assert.deepEqual(ids(pickShown(runs, { show: null, hide: null })), ids(runs));
});

test('a hidden carousel never shows, even when picked or started from their page', () => {
	assert.deepEqual(ids(pickShown(runs, { hide: ['broken', 'old-2'] })), ['n3', 'n2', 'ready-b', 'ready-a', 'old-1']);
	assert.deepEqual(ids(pickShown(runs, { show: ['ready-a', 'broken'], hide: ['broken'], own: new Set(['broken']) })), ['ready-a']);
});

test('with a pick list, only the picked ones show, in the order picked, after their own new ones', () => {
	assert.deepEqual(ids(pickShown(runs, { show: ['ready-a', 'ready-b'] })), ['ready-a', 'ready-b']);
	assert.deepEqual(ids(pickShown(runs, { show: ['ready-a', 'ready-b'], own: new Set(['n3', 'n2']) })), ['n3', 'n2', 'ready-a', 'ready-b']);
	/* Picked, but not on the list of finished carousels: skipped, not invented. */
	assert.deepEqual(ids(pickShown(runs, { show: ['ready-a', 'not-made-yet'] })), ['ready-a']);
	/* An empty pick list shows only what they started themselves. */
	assert.deepEqual(ids(pickShown(runs, { show: [], own: new Set(['n2']) })), ['n2']);
});

test('a carousel picked and also started from their page shows once', () => {
	assert.deepEqual(ids(pickShown(runs, { show: ['n2', 'ready-a'], own: new Set(['n2']) })), ['n2', 'ready-a']);
});

test('a pick list that is not a list shows nothing old; unset means no pick list', () => {
	assert.equal(idList(undefined), null);
	assert.equal(idList(null), null);
	assert.deepEqual(idList('ready-a'), []);
	assert.deepEqual(idList({ 0: 'ready-a' }), []);
	assert.deepEqual(idList(['ready-a', 'ready-a', 7, '../x', '__proto__ x', 'ready-b']), ['ready-a', 'ready-b']);
});

test('their own runs are the ones the page started, never a slot still being booked', () => {
	const own = ownRunIds({ runs: [{ id: 'held-abc-1', state: 'held' }, { id: 'n3', state: 'asked' }, { id: 'n2', state: 'done' }, { id: 'f1', state: 'failed' }, null, { id: 7 }] });
	assert.deepEqual([...own].sort(), ['f1', 'n2', 'n3']);
	assert.deepEqual([...ownRunIds({})], []);
	assert.deepEqual([...ownRunIds(null)], []);
});
