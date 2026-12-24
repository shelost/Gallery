/* The day cards' details (cardsOf, src/lib/server/sprint-updates.js), for the bento layout. Written before them, one
   test per way they could fail:
   - a card's points, note and folded detail are plain text cut to their caps, and anything else in them is dropped,
     so a card never prints an object or runs past what its block was built for;
   - a card's table has the same shape a section's table has (heads, rows of text; numbers read as text), and a bad
     table drops alone, never taking its card with it;
   - a card's size is a hint from a fixed list (s, m, l, full); anything else is no hint, and the layout decides;
   - a card with only details and no title is still dropped, as before. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardsOf } from '../src/lib/server/sprint-updates.js';

const one = (card) => cardsOf({ cards: { '2026-12-23': [card] } })['2026-12-23']?.[0];

test('points, note and fold are text cut to their caps', () => {
	const c = one({ title: 't', points: ['a', 'p'.repeat(300), 7, { x: 1 }, '', 'b', 'c', 'd', 'e'], note: 'n'.repeat(400), more: ['m'.repeat(500), null, 'z'] });
	assert.deepEqual(c.points.map((p) => p.length), [1, 160, 1, 1, 1]);
	assert.equal(c.note.length, 200);
	assert.deepEqual(c.more.map((m) => m.length), [300, 1]);
	assert.equal(one({ title: 't', points: 'not a list' }).points, undefined);
});

test('a card table reads as a section table does, and a bad one drops alone', () => {
	const c = one({ title: 't', table: { head: ['', 'Count'], rows: [['A', 7], ['B', '1 → 2'], [null, '']] } });
	assert.deepEqual(c.table, { head: ['', 'Count'], rows: [['A', '7'], ['B', '1 → 2']] });
	const bad = one({ title: 'kept', table: { head: ['a'], rows: 'nope' } });
	assert.equal(bad.title, 'kept');
	assert.equal(bad.table, undefined);
});

test('a size is a hint from a fixed list', () => {
	assert.deepEqual(['s', 'm', 'l', 'full', 'huge', 3].map((size) => one({ title: 't', size }).size ?? null), ['s', 'm', 'l', 'full', null, null]);
});

test('details without a title are still dropped', () => {
	assert.equal(one({ points: ['a'], table: { head: ['a'], rows: [['b']] } }), undefined);
});
