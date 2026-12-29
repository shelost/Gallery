/**
 * The Iranian world, from Thrace and Cyrene to the Indus and from the Aral Sea to the Gulf of
 * Oman: the Achaemenid map, which the Sasanian one sits inside.
 * Shared by `scripts/atlas-geo.js`, which bakes the coastlines, and the page.
 * @type {import('../projection.js').Frame}
 */
export const FRAME = {
	center: [47, 34],
	parallels: [26, 42],
	bounds: [
		[19, 21],
		[75, 46.5]
	],
	width: 1000
};

/** Rivers drawn here besides the shared ones. */
export const RIVERS = ['Indus', 'Chenab', 'Sutlej', 'Panj', 'Amu  Darya'];
