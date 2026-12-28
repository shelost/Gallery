/* Creators whose profile isn't built yet (inProgressOf, src/lib/server/creators.js), read from the private store's
   _creators.json. Written before it, one test per way it could fail:
   - a handle goes into addresses and store paths, so only a plain handle gets through (no "..", no slash, not too
     long), and a creator listed twice is listed once;
   - a count is only ever a whole number of saved posts; anything else is left out, never printed as NaN or a guess;
   - a picture is only ever the creator's own avatar file, switched on by `avatar: true`: no entry can point the
     page at another file in the store or off the site, and a creator without it is drawn as initials;
   - a missing or malformed file means nobody is in progress, and a malformed entry is dropped alone;
   - the server's refusal (isInProgress) matches exactly the handles the page lists. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { inProgressOf, isInProgress } from '../src/lib/server/creators.js';

const one = (entry) => inProgressOf({ inProgress: [entry] });

test('only a plain handle gets through, once', () => {
	const out = inProgressOf({
		inProgress: [
			{ handle: 'some.one_1', name: 'Some One' },
			{ handle: '../manifest', name: 'x' },
			{ handle: 'a/b', name: 'x' },
			{ handle: 'x'.repeat(41), name: 'x' },
			{ handle: '', name: 'x' },
			{ handle: 7, name: 'x' },
			{ handle: 'some.one_1', name: 'Again' }
		]
	});
	assert.deepEqual(out.map((c) => c.handle), ['some.one_1']);
	assert.equal(out[0].name, 'Some One');
});

test('a name is trimmed and capped, and may be missing', () => {
	assert.equal(one({ handle: 'a', name: '  Ada Lovelace  ' })[0].name, 'Ada Lovelace');
	assert.equal(one({ handle: 'a', name: 'N'.repeat(100) })[0].name.length, 60);
	assert.equal(one({ handle: 'a' })[0].name, null);
	assert.equal(one({ handle: 'a', name: 3 })[0].name, null);
});

test('a count is a whole number of saved posts, or left out', () => {
	assert.equal(one({ handle: 'a', posts: 12 })[0].posts, 12);
	assert.equal(one({ handle: 'a', posts: 0 })[0].posts, 0);
	for (const bad of [-1, 2.5, NaN, Infinity, '12', null, undefined, 1e7]) assert.equal(one({ handle: 'a', posts: bad })[0].posts, null, String(bad));
});

test('a picture is only the creator\'s own avatar, and only when asked for', () => {
	assert.equal(one({ handle: 'a', avatar: true })[0].avatar, true);
	for (const bad of [undefined, false, 'true', 'b/examples/avatar.png', 'https://example.com/a.jpg', 1]) assert.equal(one({ handle: 'a', avatar: bad })[0].avatar, false, String(bad));
	assert.deepEqual(Object.keys(one({ handle: 'a', avatar: 'x', extra: 'y', src: 'z' })[0]).sort(), ['avatar', 'handle', 'name', 'posts', 'slides']);
});

test('a missing or malformed file lists nobody; a bad entry goes alone', () => {
	for (const doc of [null, undefined, {}, [], { inProgress: 'a' }, { inProgress: {} }]) assert.deepEqual(inProgressOf(doc), []);
	assert.deepEqual(inProgressOf({ inProgress: [null, 'a', 3, { handle: 'ok' }] }).map((c) => c.handle), ['ok']);
	assert.equal(inProgressOf({ inProgress: Array.from({ length: 80 }, (_, i) => ({ handle: `h${i}` })) }).length, 50);
});

test('the server refuses exactly the handles the page lists', () => {
	const doc = { inProgress: [{ handle: 'pending.one' }, { handle: '../x' }] };
	assert.equal(isInProgress(doc, 'pending.one'), true);
	assert.equal(isInProgress(doc, 'someone.else'), false);
	assert.equal(isInProgress(doc, '../x'), false);
	assert.equal(isInProgress(null, 'pending.one'), false);
	assert.equal(isInProgress(doc, undefined), false);
});
