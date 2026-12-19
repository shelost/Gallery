// Pure helpers of the 3D hall: node --test scripts/sistine/hall.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FRESCOES } from '../../src/lib/sistine/frescoes.js';
import {
	clampToRoom,
	eraFor,
	visibleIds,
	vaultHeightAt,
	ROOM
} from '../../src/lib/sistine/hallMath.js';

const byId = Object.fromEntries(FRESCOES.map((f) => [f.id, f]));

function assertInside(p) {
	assert.ok(Math.abs(p.x) <= ROOM.halfWidth - ROOM.margin + 1e-9, `x ${p.x} inside the walls`);
	assert.ok(Math.abs(p.z) <= ROOM.halfLength - ROOM.margin + 1e-9, `z ${p.z} inside the end walls`);
	assert.ok(p.y >= ROOM.minEye - 1e-9, `y ${p.y} above the floor`);
	assert.ok(p.y <= vaultHeightAt(p.x) - ROOM.margin + 1e-9, `y ${p.y} under the vault`);
}

test('vaultHeightAt: springing at the walls, crown in the middle', () => {
	assert.equal(vaultHeightAt(0), ROOM.crown);
	assert.equal(ROOM.crown, 20.7);
	assert.ok(Math.abs(vaultHeightAt(ROOM.halfWidth) - ROOM.springing) < 1e-9);
	assert.ok(Math.abs(vaultHeightAt(-ROOM.halfWidth) - ROOM.springing) < 1e-9);
	assert.ok(vaultHeightAt(3) < vaultHeightAt(1));
	assert.equal(vaultHeightAt(3), vaultHeightAt(-3));
	assert.equal(vaultHeightAt(99), ROOM.springing);
});

test('clampToRoom: a point far outside comes back inside', () => {
	const p = clampToRoom({ x: 99, y: -5, z: 99 });
	assertInside(p);
	assertInside(clampToRoom({ x: -99, y: 99, z: -99 }));
	assertInside(clampToRoom({ x: Number.NaN, y: 1.65, z: 0 }));
});

test('clampToRoom: keeps 0.4 m from every wall and 1.2 m above the floor', () => {
	const p = clampToRoom({ x: 99, y: 0, z: -99 });
	assert.ok(Math.abs(p.x - 6.3) < 1e-9);
	assert.ok(Math.abs(p.z + 20.05) < 1e-9);
	assert.equal(p.y, 1.2);
});

test('clampToRoom: a point at crown height near a side wall is pulled under the vault', () => {
	const p = clampToRoom({ x: 6.0, y: 20.7, z: 0 });
	assert.ok(p.y < vaultHeightAt(6.0), `${p.y} under ${vaultHeightAt(6.0)}`);
	assert.ok(p.y < 20.7);
	assertInside(p);
	// in the middle the same height is only trimmed by the margin
	const q = clampToRoom({ x: 0, y: 20.7, z: 0 });
	assert.ok(Math.abs(q.y - (20.7 - 0.4)) < 1e-9);
});

test('clampToRoom: a point already inside is left alone and not mutated', () => {
	const input = { x: 1, y: 1.65, z: -3 };
	const p = clampToRoom(input);
	assert.deepEqual(p, { x: 1, y: 1.65, z: -3 });
	assert.notEqual(p, input);
});

test('eraFor: the era a fresco can be seen in, nearest to the current one', () => {
	const lastJudgment = byId['michelangelo-last-judgment'];
	const peruginoAltar = byId['perugino-altar-wall'];
	assert.equal(eraFor(lastJudgment, 1483), 1541);
	assert.equal(eraFor(peruginoAltar, 1541), 1512);
	assert.equal(eraFor(peruginoAltar, 1483), 1483);
	assert.equal(eraFor(byId['starry-ceiling'], 1541), 1483);
	assert.equal(eraFor(byId['michelangelo-creation-of-adam'], 1483), 1512);
	assert.equal(eraFor(byId['perugino-journey-of-moses'], 1512), 1512);
});

test('visibleIds at 1483: no Genesis, the starry ceiling is there', () => {
	const ids = visibleIds(FRESCOES, 1483, {});
	for (const f of FRESCOES.filter((f) => f.cycle === 'genesis')) {
		assert.ok(!ids.has(f.id), `${f.id} hidden in 1483`);
	}
	assert.ok(ids.has('starry-ceiling'));
	assert.ok(ids.has('perugino-altar-wall'));
	assert.ok(!ids.has('michelangelo-last-judgment'));
});

test('visibleIds at 1541: the Last Judgment replaces Perugino, the starry ceiling is gone', () => {
	const ids = visibleIds(FRESCOES, 1541);
	assert.ok(ids.has('michelangelo-last-judgment'));
	assert.ok(!ids.has('perugino-altar-wall'));
	assert.ok(!ids.has('starry-ceiling'));
	assert.ok(ids.has('michelangelo-creation-of-adam'));
});

test('visibleIds filtered by artist: Botticelli', () => {
	const ids = visibleIds(FRESCOES, 1541, { artist: 'botticelli' });
	for (const id of [
		'botticelli-temptations-of-moses',
		'botticelli-temptations-of-christ',
		'botticelli-punishment-of-korah'
	]) {
		assert.ok(ids.has(id), `${id} included`);
	}
	for (const id of ids) assert.equal(byId[id].artist, 'botticelli');
});

test('visibleIds filtered by cycle, and by both', () => {
	const genesis = visibleIds(FRESCOES, 1541, { cycle: 'genesis' });
	assert.equal(genesis.size, 9);
	assert.equal(visibleIds(FRESCOES, 1483, { cycle: 'genesis' }).size, 0);
	const both = visibleIds(FRESCOES, 1541, { cycle: 'christ', artist: 'perugino' });
	assert.deepEqual([...both].sort(), ['perugino-baptism-of-christ', 'perugino-delivery-of-the-keys']);
	// empty or null filter values mean "all"
	assert.equal(
		visibleIds(FRESCOES, 1541, { cycle: null, artist: '' }).size,
		visibleIds(FRESCOES, 1541).size
	);
});

test('vaultPoint follows the vault profile, u measured along the arc', async () => {
	const { vaultPoint } = await import('../../src/lib/sistine/hallMath.js');
	const south = vaultPoint(0, 0);
	const crown = vaultPoint(0.5, 0.5);
	const north = vaultPoint(1, 1);
	assert.ok(Math.abs(south.x + ROOM.halfWidth) < 1e-6 && Math.abs(south.y - ROOM.springing) < 1e-6);
	assert.ok(Math.abs(crown.x) < 1e-6 && Math.abs(crown.y - ROOM.crown) < 1e-6 && Math.abs(crown.z) < 1e-6);
	assert.ok(Math.abs(north.x - ROOM.halfWidth) < 1e-6 && Math.abs(north.z - ROOM.halfLength) < 1e-6);
	for (const u of [0.1, 0.3, 0.7]) {
		const p = vaultPoint(u, 0.5);
		assert.ok(Math.abs(p.y - vaultHeightAt(p.x)) < 1e-6, `on the profile at u ${u}`);
	}
});
