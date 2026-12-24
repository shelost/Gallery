// The /slides/internal page's own styles must not make the editor slow. Its text measurer appends a probe to <body> for every
// word it measures; with a selector that restyles a whole subtree whenever the last child (or a :has() match) changes,
// each probe restyled all of the open editor, and typing took seconds a keystroke (Dec 24). The shape that did it:
// a structural pseudo-class followed by a universal (`tr:last-child > *`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const DIR = 'src/lib/audit/js';
const STRUCTURAL_THEN_ANY = /:(?:first|last|only|nth|nth-last)-(?:child|of-type)(?:\([^)]*\))?\s*[>+~ ]\s*\*/;

async function selectors() {
	const out = [];
	for (const name of (await readdir(DIR)).filter((n) => n.endsWith('.css') && n !== 'audit-editor.css')) {
		const css = (await readFile(join(DIR, name), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
		for (const m of css.matchAll(/([^{}]+)\{/g)) for (const sel of m[1].split(',')) if (!sel.trim().startsWith('@')) out.push({ name, sel: sel.trim() });
	}
	return out;
}

test('no structural pseudo-class over a universal', async () => {
	const bad = (await selectors()).filter(({ sel }) => STRUCTURAL_THEN_ANY.test(sel));
	assert.deepEqual(bad, []);
});
