/* The fix report's reader (src/lib/server/fix-report.js). One test per way it could fail silently:
   - a picture's path can only name the report's own pictures, never another file in the private store;
   - a status is one of three, and an item without one is dropped rather than shown as fixed;
   - a live item carries no "waiting on" line, and only a live item carries how it was checked;
   - a link reaches an href, so only a GitHub pull request, branch or commit gets through;
   - a malformed field is dropped without dropping its item. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { reportOf } from '../src/lib/server/fix-report.js';

const one = (item) => reportOf({ items: [{ id: 'a', title: 'A', status: 'built', ...item }] }).items[0];

test('a picture can only name the report\'s own pictures', () => {
	const pics = ['fix-report/fonts/a.jpg', 'fix-report/../someone/x.jpg', 'someone/examples/x.jpg', '/fix-report/b.jpg', 'https://x.com/a.jpg', 'fix-report/c.svg', 'fix-report/d e.jpg', '_creator-pages/x.jpg'];
	const got = one({ pics: pics.map((src) => ({ src, kind: 'before' })) }).pics.map((p) => p.src);
	assert.deepEqual(got, ['fix-report/fonts/a.jpg']);
});

test('an item needs a known status', () => {
	const out = reportOf({ items: [{ id: 'a', title: 'A', status: 'fixed' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C', status: 'not-fixed' }] });
	assert.deepEqual(out.items.map((i) => i.id), ['c']);
	assert.equal(one({ parts: [{ name: 'x', status: 'done' }, { name: 'y', status: 'live' }] }).parts.length, 1);
});

test('only a live item says how it was checked, and only an unfinished one what it waits on', () => {
	const live = reportOf({ items: [{ id: 'a', title: 'A', status: 'live', why: 'w', checked: 'c' }] }).items[0];
	assert.equal(live.why, null);
	assert.equal(live.checked, 'c');
	const built = one({ why: 'w', checked: 'c' });
	assert.equal(built.why, 'w');
	assert.equal(built.checked, null);
});

test('links go to GitHub only', () => {
	const links = ['https://github.com/shelost/Gallery/pull/129', 'javascript:alert(1)', 'https://evil.com/shelost/Gallery/pull/1', 'https://github.com/shelost/Gallery/tree/feat/x', 'https://github.com/a/b/commit/46e522b2ad'];
	const got = one({ links: links.map((href) => ({ label: 'l', href })) }).links.map((l) => l.href);
	assert.deepEqual(got, [links[0], links[3], links[4]]);
});

test('a bad field never drops its item', () => {
	const i = one({ said: 'not a list', table: { rows: 'x' }, pics: [null, 3], parts: {}, left: [1, ' ok '] });
	assert.equal(i.title, 'A');
	assert.deepEqual(i.said, []);
	assert.equal(i.table, null);
	assert.deepEqual(i.left, ['ok']);
	assert.deepEqual(reportOf(null).items, []);
	assert.equal(reportOf({ updated: 'yesterday' }).updated, null);
});
