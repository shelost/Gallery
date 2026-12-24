/* The day cards' reader (cardsOf, src/lib/server/sprint-updates.js). Written before it, one test per way it could fail:
   - the cards sit beside the days (the file's top-level `cards`, keyed by date), so writing them never touches a
     day's own entry, and the readers already live (daysOf, sprintOf) read the file exactly as before;
   - a card's picture can only name the sprint's own pictures, as a section's can;
   - a card's state is one of a fixed list (live, done) and its goal part one of the goal's three parts
     (reliable, quality, open), so the page never prints a word it wasn't built for;
   - long text is cut to its cap, and a card with no title, a malformed date or a non-list is dropped alone. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardsOf, daysOf, sprintOf } from '../src/lib/server/sprint-updates.js';

const day = { date: '2026-12-22', groups: [{ title: 'Today', items: ['a'] }] };

test('cards leave the days and the sprint as they were', () => {
	const without = { days: [day], sprint: { goal: 'G', days: [{ date: '2026-12-22' }] } };
	const withCards = { ...without, cards: { '2026-12-22': [{ title: 'A card', state: 'done' }] } };
	assert.deepEqual(daysOf(withCards), daysOf(without));
	assert.deepEqual(sprintOf(withCards), sprintOf(without));
	assert.deepEqual(cardsOf(without), {});
	assert.deepEqual(cardsOf(withCards)['2026-12-22'].map((c) => c.title), ['A card']);
});

test('a card names only the sprint\'s own pictures', () => {
	const pics = ['sprint-1/day1/a.jpg', '../x.jpg', 'someone/examples/x.jpg', 'https://x.com/a.jpg', 'sprint-1/day1/c.svg'];
	const out = cardsOf({ cards: { '2026-12-23': [{ title: 't', pics: pics.map((src) => ({ src, alt: 'a' })), people: [{ name: 'A', pic: { src: 'someone/x.jpg' } }, { name: 'B', pic: { src: 'sprint-1/day1/b.jpg' } }] }] } });
	const c = out['2026-12-23'][0];
	assert.deepEqual(c.pics.map((p) => p.src), ['sprint-1/day1/a.jpg']);
	assert.deepEqual(c.people, [{ name: 'A' }, { name: 'B', pic: { src: 'sprint-1/day1/b.jpg', alt: null, cap: null, state: null } }]);
});

test('a state and a goal part come from fixed lists', () => {
	const out = cardsOf({ cards: { '2026-12-23': [
		{ title: 'a', state: 'live', goal: { part: 'quality', line: 'why' } },
		{ title: 'b', state: 'shipped!', goal: { part: 'speed', line: 'why' } },
		{ title: 'c', state: 'done', goal: { part: 'open' } }
	] } })['2026-12-23'];
	assert.deepEqual(out.map((c) => c.state), ['live', null, 'done']);
	assert.deepEqual(out.map((c) => c.goal), [{ part: 'quality', line: 'why' }, null, null]);
});

test('text is cut to its cap; a bad card, date or list is dropped alone', () => {
	const out = cardsOf({ cards: {
		'2026-12-23': [{ title: 'T'.repeat(90), line: 'l'.repeat(200), goal: { part: 'reliable', line: 'g'.repeat(200) } }, { line: 'no title' }, null, 'x'],
		'Dec 22': [{ title: 'bad date' }],
		'2026-12-22': 'not a list',
		'2026-12-21': []
	} });
	assert.deepEqual(Object.keys(out), ['2026-12-23']);
	const [c] = out['2026-12-23'];
	assert.equal(out['2026-12-23'].length, 1);
	assert.equal(c.title.length, 60);
	assert.equal(c.line.length, 140);
	assert.equal(c.goal.line.length, 140);
	assert.deepEqual(cardsOf({ cards: [] }), {});
	assert.deepEqual(cardsOf(null), {});
});
