// The failure this names (Dec 27): a creator's page listed every carousel made for them, so a creator who had been
// shown only the few that pass the quality checks signed in to 78, 73 of which fail them. A creator whose page is set
// to show passing carousels only must never see one that fails today's checks, one graded on an older gate, or one
// with no record (still being graded, or the record can't be read). A carousel the editor corrected is drawn from its
// edited copy, so it is judged by that copy's own grade only: not by the run's (which graded other words and photos),
// not by a grade older than the copy, and not at all when the copy has none. A creator without the setting sees
// exactly what they did. Ids below are made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GATE, passesToday, recordFor, keepPassing } from '../src/lib/server/creator-checks.js';

const FIVE = ['voice', 'coherence', 'layout', 'look', 'photos'];
const rec = (over = {}) => ({ passed: true, version: GATE, at: '2026-12-27T10:00:00.000Z', checks: Object.fromEntries(FIVE.map((k) => [k, { passed: true }])), ...over });

test("a pass counts only on today's gate, with all five checks passed", () => {
	assert.equal(passesToday(rec()), true);
	assert.equal(passesToday(rec({ version: GATE + 1 })), true);
	assert.equal(passesToday(rec({ version: GATE - 1 })), false);
	assert.equal(passesToday(rec({ passed: false })), false);
	assert.equal(passesToday(rec({ checks: { ...rec().checks, look: { passed: false } } })), false);
	assert.equal(passesToday(rec({ checks: { voice: { passed: true } } })), false);
	assert.equal(passesToday(null), false);
	assert.equal(passesToday('passed'), false);
});

test('a run with no edited copy is judged by its own record', () => {
	assert.equal(recordFor({ copyAt: null, edited: rec({ passed: false }), run: rec() })?.passed, true);
	assert.equal(recordFor({ copyAt: null, edited: rec(), run: null }), null);
});

test('an edited copy is judged by its own grade, never the run’s', () => {
	const copyAt = Date.parse('2026-12-27T09:59:00.000Z');
	assert.equal(recordFor({ copyAt, edited: rec(), run: rec({ passed: false }) })?.passed, true);
	assert.equal(recordFor({ copyAt, edited: rec({ passed: false }), run: rec() })?.passed, false);
	/* Saved, but its grade never came back: no record, so hidden, though the run passed. */
	assert.equal(recordFor({ copyAt, edited: null, run: rec() }), null);
	/* A copy whose save time can't be read: no grade can be shown to be of it. */
	assert.equal(recordFor({ copyAt: NaN, edited: rec(), run: rec() }), null);
	/* Saved again minutes after its last grade: that grade was of other words. */
	assert.equal(recordFor({ copyAt: Date.parse('2026-12-27T10:05:00.000Z'), edited: rec(), run: rec() }), null);
	/* The copy's time is the store's clock, to the second; its grade's the cloud's. A grade made just after the save
	   can read a second earlier (seen Dec 27: saved 22:58:21, graded 22:58:20.840), and still counts. */
	assert.equal(recordFor({ copyAt: Date.parse('2026-12-27T10:00:01.000Z'), edited: rec({ at: '2026-12-27T10:00:00.840Z' }), run: null })?.passed, true);
});

test('only passing carousels are kept, in order', async () => {
	const many = Array.from({ length: 40 }, (_, i) => ({ id: `r${i}` }));
	const { kept, complete } = await keepPassing(many, async (id) => (Number(id.slice(1)) % 3 ? rec() : null));
	assert.deepEqual(kept.map((r) => r.id), many.filter((_, i) => i % 3).map((r) => r.id));
	assert.equal(complete, true);
});

test('a record that cannot be read hides the carousel rather than showing it', async () => {
	const { kept, complete } = await keepPassing([{ id: 'r1' }, { id: 'r2' }], async (id) => {
		if (id === 'r1') throw new Error('cloud down');
		return rec();
	});
	assert.deepEqual(kept.map((r) => r.id), ['r2']);
	/* Not a full answer: kept only briefly, so the run is asked again soon. */
	assert.equal(complete, false);
});

test('a hung cloud read never holds the page: past the deadline, what is unread is hidden and the answer says so', async () => {
	const started = Date.now();
	const { kept, complete } = await keepPassing([{ id: 'r1' }, { id: 'r2' }], (id) => (id === 'r1' ? new Promise(() => {}) : Promise.resolve(rec())), { deadline: 50 });
	assert.ok(Date.now() - started < 1000);
	assert.deepEqual(kept.map((r) => r.id), ['r2']);
	assert.equal(complete, false);
});
