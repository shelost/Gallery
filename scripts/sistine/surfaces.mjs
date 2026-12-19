// Dumps the catalogue's surfaces for the Blender build (scripts/blender/sistine.py):
//   node scripts/sistine/surfaces.mjs  ->  scripts/sistine/.cache/surfaces.json
// One entry per record: { id, surface, from, until, frames, cycle }.
import { mkdirSync, writeFileSync } from 'node:fs';
import { FRESCOES } from '../../src/lib/sistine/frescoes.js';

const out = new URL('./.cache/surfaces.json', import.meta.url);
mkdirSync(new URL('./.cache/', import.meta.url), { recursive: true });
const rows = FRESCOES.map((f) => ({
	id: f.id,
	surface: f.surface,
	from: f.from,
	until: f.until ?? null,
	frames: f.frames ?? null,
	cycle: f.cycle
}));
writeFileSync(out, JSON.stringify(rows, null, '\t') + '\n');
console.log(`wrote ${rows.length} surfaces to ${out.pathname}`);
