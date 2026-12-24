/* The interactive day pages and the training chart (sprint-updates.js storyOf, trainingOf). Ways they could fail:
   - a picture names a file outside the sprint's own pictures;
   - an outline's or a pin's numbers reach a style attribute, so only numbers on 0-100 get through;
   - a training row without a count for every stage would draw a bar from nothing;
   - a day or item without its headline would draw an empty card, and a bad day must not take the others with it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { storyOf, trainingOf, publicDoc } from '../src/lib/server/sprint-updates.js';

const item = (x) => ({ title: 'T', ...x });
const day = (items, more = {}) => storyOf({ story: { '2026-12-23': { claim: 'C', items, ...more } } })['2026-12-23'];

test('frames keep only the sprint\'s own pictures, and outlines stay numbers on 0-100', () => {
	const d = day([item({ frames: [{ src: 'sprint-1/a/b.jpg', box: { x: 10, y: '5;background:red', w: 20, h: 10 }, pins: [{ x: 150, y: 2, n: 1 }, { x: 3, y: 4, n: 2 }] }, { src: 'other/x.jpg' }] })]);
	assert.equal(d.items[0].frames.length, 1);
	assert.equal(d.items[0].frames[0].box, undefined);
	assert.deepEqual(d.items[0].frames[0].pins, [{ x: 100, y: 2, n: 1 }, { x: 3, y: 4, n: 2 }]);
});

test('a point only points at a frame or a row that exists', () => {
	const d = day([item({ frames: [{ src: 'sprint-1/a/b.jpg' }], points: [{ t: 'a', frame: 0 }, { t: 'b', frame: 3 }, { t: 'c', row: 0 }, { more: 'no headline' }] })]);
	assert.deepEqual(d.items[0].points, [{ t: 'a', frame: 0 }, { t: 'b' }, { t: 'c' }]);
});

test('a slider needs both sides', () => {
	const d = day([item({ slider: { before: { src: 'sprint-1/a/b.jpg' } } })]);
	assert.equal(d.items[0].slider, undefined);
});

test('a day needs its claim and an item; a bad day is dropped alone', () => {
	const out = storyOf({ story: { '2026-12-22': { items: [item({})] }, '2026-12-23': { claim: 'C', items: [{ line: 'no title' }, item({})] }, nope: { claim: 'C', items: [item({})] } } });
	assert.deepEqual(Object.keys(out), ['2026-12-23']);
	assert.equal(out['2026-12-23'].items.length, 1);
	assert.deepEqual(storyOf({ story: [] }), {});
});

test('a training row has a count for every stage in both measures', () => {
	const t = trainingOf({ training: { claim: 'C', stages: ['a', 'b'], rows: [{ name: 'A', carousels: [1, 2], slides: [3, 4] }, { name: 'B', carousels: [1], slides: [3, 4] }, { name: 'C', carousels: [1, -2], slides: [3, 4] }] } });
	assert.deepEqual(t.rows.map((r) => r.name), ['A']);
	assert.equal(trainingOf({ training: { claim: 'C', stages: ['a'], rows: [] } }), null);
	assert.equal(trainingOf({}), null);
});

// Failure: a day told as a story still sent its old lists (unfinished items among them) to every signed-in reader.
test('a day with a story sends only the story, keeping its date for the sidebar', () => {
	const doc = {
		days: [
			{ date: '2026-12-22', groups: [{ title: 'Today', items: ['Done thing', 'A change that is not live yet'] }] },
			{ date: '2026-12-21', groups: [{ title: 'Today', items: ['Older day'] }] }
		],
		cards: { '2026-12-22': [{ title: 'Card', line: 'Not live yet', state: 'done' }], '2026-12-21': [{ title: 'Kept', line: 'x', state: 'done' }] },
		story: { '2026-12-22': { claim: 'A claim', items: [{ title: 'Done thing', state: 'done' }] } }
	};
	const out = publicDoc(doc);
	assert.ok(!JSON.stringify(out).includes('not live yet'), 'the old lists are gone');
	assert.deepEqual(out.days.map((d) => d.date), ['2026-12-22', '2026-12-21']);
	assert.equal(out.days[1].groups[0].items[0], 'Older day');
	assert.equal(out.cards['2026-12-21'].length, 1);
	assert.equal(out.story['2026-12-22'].claim, 'A claim');
});
