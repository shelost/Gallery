// The public Studio (/slides/internal/studio) lets visitors with no password ask the cloud for carousels, and each one
// spends real model credit. These are the failures that would cost money or leak someone's carousels without
// anyone noticing, one test each, written before studio-limits.js:
//   1. Limits left unset admit visitors anyway (the release is held until the amounts are chosen).
//   2. A visitor over their day's limit is admitted.
//   3. Clearing the cookie (a new visitor id) gets round the limit: the address's own limit must still hold.
//   4. The whole day's total is passed.
//   5. Two asks in a row inside the cooldown are both admitted.
//   6. A day's counts carry into the next day (everyone locked out for good), or old days pile up in the record.
//   7. A refused cloud call keeps the slot it booked (the visitor loses a carousel they never got).
//   8. A visitor reads a carousel that isn't theirs: another visitor's run, another creator's files, the house's
//      own profile, or a path that climbs out of their run.
// "No limit" is its own setting (`none`), so these are written before it too:
//   9. Unset limits read as "no limit" (the page opens to unlimited spending because a variable was forgotten).
//  10. `none` still holds visitors back (the chosen setting is ignored and nobody can make a carousel).
//  11. A typo of `none` (or any word) reads as "no limit" instead of holding everyone.
//  12. With the visitor limit `none` and the address limit unset, the address still caps (3x of nothing) and holds
//      everyone.
//  13. With no limit, the cooldown stops holding (one visitor can fire asks back to back).
// All data below is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { admit, book, leftToday, limitsFrom, release, studioPath, todayOf } from '../src/lib/studio-limits.js';

const LIMITS = { perVisitorDay: 3, perAddressDay: 5, totalDay: 10, cooldownMs: 20_000 };
const NOW = Date.parse('2026-12-21T12:00:00Z');
const who = (visitor, address = 'addr-1') => ({ visitor, address });

function run(usage, asks, limits = LIMITS) {
	const out = [];
	for (const [w, at] of asks) {
		const v = admit(usage, limits, w, at);
		if (v.ok) book(usage, w, at);
		out.push(v.ok ? 'ok' : v.reason);
	}
	return out;
}

test('1. unset limits admit nobody', () => {
	for (const limits of [{}, { perVisitorDay: 3 }, { perVisitorDay: 3, perAddressDay: 5 }, { ...LIMITS, totalDay: 0 }]) {
		assert.equal(admit({}, limits, who('v1'), NOW).reason, 'closed');
	}
});

test('2. a visitor stops at their day limit', () => {
	const usage = {};
	const asks = [0, 1, 2, 3].map((k) => [who('v1'), NOW + k * 60_000]);
	assert.deepEqual(run(usage, asks), ['ok', 'ok', 'ok', 'visitor-day']);
});

test('3. a new visitor id on the same address still stops at the address limit', () => {
	const usage = {};
	const asks = [0, 1, 2, 3, 4, 5].map((k) => [who(`v${k}`), NOW + k * 60_000]);
	assert.deepEqual(run(usage, asks), ['ok', 'ok', 'ok', 'ok', 'ok', 'address-day']);
});

test('4. everyone together stops at the day total', () => {
	const usage = {};
	const asks = Array.from({ length: 11 }, (_, k) => [who(`v${k}`, `addr-${k}`), NOW + k * 1000]);
	assert.deepEqual(run(usage, asks).slice(9), ['ok', 'day-total']);
});

test('5. a second ask inside the cooldown waits, from the same visitor or the same address', () => {
	const usage = {};
	assert.deepEqual(run(usage, [[who('v1'), NOW], [who('v1'), NOW + 5000]]), ['ok', 'cooldown']);
	assert.deepEqual(run(usage, [[who('v2'), NOW + 6000]]), ['cooldown']);
	assert.deepEqual(run(usage, [[who('v1'), NOW + 21_000]]), ['ok']);
});

test('6. a new day starts with nothing counted, and forgets the old day', () => {
	const usage = {};
	run(usage, [0, 1, 2].map((k) => [who('v1'), NOW + k * 60_000]));
	assert.equal(admit(usage, LIMITS, who('v1'), NOW + 3 * 60_000).reason, 'visitor-day');
	const tomorrow = NOW + 24 * 3600_000;
	assert.equal(admit(usage, LIMITS, who('v1'), tomorrow).ok, true);
	book(usage, who('v1'), tomorrow);
	assert.equal(usage.day, todayOf(tomorrow));
	assert.deepEqual(usage.visitors, { v1: 1 });
	assert.equal(usage.total, 1);
});

test('7. releasing a booked ask gives the slot back', () => {
	const usage = {};
	run(usage, [0, 1, 2].map((k) => [who('v1'), NOW + k * 60_000]));
	release(usage, who('v1'), NOW + 3 * 60_000);
	assert.equal(usage.visitors.v1, 2);
	assert.equal(usage.total, 2);
	assert.equal(admit(usage, LIMITS, who('v1'), NOW + 4 * 60_000).ok, true);
	/* A release on a later day changes nothing (the day it was booked on is gone). */
	release(usage, who('v1'), NOW + 24 * 3600_000);
	assert.equal(usage.total, 2);
	/* Never below zero. */
	const empty = {};
	release(empty, who('v9'), NOW);
	assert.equal(empty.total ?? 0, 0);
});

