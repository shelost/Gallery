// Checks the Sistine catalogue: node --test scripts/sistine/catalogue.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	ERAS,
	CYCLES,
	ARTISTS,
	FRESCOES,
	SOURCES,
	inEra,
	firstEra
} from '../../src/lib/sistine/frescoes.js';

const byId = Object.fromEntries(FRESCOES.map((f) => [f.id, f]));
const count = (cycle) => FRESCOES.filter((f) => f.cycle === cycle).length;
const WALL_KINDS = new Set(['wall', 'lunette']);
const VAULT_KINDS = new Set(['vault', 'spandrel', 'pendentive']);
const WALL_LENGTH = { n: 40.9, s: 40.9, altar: 13.4, entrance: 13.4 };

const coexist = (a, b) => ERAS.some((e) => inEra(a, e) && inEra(b, e));
const overlap = (a, b) => a.u0 < b.u1 && b.u0 < a.u1 && a.v0 < b.v1 && b.v0 < a.v1;

test('eras and cycles are exactly the planned ones', () => {
	assert.deepEqual(ERAS, [1483, 1512, 1541]);
	assert.deepEqual(Object.keys(CYCLES).sort(), [
		'ancestors',
		'christ',
		'genesis',
		'ignudi',
		'judgment',
		'lost',
		'moses',
		'pendentives',
		'popes',
		'seers'
	]);
	for (const c of Object.values(CYCLES)) {
		assert.ok(c.label && c.blurb, 'cycle needs label and blurb');
	}
	for (const a of Object.values(ARTISTS)) {
		assert.ok(a.name && a.lived, 'artist needs name and lived');
	}
});

test('ids are unique and kebab-case', () => {
	const ids = FRESCOES.map((f) => f.id);
	assert.equal(new Set(ids).size, ids.length, 'duplicate id');
	for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, id);
});

test('order runs 1..n with no gaps', () => {
	const orders = FRESCOES.map((f) => f.order).sort((a, b) => a - b);
	orders.forEach((o, i) => assert.equal(o, i + 1, `order gap at ${i + 1}`));
});

test('cycle and artist keys resolve; labels are short; from is an era', () => {
	for (const f of FRESCOES) {
		assert.ok(CYCLES[f.cycle], `${f.id}: cycle ${f.cycle}`);
		assert.ok(ARTISTS[f.artist], `${f.id}: artist ${f.artist}`);
		assert.ok(f.label.trim().split(/\s+/).length <= 2, `${f.id}: label "${f.label}"`);
		assert.ok(ERAS.includes(f.from), `${f.id}: from ${f.from}`);
		assert.ok(f.until === null || ERAS.includes(f.until), `${f.id}: until ${f.until}`);
		assert.equal(firstEra(f), f.from);
		assert.ok(f.title && f.date && f.where, `${f.id}: title, date, where`);
	}
});

test('every view stands inside the chapel', () => {
	for (const { id, view } of FRESCOES) {
		assert.ok(Math.abs(view.x) < 6.7, `${id}: x ${view.x}`);
		assert.ok(view.y > 0 && view.y < 20.7, `${id}: y ${view.y}`);
		assert.ok(Math.abs(view.z) < 20.45, `${id}: z ${view.z}`);
	}
});

test('surfaces are well formed and in range', () => {
	for (const { id, surface: s } of FRESCOES) {
		assert.ok(s.u0 < s.u1 && s.v0 < s.v1, `${id}: empty extent`);
		if (WALL_KINDS.has(s.kind)) {
			assert.ok(WALL_LENGTH[s.wall], `${id}: wall ${s.wall}`);
			assert.ok(s.u0 >= 0 && s.u1 <= WALL_LENGTH[s.wall], `${id}: u out of wall`);
			assert.ok(s.v0 >= 0 && s.v1 <= 20.7, `${id}: v out of wall`);
		} else {
			assert.ok(VAULT_KINDS.has(s.kind), `${id}: kind ${s.kind}`);
			assert.equal(s.wall, null, `${id}: vault surfaces have no wall`);
			for (const k of ['u0', 'u1', 'v0', 'v1']) {
				assert.ok(s[k] >= 0 && s[k] <= 1, `${id}: ${k} outside 0..1`);
			}
		}
	}
});

test('wall surfaces on the same wall do not overlap (within an era)', () => {
	const walls = FRESCOES.filter((f) => WALL_KINDS.has(f.surface.kind));
	for (let i = 0; i < walls.length; i++) {
		for (let j = i + 1; j < walls.length; j++) {
			const a = walls[i],
				b = walls[j];
			if (a.surface.wall !== b.surface.wall || !coexist(a, b)) continue;
			assert.ok(!overlap(a.surface, b.surface), `${a.id} overlaps ${b.id}`);
		}
	}
});

test('vault surfaces do not overlap, except an ignudi group framing its own scene', () => {
	const vault = FRESCOES.filter((f) => VAULT_KINDS.has(f.surface.kind));
	for (let i = 0; i < vault.length; i++) {
		for (let j = i + 1; j < vault.length; j++) {
			const a = vault[i],
				b = vault[j];
			if (!coexist(a, b) || !overlap(a.surface, b.surface)) continue;
			const [ign, other] = a.cycle === 'ignudi' ? [a, b] : [b, a];
			assert.ok(ign.cycle === 'ignudi' && ign.frames === other.id, `${a.id} overlaps ${b.id}`);
		}
	}
});

test('cycle counts', () => {
	assert.equal(count('moses'), 6);
	assert.equal(count('christ'), 6);
	assert.equal(count('genesis'), 9);
	assert.equal(count('seers'), 12);
	assert.equal(count('pendentives'), 4);
	assert.equal(count('judgment'), 1);
});

test('three paragraphs of at least 200 characters, no em dashes', () => {
	for (const f of FRESCOES) {
		for (const k of ['shows', 'reading', 'making']) {
			assert.ok(typeof f[k] === 'string' && f[k].length >= 200, `${f.id}: ${k} too short`);
			assert.ok(!f[k].includes('\u2014'), `${f.id}: ${k} has an em dash`);
		}
	}
});

test('images and credits', () => {
	for (const f of FRESCOES) {
		assert.equal(f.image, `/sistine/frescoes/${f.id}.webp`);
		if (f.commons !== null) assert.match(f.commons, /^File:.+\.(jpe?g|png|tiff?)$/i, f.id);
		if (!f.reconstruction) assert.ok(f.commons, `${f.id}: missing commons`);
		if (f.commons) {
			assert.ok(f.credit && f.credit.author && f.credit.licence, `${f.id}: missing credit`);
		}
	}
});

test('eras: the Last Judgment arrives in 1541 and replaces Perugino', () => {
	const lj = FRESCOES.find((f) => f.cycle === 'judgment');
	assert.equal(inEra(lj, 1512), false);
	assert.equal(inEra(lj, 1541), true);
	const perugino = byId['perugino-altar-wall'];
	assert.ok(perugino, 'perugino-altar-wall record');
	assert.equal(perugino.reconstruction, true);
	assert.equal(inEra(perugino, 1512), true);
	assert.equal(inEra(perugino, 1541), false);
	const stars = byId['starry-ceiling'];
	assert.ok(stars, 'starry-ceiling record');
	assert.equal(stars.reconstruction, true);
	assert.equal(inEra(stars, 1483), true);
	assert.equal(inEra(stars, 1512), false);
});

test('sources are listed', () => {
	assert.ok(SOURCES.length >= 3);
	for (const s of SOURCES) assert.ok(s.title && s.author && s.year, JSON.stringify(s));
});
