/**
 * The known world as each universe tells it: an old map or picture of the
 * cosmos from the tradition itself, or, for modern stories whose own maps are
 * copyrighted, a plain diagram drawn for this page. One file per universe,
 * named by its id, exporting `world`.
 */
export interface WorldImage {
	src: string;
	alt: string;
	credit: string;
	/** Defaults to public domain. */
	licence?: string;
	/** When the picture was made, in plain words: 'c. 1300', '1847'. */
	made: string;
}

/** A diagram on a 100 by 62 board: places, the routes between them, and wide areas. */
export interface WorldDiagram {
	places: { id: string; name: string; x: number; y: number; /** 1 = the centre of things */ weight?: 1 | 2 | 3; gloss?: string }[];
	links?: { a: string; b: string; label?: string; dashed?: boolean }[];
	areas?: { name: string; x: number; y: number; rx: number; ry: number }[];
	/** Concentric worlds (a cosmos of rings): names from the centre out. */
	rings?: string[];
	/** Stacked worlds (a cosmos of layers): names from the top down. */
	layers?: string[];
}

/** What kind of place a map marks. Each kind has its own small shape. */
export type PlaceKind =
	| 'capital' // seat of a king or realm
	| 'city' // a large town
	| 'town'
	| 'village'
	| 'fortress' // a castle, fort, tower or walled stronghold
	| 'port' // a harbour, haven or landing
	| 'holy' // temple, shrine, sacred mountain or grove
	| 'ruin' // a place already ruined in the story's time
	| 'battle'
	| 'nature' // a single natural landmark: a peak, cave, spring, waterfall, rock
	| 'realm' // a kingdom or land named at a point
	| 'site' // anything else that matters in the story
	| 'planet' // for space maps
	| 'station'; // a space station or ship base

/** Soft fills for the land, each a plain colour family. Deserts are never gold: gold belongs to the Bible. */
export type Biome =
	| 'forest'
	| 'woodland'
	| 'jungle'
	| 'grassland'
	| 'steppe'
	| 'farmland'
	| 'scrub'
	| 'desert'
	| 'marsh'
	| 'tundra'
	| 'ice'
	| 'mountain'
	| 'volcanic'
	| 'wasteland'
	| 'ocean'
	| 'city';

/** A point: [lon, lat] on a geo map, [x, y] on a drawn map's 100 by 62 board. */
export type Pt = [number, number];

/**
 * The land and water a map is drawn on. Every list is optional; most labels
 * carry a rank so the map can show the big ones first and the rest on zoom.
 */
/**
 * A journey in story order. `points` is the line; `stops` are the numbered
 * halts along it, first to last. A story may have several journeys: each gets
 * its own colour and a switch.
 */
export interface Journey {
	name: string;
	points: Pt[];
	note?: string;
	dashed?: boolean;
	/** The halts in the order the story reaches them. */
	stops?: {
		name: string;
		at: Pt;
		/** The matching moment on the story's timeline. */
		t?: number;
		note?: string;
		/** real: a real place; invented: the story's own; guess: a real place someone has identified it with. */
		is?: 'real' | 'invented' | 'guess';
		src?: string;
	}[];
	/** A historical route shown beside the story's (Xuanzang's real road beside the novel's). */
	history?: boolean;
	/** Where scholars disagree: one plain line saying this is one reading. */
	reading?: string;
}

export interface Features {
	/** Areas of forest, desert, marsh and so on, as closed outlines. */
	biomes?: { kind: Biome; points: Pt[]; name?: string; rank?: 1 | 2 | 3 }[];
	/** Labels for seas, gulfs, straits, lakes and rivers, set at a point (and an optional angle in degrees). */
	water?: { name: string; kind: 'ocean' | 'sea' | 'gulf' | 'bay' | 'strait' | 'lake' | 'river'; at: Pt; angle?: number; rank?: 1 | 2 | 3 }[];
	/** River lines. On a geo map Natural Earth's rivers are drawn already: add only rivers it lacks, or the story's own courses. */
	rivers?: { name?: string; points: Pt[]; rank?: 1 | 2 | 3 }[];
	/** Lakes and inland seas as closed outlines (drawn maps, or lakes that have since changed). */
	lakes?: { name?: string; points: Pt[] }[];
	/** Mountain ranges and hills as a ridge line along their spine. */
	ranges?: { name: string; points: Pt[]; rank?: 1 | 2 | 3; hills?: boolean }[];
	/** Roads, walls, borders and space lanes. */
	lines?: { name?: string; kind: 'road' | 'wall' | 'border' | 'lane'; points: Pt[]; rank?: 1 | 2 | 3 }[];
}

