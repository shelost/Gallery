/**
 * The Qing world, from Lake Balkhash to Sakhalin and from the Stanovoy Range to the South China
 * Sea: the Qing map at its height, which the People's Republic sits inside.
 * Shared by `scripts/atlas-geo.js`, which bakes the coastlines, and the page.
 * @type {import('../projection.js').Frame}
 */
export const FRAME = {
	center: [106, 35],
	parallels: [24, 48],
	bounds: [
		[72, 3],
		[143, 56]
	],
	width: 1000
};

/** Rivers drawn here besides the shared ones. */
export const RIVERS = ['Huang', 'Chang Jiang', 'Yangtze', 'Jinsha', 'Tongtian', 'Amur', 'Heilong Jiang', 'Argun’', 'Songhua', 'Liao', 'Xi', 'Yarlung', 'Tarim', 'Ertix', 'Ertis', 'Selenge (Selenga)', 'Lancang', 'Mekong', 'Hong', 'Ussuri'];
