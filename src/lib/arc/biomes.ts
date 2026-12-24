// Soft, muted land colours for the story maps, one per biome family. The same
// colours fill drawn biome areas, planets and the modern-vegetation raster.
// Deserts are a pale clay, never gold or yellow: gold belongs to the Bible.
import type { Biome } from './worlds';

type RGB = [number, number, number];

export const BIOME_RGB: Record<Biome, RGB> = {
	forest: [126, 160, 124],
	woodland: [160, 180, 132],
	jungle: [100, 150, 124],
	grassland: [190, 198, 146],
	steppe: [200, 194, 168],
	farmland: [196, 204, 150],
	scrub: [178, 180, 148],
	desert: [218, 196, 182],
	marsh: [140, 172, 168],
	tundra: [184, 194, 192],
	ice: [226, 234, 238],
	mountain: [184, 174, 164],
	volcanic: [150, 128, 124],
	wasteland: [178, 166, 156],
	ocean: [150, 180, 205],
	city: [190, 176, 170]
};

export const BIOME_NAME: Record<Biome, string> = {
	forest: 'Forest',
	woodland: 'Woodland',
	jungle: 'Rainforest',
	grassland: 'Grassland',
	steppe: 'Steppe',
	farmland: 'Farmland',
	scrub: 'Scrub',
	desert: 'Desert',
	marsh: 'Marsh',
	tundra: 'Tundra',
	ice: 'Ice',
	mountain: 'Uplands',
	volcanic: 'Volcanic',
	wasteland: 'Wasteland',
	ocean: 'Water',
	city: 'City'
};

/** RESOLVE Ecoregions biome numbers (see scripts/arc-base/biome.py) to our families. */
export const RESOLVE_BIOME: (Biome | null)[] = [
	null,
	'jungle', // 1 tropical moist broadleaf
	'woodland', // 2 tropical dry broadleaf
	'forest', // 3 tropical conifer
	'forest', // 4 temperate broadleaf and mixed
	'forest', // 5 temperate conifer
	'forest', // 6 boreal
	'grassland', // 7 tropical grassland and savanna
	'steppe', // 8 temperate grassland
	'marsh', // 9 flooded grassland
	'mountain', // 10 montane grassland
	'tundra', // 11 tundra
	'scrub', // 12 Mediterranean woodland and scrub
	'desert', // 13 desert and xeric scrub
	'marsh', // 14 mangroves
	'ice' // 15 rock and ice
];

/** The raster palette, indexed by RESOLVE class. */
export const RESOLVE_RGB: (RGB | null)[] = RESOLVE_BIOME.map((b) => (b ? BIOME_RGB[b] : null));

export const rgbCss = (b: Biome) => `rgb(${BIOME_RGB[b].join(' ')})`;