/** One named place on a story's map. */
export interface Place {
	name: string;
	kind: PlaceKind;
	/** One plain line: what happens here in the story. */
	note: string;
	/** The `t` of the matching moment on the story's own timeline, if there is one. */
	t?: number;
	/** Its location is traditional, disputed or unknown. */
	uncertain?: boolean;
	/** 1 = always labelled; 2 = labelled when there is room; 3 = labelled only when zoomed in. */
	rank?: 1 | 2 | 3;
	/** Where the position (and the story detail) was checked: a short name or a URL. */
	src?: string;
	/** For a planet on a space map: what it is like. */
	terrain?: Biome;
	/** For a peak (kind 'nature' or 'holy') on a geo map: its height in metres, where known. Shown beside its name. */
	height?: number;
}

/**
 * A map on real geography, framed on the part of the world the story is
 * about. `box` is [west, south, east, north] in degrees.
 */
export interface GeoMap {
	box: [number, number, number, number];
	places: (Place & { lon: number; lat: number })[];
	/** Journeys and routes, as lists of [lon, lat]. */
	routes?: Journey[];
	/** Wide regions: kingdoms, peoples, seas, each as a label at a point. */
	regions?: { name: string; lon: number; lat: number }[];
	/** A far place the story truly goes to, drawn as a small inset: the place's name and a box round it. */
	insets?: { name: string; box: [number, number, number, number] }[];
	features?: Features;
	/** Where the map differs from today's coasts, rivers or towns, one plain line saying so. */
	period?: string;
	/** Where the place positions come from, shown under the map (for sources that ask for credit). */
	credit?: string;
}

/**
 * A map of an invented world on a 100 by 62 board, drawn from scratch from
 * what the stories say about where places lie. Places with no fixed
 * position are grouped, not guessed.
 */
export interface DrawnMap {
	places: (Place & { x: number; y: number })[];
	routes?: Journey[];
	regions?: { name: string; x: number; y: number }[];
	/** Coastlines or borders as closed outlines on the board, drawn faintly. */
	shapes?: { name: string; points: [number, number][]; water?: boolean }[];
	features?: Features;
	/** A space map: the board is a galaxy or a cosmos, not land and sea. */
	space?: boolean;
}

export interface World {
	title: string;
	/** One or two plain sentences: what the picture shows and how the tellers saw their world. */
	caption: string;
	/** A historical picture of the world or cosmos, shown beside the map. */
	image?: WorldImage;
	/** A map on real geography, for stories set in the real world. */
	geo?: GeoMap;
	/** A map drawn from scratch, for invented worlds. */
	drawn?: DrawnMap;
	/**
	 * Earlier (or later) ages of the same world, each with its own drawn map,
	 * for a switcher. `from` and `to` are on the story's own timeline (`t`).
	 * `drawn` stays the main map.
	 */
	ages?: { name: string; from?: number; to?: number; caption?: string; map?: DrawnMap; geo?: GeoMap }[];
	/** A plain diagram, for cosmic worlds (rings or layers) where a map would mislead. */
	diagram?: WorldDiagram;
}

// Each world is its own chunk, fetched when a page needs it: the universe
// view loads one, the worlds grid loads each tile's as it nears the screen.
const files = import.meta.glob<{ world: World }>(['./*.ts', '!./index.ts']);
const ids = Object.keys(files).map((path) => path.slice(2, -3));

/** Every universe id that has a world file. */
export const WORLD_IDS: ReadonlySet<string> = new Set(ids);

const loaded = new Map<string, World>();
const pending = new Map<string, Promise<World | undefined>>();

/** The world for a universe, if it has one (cached). */
export function loadWorld(id: string): Promise<World | undefined> {
	const have = loaded.get(id);
	if (have) return Promise.resolve(have);
	let p = pending.get(id);
	if (!p) {
		const f = files[`./${id}.ts`];
		p = f
			? f().then((m) => {
					loaded.set(id, m.world);
					return m.world;
				})
			: Promise.resolve(undefined);
		pending.set(id, p);
	}
	return p;
}

/** A world already loaded, without waiting. */
export const peekWorld = (id: string) => loaded.get(id);
