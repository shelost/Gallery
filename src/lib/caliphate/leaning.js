/**
 * The standing slabs that open a chapter: one nation from each side, cut out of the terrain
 * along its border. Each is built in Blender (`scripts/caliphate-slabs.js`, then
 * `scripts/blender/caliphate.py`) as `static/blog/caliphate/ground/slab-<slab>.glb`, and
 * `slabs.json` records the lon/lat box each one was cut to, which is the box its face is
 * painted in.
 */
import { ACHAEMENID_MARKS, ARABIA_NATION_MARKS, GREECE_FREE_MARKS, PRC_MARKS, TRAJAN_MARKS } from './empire.js';
import { antique, modern } from './sheets.js';

/** @typedef {import('./window.js').MapSpec & { slab: string }} SlabSpec */

/** @type {Record<string, SlabSpec[]>} */
export const LEANING = {
	rome: [
		{
			slab: 'rome',
			world: antique,
			star: false,
			marks: TRAJAN_MARKS,
			focus: ['romeEast'],
			frame: { lon0: -12, lon1: 48, lat0: 20, lat1: 58 }
		},
		{
			slab: 'america',
			world: modern,
			star: false,
			marks: [{ iso: 'USA', color: 'romeEast' }],
			focus: ['romeEast'],
			frame: { lon0: -126, lon1: -66, lat0: 24, lat1: 50 }
		}
	],
	persia: [
		{
			slab: 'persia',
			world: antique,
			star: false,
			marks: ACHAEMENID_MARKS,
			focus: ['persia'],
			frame: { lon0: 20, lon1: 78, lat0: 14, lat1: 46 }
		},
		{
			slab: 'china',
			world: modern,
			star: false,
			marks: PRC_MARKS,
			focus: ['persia'],
			frame: { lon0: 73, lon1: 145, lat0: 17, lat1: 54 }
		}
	],
	greece: [
		{
			slab: 'greece',
			world: antique,
			star: false,
			marks: GREECE_FREE_MARKS,
			focus: ['greece'],
			frame: { lon0: 19, lon1: 29, lat0: 34, lat1: 42 }
		},
		{
			slab: 'japan',
			world: modern,
			star: false,
			marks: [{ iso: 'JPN', color: 'greece' }],
			focus: ['greece'],
			frame: { lon0: 128, lon1: 146, lat0: 30, lat1: 46 }
		}
	],
	arabia: [
		{
			slab: 'arabia',
			world: antique,
			star: false,
			solo: true,
			marks: ARABIA_NATION_MARKS,
			focus: ['caliphate'],
			frame: { lon0: 32, lon1: 62, lat0: 12, lat1: 33 }
		},
		{
			slab: 'korea',
			world: modern,
			star: false,
			solo: true,
			marks: [
				{ iso: 'KOR', color: 'caliphate' },
				{ iso: 'PRK', color: 'caliphate' }
			],
			focus: ['caliphate'],
			frame: { lon0: 124, lon1: 131, lat0: 33, lat1: 43.5 }
		}
	]
};
