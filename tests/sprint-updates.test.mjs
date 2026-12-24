/* The daily updates' reader (src/lib/server/sprint-updates.js). Written before it, one test per way it could fail:
   - the old shape (title, items) is cut and filtered as before, so a day written for the old page still reads;
   - a picture's path can only name the sprint's own pictures, never another file in the store;
   - a colour reaches a style attribute, so only a hex colour gets through;
   - a malformed or unknown block is dropped without dropping its section;
   - a chart's numbers stay on its 0-100 scale, and a state is one of the four. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { daysOf } from '../src/lib/server/sprint-updates.js';

const day = (groups, date = '2026-12-23') => daysOf({ days: [{ date, groups }] });

test('the old shape reads as before', () => {
	const long = 'x'.repeat(700);
	const out = day([{ title: 'T'.repeat(50), items: [' a ', long, '', 3] }, { title: 'empty', items: [] }]);
	assert.equal(out.length, 1);
	assert.equal(out[0].groups.length, 1);
	assert.equal(out[0].groups[0].title.length, 40);
	assert.deepEqual(out[0].groups[0].items, ['a', 'x'.repeat(600)]);
	assert.deepEqual(daysOf({ days: [{ date: 'Dec 23', groups: [{ title: 't', items: ['a'] }] }] }), []);
	assert.deepEqual(daysOf(null), []);
});

test('days come newest first', () => {
	const out = daysOf({ days: [{ date: '2026-12-22', groups: [{ items: ['a'] }] }, { date: '2026-12-23', groups: [{ items: ['b'] }] }] });
	assert.deepEqual(out.map((d) => d.date), ['2026-12-23', '2026-12-22']);
});

test('a picture can only name the sprint\'s own pictures', () => {
	const pics = ['sprint-1/day1/a.jpg', 'sprint-1/../someone/x.jpg', 'someone/examples/x.jpg', '/sprint-1/day1/b.jpg', 'https://x.com/a.jpg', 'sprint-1/day1/c.svg', 'sprint-1/day1/d e.jpg'];
	const out = day([{ title: 't', items: ['a'], blocks: [{ kind: 'shots', pics: pics.map((src) => ({ src, cap: 'c' })) }] }]);
	assert.deepEqual(out[0].groups[0].blocks[0].pics.map((p) => p.src), ['sprint-1/day1/a.jpg']);
});

test('only a hex colour reaches a strip', () => {
	const cells = [{ color: '#ffffff' }, { color: 'red;background:url(x)' }, { color: '#a1b2c3' }, { photo: true }, { src: 'sprint-1/day1/a.jpg' }, { src: '../x.jpg' }];
	const out = day([{ title: 't', items: ['a'], blocks: [{ kind: 'strips', rows: [{ label: 'Before', cells }] }] }]);
	assert.deepEqual(out[0].groups[0].blocks[0].rows[0].cells, [{ color: '#ffffff' }, { color: '#a1b2c3' }, { photo: true }, { src: 'sprint-1/day1/a.jpg' }]);
});

test('a bad block is dropped, its section kept', () => {
	const out = day([{ title: 't', items: ['a'], lede: 'short', blocks: [{ kind: 'nope' }, null, 'x', { kind: 'shots', pics: [] }, { kind: 'goal', rows: [{ name: 'A', state: 'merged', note: 'n' }] }] }]);
	const g = out[0].groups[0];
	assert.equal(g.lede, 'short');
	assert.deepEqual(g.blocks.map((b) => b.kind), ['goal']);
});

test('a state is one of four, and a chart stays on 0-100', () => {
	const out = day([{ title: 't', items: ['a'], blocks: [
		{ kind: 'goal', rows: [{ name: 'A', state: 'live' }, { name: 'B', state: 'shipped!' }] },
		{ kind: 'range', rows: [{ label: 'A', lo: 20, hi: 40, marks: [{ label: 'now', v: 12.5, tone: 'now' }, { label: 'bad', v: 'x' }, { label: 'big', v: 140 }] }, { label: 'B', lo: 60, hi: 10, marks: [] }] }
	] }]);
	const [goal, range] = out[0].groups[0].blocks;
	assert.deepEqual(goal.rows.map((r) => r.state), ['live', null]);
	assert.equal(range.rows.length, 1);
	assert.deepEqual(range.rows[0].marks, [{ label: 'now', v: 12.5, tone: 'now' }, { label: 'big', v: 100, tone: 'was' }]);
});

test('a pair keeps its two sides and its counts', () => {
	const out = day([{ title: 't', items: ['a'], blocks: [{ kind: 'pair', who: 'A', left: { label: 'Theirs', pics: [{ src: 'sprint-1/day1/a.jpg' }], n: 7, of: 9 }, right: { label: 'Ours', pics: [{ src: 'sprint-1/day1/b.jpg' }], n: 0, of: 4 } }] }]);
	const p = out[0].groups[0].blocks[0];
	assert.deepEqual([p.left.n, p.left.of, p.right.n, p.right.of], [7, 9, 0, 4]);
	assert.equal(day([{ title: 't', items: ['a'], blocks: [{ kind: 'pair', left: { pics: [], n: 30, of: 5 }, right: { pics: [] } }] }])[0].groups[0].blocks, undefined);
});