test('8. a visitor reads only their own runs under the house', () => {
	const house = 'house.studio';
	const mine = new Set(['mxaaa111-aa11']);
	const ok = (p) => studioPath(p, house, mine);
	assert.equal(ok('house.studio/gens/mxaaa111-aa11/carousel.json'), true);
	assert.equal(ok('house.studio/gens/mxaaa111-aa11/photos/one.jpg'), true);
	assert.equal(ok('house.studio/gens/mxbbb222-bb22/carousel.json'), false, 'another visitor');
	assert.equal(ok('steven/gens/mxaaa111-aa11/carousel.json'), false, 'a creator');
	assert.equal(ok('house.studio/profile.json'), false, 'the house profile');
	assert.equal(ok('house.studio/library.json'), false, 'the house library');
	assert.equal(ok('house.studio/gens/mxaaa111-aa11/../mxbbb222-bb22/carousel.json'), false, 'climbing out');
	assert.equal(ok('house.studio/gens/mxaaa111-aa11/%2e%2e/x.json'), false, 'encoded climb');
	assert.equal(ok('house.studio/gens/mxaaa111-aa11'), false, 'the folder itself');
	assert.equal(studioPath('house.studio/gens/mxaaa111-aa11/carousel.json', '', mine), false, 'no house set');
});

const env = (over) => ({ CAROUSEL_PER_VISITOR_DAY: 'none', CAROUSEL_PUBLIC_DAY_TOTAL: 'none', ...over });

test('9. unset limits from the environment still admit nobody', () => {
	for (const e of [{}, { CAROUSEL_PER_VISITOR_DAY: 'none' }, { CAROUSEL_PUBLIC_DAY_TOTAL: 'none' }, env({ CAROUSEL_PUBLIC_DAY_TOTAL: '' })]) {
		assert.equal(admit({}, limitsFrom(e), who('v1'), NOW).reason, 'closed', JSON.stringify(e));
	}
});

test('10. `none` for the visitor and the day total admits everyone, all day', () => {
	const limits = limitsFrom(env());
	const usage = {};
	const asks = Array.from({ length: 50 }, (_, k) => [who('v1'), NOW + k * 60_000]);
	assert.deepEqual(new Set(run(usage, asks, limits)), new Set(['ok']));
	assert.equal(leftToday(usage, limits, who('v1'), NOW + 51 * 60_000), null, 'no count when nothing limits');
	/* Upper case or spaces around it are the same setting. */
	assert.equal(admit({}, limitsFrom(env({ CAROUSEL_PER_VISITOR_DAY: ' None ' })), who('v1'), NOW).ok, true);
	/* A number still limits alongside `none`, and the count left is that number's. */
	const capped = limitsFrom(env({ CAROUSEL_PUBLIC_DAY_TOTAL: '2' }));
	const u2 = {};
	assert.deepEqual(run(u2, [0, 1, 2].map((k) => [who(`v${k}`, `addr-${k}`), NOW + k * 60_000]), capped), ['ok', 'ok', 'day-total']);
	assert.equal(leftToday(u2, capped, who('v9', 'addr-9'), NOW + 3 * 60_000), 0);
});

test('11. a typo of `none` holds everyone', () => {
	for (const typo of ['nnoe', 'non', 'unlimited', 'infinity', 'Infinity', '-1', '0']) {
		assert.equal(admit({}, limitsFrom(env({ CAROUSEL_PER_VISITOR_DAY: typo })), who('v1'), NOW).reason, 'closed', typo);
		assert.equal(admit({}, limitsFrom(env({ CAROUSEL_PUBLIC_DAY_TOTAL: typo })), who('v1'), NOW).reason, 'closed', typo);
		assert.equal(admit({}, limitsFrom(env({ CAROUSEL_PER_ADDRESS_DAY: typo })), who('v1'), NOW).reason, 'closed', typo);
	}
});

test('12. the address limit follows a visitor limit of `none`, unless it is set itself', () => {
	assert.equal(limitsFrom(env()).perAddressDay, 'none');
	assert.equal(limitsFrom({ CAROUSEL_PER_VISITOR_DAY: '4', CAROUSEL_PUBLIC_DAY_TOTAL: 'none' }).perAddressDay, 12);
	const capped = limitsFrom(env({ CAROUSEL_PER_ADDRESS_DAY: '2' }));
	const usage = {};
	assert.deepEqual(run(usage, [0, 1, 2].map((k) => [who(`v${k}`), NOW + k * 60_000]), capped), ['ok', 'ok', 'address-day']);
	assert.equal(admit({}, limitsFrom(env({ CAROUSEL_PER_ADDRESS_DAY: 'none' })), who('v1'), NOW).ok, true);
});

test('13. with no limit, the cooldown still holds', () => {
	const limits = limitsFrom(env());
	assert.equal(limits.cooldownMs, 30_000);
	const usage = {};
	assert.deepEqual(run(usage, [[who('v1'), NOW], [who('v1'), NOW + 5000], [who('v2'), NOW + 6000], [who('v1'), NOW + 31_000]], limits), [
		'ok',
		'cooldown',
		'cooldown',
		'ok'
	]);
});
