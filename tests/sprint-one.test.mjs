/* Last week's page (Sprint 1) reads its words from the private store's `sprint1`. Failure modes it guards:
   - the page vanishes while its days are still being written (no days must still give the goal and headline);
   - one bad day takes the whole week down, or days show out of order;
   - a decision or a send-goal card loses its tag and reads as finished work for the wrong goal;
   - the browser is sent last week's words under a key the page never reads. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { sprintOneOf, publicDoc } from '../src/lib/server/sprint-updates.js';

const day = (date, extra = {}) => ({ date, claim: `Claim ${date}`, items: [{ title: 'A thing', state: 'done' }], ...extra });

test('no days yet still gives the goal and the headline', () => {
	const s = sprintOneOf({ sprint1: { goal: 'A goal', claim: 'A headline', sent: ['Creator A', 'Creator B', 'Creator C'] } });
	assert.equal(s.goal, 'A goal');
	assert.deepEqual(s.sent, ['Creator A', 'Creator B', 'Creator C']);
	assert.deepEqual(s.days, []);
	assert.equal(sprintOneOf({}), null);
	assert.equal(sprintOneOf({ sprint1: { claim: 'No goal' } }), null);
});

test('a bad day is dropped alone, and days run oldest first', () => {
	const s = sprintOneOf({ sprint1: { goal: 'G', claim: 'C', days: [day('2026-12-16'), { date: '2026-12-15', claim: 'No items', items: [] }, day('2026-12-14'), { date: 'Dec 17', ...day('x') }] } });
	assert.deepEqual(s.days.map((d) => d.date), ['2026-12-14', '2026-12-16']);
});

test('a decision and a send-goal card keep their tags', () => {
	const s = sprintOneOf({ sprint1: { goal: 'G', claim: 'C', days: [day('2026-12-14', { items: [{ title: 'Decided a thing', state: 'decided', goal: { part: 'send', line: 'Why it matters' } }, { title: 'Odd', state: 'maybe', goal: { part: 'nope', line: 'x' } }] })] } });
	const [a, b] = s.days[0].items;
	assert.equal(a.state, 'decided');
	assert.deepEqual(a.goal, { part: 'send', line: 'Why it matters' });
	assert.equal(b.state, null);
	assert.equal(b.goal, null);
});

test('the browser gets last week under sprint1', () => {
	const out = publicDoc({ sprint1: { goal: 'G', claim: 'C', days: [day('2026-12-14')] } });
	assert.equal(out.sprint1.days[0].claim, 'Claim 2026-12-14');
});
