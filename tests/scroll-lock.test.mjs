// The drawer and the room's sheets each stop the page scrolling while they're open. Each used to remember the page's
// overflow when it opened and put that back when it closed, which only works if they close in the reverse order they
// opened. On Back and Forward the outgoing page's drawer overlaps the incoming one, they close out of order, and the
// last to close put `overflow: hidden` back on a page with nothing open, so it couldn't scroll (Dec 26).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lockScroll } from '../src/lib/scrollLock.js';

const fakeRoot = () => ({ style: { overflow: '' } });

test('overlapping locks released out of order leave the page scrolling', () => {
	const root = fakeRoot();
	const first = lockScroll(root);
	const second = lockScroll(root);
	assert.equal(root.style.overflow, 'hidden');
	first();
	assert.equal(root.style.overflow, 'hidden', 'still held by the second');
	second();
	assert.equal(root.style.overflow, '');
});

test('releasing twice does not free a lock someone else holds', () => {
	const root = fakeRoot();
	const first = lockScroll(root);
	first();
	const second = lockScroll(root);
	first();
	assert.equal(root.style.overflow, 'hidden');
	second();
	assert.equal(root.style.overflow, '');
});

test('the overflow the page had before any lock comes back', () => {
	const root = { style: { overflow: 'clip' } };
	const a = lockScroll(root);
	const b = lockScroll(root);
	a();
	b();
	assert.equal(root.style.overflow, 'clip');
});
