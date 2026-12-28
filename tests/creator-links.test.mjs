// The failures this names (Dec 28): creator pages move from passwords to one long random link per creator. Silent and
// costly if wrong:
//   - a link made by the script that the site can't read (every creator locked out, nothing in the logs);
//   - a bare name or a short guess read as a link;
//   - a link that is replaced keeping its old sessions open (the old link was the thing being taken back);
//   - passwords switched off, but a session a password began staying open for its 30 days;
//   - a password session read as a link session or the other way round.
// Links and hashes below are made up on the spot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { LINK_HASH, LINK_RE, linkHash, sessionCredential } from '../src/lib/server/creator-links.js';

test('a link the script makes is one the site reads, and its hash is the form access.json keeps', () => {
	for (let i = 0; i < 200; i++) {
		const part = `tuan-${randomBytes(18).toString('base64url')}`;
		assert.ok(LINK_RE.test(part), part);
		assert.ok(LINK_HASH.test(linkHash(part)));
	}
});

test('a bare name, a short guess, or another page is not a link', () => {
	for (const p of ['', 'tuan', 'mino', 'whats-new', 'tuan-abc', 'tuan-', '-' + 'a'.repeat(24), 'Tuan-' + 'a'.repeat(24), 'tuan-' + 'a'.repeat(21), 'tuan/x-' + 'a'.repeat(24), 'tu an-' + 'a'.repeat(24)])
		assert.equal(LINK_RE.test(p), false, p);
});

test('each link hashes to its own value', () => {
	const a = `amanda-${randomBytes(18).toString('base64url')}`;
	assert.equal(linkHash(a), linkHash(a));
	assert.notEqual(linkHash(a), linkHash(`${a.slice(0, -1)}${a.endsWith('A') ? 'B' : 'A'}`));
	assert.notEqual(linkHash(a), linkHash(a.replace(/^amanda/, 'john')));
});

test("a link's session lasts while that link does, whether or not passwords are on", () => {
	const c = { hash: 'scrypt$s$k', link: linkHash(`jess-${'x'.repeat(24)}`) };
	assert.equal(sessionCredential({ k: 'link' }, c, true), c.link);
	assert.equal(sessionCredential({ k: 'link' }, c, false), c.link);
	/* No link any more: its sessions are over. */
	assert.equal(sessionCredential({ k: 'link' }, { ...c, link: null }, true), null);
});

test("a password's session ends when passwords are switched off, and is never read as a link's", () => {
	const c = { hash: 'scrypt$s$k', link: linkHash(`rana-${'y'.repeat(24)}`) };
	assert.equal(sessionCredential({}, c, true), c.hash);
	assert.equal(sessionCredential({ k: 'password' }, c, true), c.hash);
	assert.equal(sessionCredential({}, c, false), null);
	assert.equal(sessionCredential({ k: 'other' }, c, false), null);
	assert.equal(sessionCredential({}, { link: c.link }, true), null);
});
