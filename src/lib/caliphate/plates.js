/**
 * The ground under every map in the Kaliphate essay, as plates built in Blender
 * (`scripts/blender/caliphate.py`, from the elevation `scripts/caliphate-ground.js` prepares).
 * A plate is one lon/lat box with two files in `static/blog/caliphate/ground/`:
 *
 * - `<name>.glb`: the terrain, decimated so mountains keep their triangles and plains and
 *   sea give theirs up. Positions are x = longitude, y = latitude, in degrees, and z = height,
 *   where 1 is 5000 m and the sea is flat at 0.
 * - `<name>.webp`: the relief light, a Cycles render of the full-resolution terrain from
 *   straight above. 0.5 is flat ground, lit slopes run lighter and shaded ones darker; the
 *   sea darkens with depth and carries the shadows the coast throws on it.
 *
 * `res` is the light's pixels per degree, `tier` picks the vertical exaggeration it was lit
 * at and the size of window the mesh was decimated for, `tris` is the mesh's triangle budget.
 */

/** @typedef {{ lon0: number, lon1: number, lat0: number, lat1: number }} Box */
/** @typedef {Box & { name: string, res: number, tier: 'base' | 'mid' | 'fine', tris: number }} Plate */

/** @type {Plate[]} Finest first. The base plates tile everything the essay can show. */
export const PLATES = [
	{ name: 'jerusalem', lon0: 31.5, lon1: 39.5, lat0: 28.75, lat1: 35.75, res: 320, tier: 'fine', tris: 140000 },
	{ name: 'paektu', lon0: 123.5, lon1: 134, lat0: 38.25, lat1: 45.5, res: 280, tier: 'fine', tris: 140000 },
	{ name: 'korea', lon0: 120, lon1: 135, lat0: 27, lat1: 49.5, res: 150, tier: 'mid', tris: 200000 },
	{ name: 'aegean', lon0: 13.5, lon1: 34.5, lat0: 30.25, lat1: 46.25, res: 150, tier: 'mid', tris: 200000 },
	{ name: 'italy', lon0: -1, lon1: 27.25, lat0: 28.5, lat1: 54, res: 120, tier: 'mid', tris: 220000 },
	{ name: 'japan', lon0: 117.5, lon1: 157.5, lat0: 21, lat1: 55, res: 96, tier: 'mid', tris: 240000 },
	{ name: 'west', lon0: -36, lon1: 80, lat0: -42, lat1: 78, res: 34, tier: 'base', tris: 340000 },
	{ name: 'east', lon0: 50, lon1: 180, lat0: -42, lat1: 78, res: 31, tier: 'base', tris: 340000 },
	{ name: 'america', lon0: -180, lon1: -40, lat0: 8, lat1: 76, res: 29, tier: 'base', tris: 300000 }
];

/** Land always sits this far over the sea, in plate height units (1 = 5000 m). */
export const SHORE = 0.11;

/** @param {Plate} plate */
export const plateSize = (plate) => ({
	w: Math.round((plate.lon1 - plate.lon0) * plate.res),
	h: Math.round((plate.lat1 - plate.lat0) * plate.res)
});

/** @param {Box} outer @param {Box} box */
const holds = (outer, box) =>
	box.lon0 >= outer.lon0 && box.lon1 <= outer.lon1 && box.lat0 >= outer.lat0 && box.lat1 <= outer.lat1;

/**
 * The plates one window reads, each with the whole turns of longitude that bring it over the
 * boxes: the finest plate that holds every box, or else every base plate a box touches. One
 * window never mixes tiers, so it has no seams of detail.
 * @param {Box[]} boxes boxes may run past 180° east
 * @returns {{ plate: Plate, shift: number }[]}
 */
export function platesFor(boxes) {
	const patch = PLATES.find((plate) => boxes.every((box) => holds(plate, box)));
	if (patch) return [{ plate: patch, shift: 0 }];
	const out = [];
	for (const plate of PLATES) {
		if (plate.tier !== 'base') continue;
		for (const shift of [-360, 0, 360]) {
			const touches = boxes.some(
				(box) =>
					box.lat1 > plate.lat0 &&
					box.lat0 < plate.lat1 &&
					box.lon1 > plate.lon0 + shift &&
					box.lon0 < plate.lon1 + shift
			);
			if (touches) out.push({ plate, shift });
		}
	}
	return out;
}
