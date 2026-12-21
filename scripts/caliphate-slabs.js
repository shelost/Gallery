/**
 * Dumps the outlines of the Kaliphate essay's standing slabs for Blender. Run between the
 * two ground steps, or any time `src/lib/caliphate/leaning.js` changes:
 *
 *   node scripts/caliphate-ground.js
 *   node scripts/caliphate-slabs.js
 *   /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/blender/caliphate.py
 *
 * For every slab it takes the nation's own rings, cut to the slab's frame, and the box around
 * them, and writes both to `node_modules/.cache/caliphate/slabs.json` for Blender to cut the
 * terrain along. The boxes also go to `src/lib/caliphate/slabs.json`: the page paints each
 * slab's face in its box.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// The page's modules import their JSON the way Vite reads it, without an import attribute.
registerHooks({
	load(url, context, nextLoad) {
		if (!url.endsWith('.json')) return nextLoad(url, context);
		return {
			format: 'module',
			shortCircuit: true,
			source: `export default ${readFileSync(fileURLToPath(url), 'utf8')};`
		};
	}
});

const { clipRect } = await import('../src/lib/caliphate/clip.js');
const { LEANING } = await import('../src/lib/caliphate/leaning.js');
const { nationRings } = await import('../src/lib/caliphate/sheets.js');

const OUT = fileURLToPath(new URL('../node_modules/.cache/caliphate/', import.meta.url));
const BOXES = new URL('../src/lib/caliphate/slabs.json', import.meta.url);
/** Room around the nation, in degrees, so its coast never sits on the edge of its texture. */
const PAD = 0.35;

const slabs = [];
/** @type {Record<string, { lon0: number, lon1: number, lat0: number, lat1: number }>} */
const boxes = {};
for (const spec of Object.values(LEANING).flat()) {
	const { frame } = spec;
	const rings = nationRings(spec.world, spec.marks).flatMap((ring) => {
		const cut = frame ? clipRect(ring, frame.lon0, frame.lat0, frame.lon1, frame.lat1) : ring;
		return cut.length >= 3 ? [cut] : [];
	});
	if (!rings.length) throw new Error(`${spec.slab}: nothing inside its frame`);
	let lon0 = Infinity;
	let lon1 = -Infinity;
	let lat0 = Infinity;
	let lat1 = -Infinity;
	for (const ring of rings) {
		for (const [lon, lat] of ring) {
			lon0 = Math.min(lon0, lon);
			lon1 = Math.max(lon1, lon);
			lat0 = Math.min(lat0, lat);
			lat1 = Math.max(lat1, lat);
		}
	}
	const round = (/** @type {number} */ value) => Math.round(value * 1000) / 1000;
	const box = { lon0: round(lon0 - PAD), lon1: round(lon1 + PAD), lat0: round(lat0 - PAD), lat1: round(lat1 + PAD) };
	boxes[spec.slab] = box;
	slabs.push({ id: spec.slab, box, rings });
	console.log(`${spec.slab}: ${rings.length} rings, ${box.lon0}…${box.lon1}°E ${box.lat0}…${box.lat1}°N`);
}

mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}slabs.json`, JSON.stringify(slabs));
writeFileSync(BOXES, `${JSON.stringify(boxes, null, '\t')}\n`);
