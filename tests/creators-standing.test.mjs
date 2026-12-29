/* Where a listed creator really stands (standing, splitCreators, isInProgress in src/lib/server/creators.js): from what
   the store holds on them, not only from _creators.json, which went stale (Dec 28: two finished profiles still read
   "Profile in progress", "6 of their posts are saved so far"). Written before the code, one test per way it could fail:
   - a creator whose profile is built, but who is still on the list, is shown as in progress and can't be made for;
   - a creator with half a profile (only the page's reading, or only the engine's) is shown as ready, and their page
     or their carousels break;
   - a store that couldn't be read turns a creator ready, or drops them, on a guess: the list decides then;
   - a count shown is the list's stale hand count when the data has a real one, or is NaN / a guess;
   - a picture is claimed when the store has none (a broken image), or left out when the store has one;
   - the server refuses a creator the page shows as ready, or makes for one it shows as in progress. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isInProgress, splitCreators, standing } from '../src/lib/server/creators.js';

const built = { analysis: true, profile: true, avatar: true, posts: 115, slides: null, name: 'From Data' };

test('a built profile still on the list is ready', () => {
	const s = standing({ handle: 'built.one', name: 'Built One', posts: 6 }, built);
	assert.equal(s.ready, true);
	const doc = { inProgress: [{ handle: 'built.one', posts: 6 }, { handle: 'still.going', posts: 79 }] };
	const out = splitCreators(doc, { 'built.one': built, 'still.going': { analysis: false, profile: false, avatar: false, posts: null, slides: null, name: null } });
	assert.deepEqual(out.ready.map((c) => c.handle), ['built.one']);
	assert.deepEqual(out.inProgress.map((c) => c.handle), ['still.going']);
});

test('half a profile is still in progress', () => {
	assert.equal(standing({ handle: 'a' }, { ...built, profile: false }).ready, false);
	assert.equal(standing({ handle: 'a' }, { ...built, analysis: false }).ready, false);
});

test('a store that could not be read leaves the list in charge', () => {
	for (const unknown of [null, undefined, 'x', 3]) {
		const s = standing({ handle: 'a', name: 'A', posts: 4, avatar: true }, unknown);
		assert.equal(s.ready, false, String(unknown));
		assert.equal(s.posts, 4);
		assert.equal(s.avatar, true);
	}
	const out = splitCreators({ inProgress: [{ handle: 'a' }] }, {});
	assert.deepEqual(out.inProgress.map((c) => c.handle), ['a']);
});

test('the data\'s own count wins; the list\'s is kept only when the data has none', () => {
	assert.equal(standing({ handle: 'a', posts: 6 }, built).posts, 115);
	assert.equal(standing({ handle: 'a', posts: 79, slides: 728 }, { ...built, posts: null }).posts, 79);
	assert.equal(standing({ handle: 'a', posts: 79, slides: 728 }, { ...built, posts: null }).slides, 728);
	assert.equal(standing({ handle: 'a', posts: 0 }, { ...built, posts: null }).posts, 0);
	for (const bad of [-1, 2.5, NaN, '12', 1e7]) assert.equal(standing({ handle: 'a' }, { ...built, posts: bad }).posts, null, String(bad));
});

test('a picture only when the store has one', () => {
	assert.equal(standing({ handle: 'a', avatar: true }, { ...built, avatar: false }).avatar, false);
	assert.equal(standing({ handle: 'a' }, built).avatar, true);
});

test('a name from the list, else from their data, never anything else', () => {
	assert.equal(standing({ handle: 'a', name: 'Listed' }, built).name, 'Listed');
	assert.equal(standing({ handle: 'a' }, built).name, 'From Data');
	assert.equal(standing({ handle: 'a' }, { ...built, name: 7 }).name, null);
	assert.equal(standing({ handle: 'a' }, { ...built, name: 'N'.repeat(100) }).name.length, 60);
});

test('the server refuses exactly the creators the page shows in progress', () => {
	const doc = { inProgress: [{ handle: 'built.one' }, { handle: 'still.going' }] };
	const facts = { 'built.one': built };
	assert.equal(isInProgress(doc, 'built.one', facts), false);
	assert.equal(isInProgress(doc, 'still.going', facts), true);
	assert.equal(isInProgress(doc, 'someone.else', facts), false);
	assert.equal(isInProgress(doc, 'built.one'), true, 'without facts, the list decides');
});
