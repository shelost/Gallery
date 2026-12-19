// Checks the fresco images: node --test scripts/sistine/images.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync, readFileSync, readdirSync } from 'node:fs';
import { FRESCOES } from '../../src/lib/sistine/frescoes.js';

const root = new URL('../../', import.meta.url);
const p = (rel) => new URL(rel, root);
const credits = existsSync(p('src/lib/sistine/credits.json'))
	? JSON.parse(readFileSync(p('src/lib/sistine/credits.json'), 'utf8'))
	: {};
// starry-ceiling is a reconstruction whose texture is baked by scripts/blender/sistine.py.
const wanted = FRESCOES.filter((f) => !f.reconstruction || f.id === 'starry-ceiling');

test('every non-reconstruction fresco has a full and a low-res image', () => {
	const missing = wanted.filter(
		(f) =>
			!existsSync(p(`static/sistine/frescoes/${f.id}.webp`)) ||
			!existsSync(p(`static/sistine/frescoes/lo/${f.id}.webp`))
	);
	assert.deepEqual(missing.map((f) => f.id), []);
});

test('each full image is at most 600 KB', () => {
	for (const f of wanted) {
		const file = p(`static/sistine/frescoes/${f.id}.webp`);
		if (!existsSync(file)) continue;
		assert.ok(statSync(file).size <= 600 * 1024, `${f.id} is ${statSync(file).size} bytes`);
	}
});

test('low-res images total at most 1 MB', () => {
	const dir = p('static/sistine/frescoes/lo/');
	const total = existsSync(dir)
		? readdirSync(dir).reduce((n, name) => n + statSync(new URL(name, dir)).size, 0)
		: 0;
	assert.ok(total > 0 && total <= 1024 * 1024, `lo total ${total}`);
});

test('every fresco with a Commons file has a credit with a licence', () => {
	for (const f of FRESCOES.filter((f) => f.commons)) {
		const c = credits[f.id];
		assert.ok(c, `no credit for ${f.id}`);
		assert.ok(c.licence && c.title && c.url, `incomplete credit for ${f.id}`);
	}
});
