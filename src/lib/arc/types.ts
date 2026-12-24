/*
 * The shared format for /arc.
 *
 * Every universe is a band of in-world time. `t` is the universe's own clock:
 * a year in its own calendar (Star Wars BBY/ABY as negative/positive, Narnian
 * years, Naruto years counted from Naruto's birth) or, where the text gives
 * order and not dates (Ovid, much of the Bible), a plain position in the
 * story. `timeKind` says which, and the page never prints a year for an
 * `order` universe.
 *
 * Every placement carries a `status` and a `src` (a key into the universe's
 * `sources`), so the page can say how sure it is.
 */

export type Status =
	| 'canon' // the rights-holder's current canon, or the author's published text
	| 'legends' // Star Wars Legends and other material the canon has set aside
	| 'adaptation' // a film or series retelling of a written canon
	| 'estimate' // a scholar's or reference work's reconstruction
	| 'reading' // this page's own reading: fortune lines, beat tags
	| 'scripture'; // the Bible, as scripture and literature

export type TimeKind = 'years' | 'order';

export type WorkKind = 'film' | 'series' | 'book' | 'comic' | 'game' | 'poem' | 'play' | 'scripture';

export interface Source {
	label: string;
	url?: string;
}

export interface Age {
	id: string;
	name: string;
	start: number;
	end: number;
	/** How the range reads in the universe's own terms, e.g. "TA 1–3021" or "Gen 1–11". */
	span: string;
	status: Status;
	src: string;
	note?: string;
	/** One of the eras the story is best known for: drawn stronger. */
	key?: boolean;
	/**
	 * Fiction only. true: a book, film, series or game actually shows this
	 * era. false: it exists only as backstory, told in passing or in a
	 * guidebook. Leave unset for myth and scripture, where the text is all
	 * there is.
	 */
	depicted?: boolean;
}

export interface Saga {
	id: string;
	name: string;
	start: number;
	end: number;
	status: Status;
	src: string;
}

export interface Work {
	id: string;
	title: string;
	kind: WorkKind;
	/** In-world span the work covers. */
	start: number;
	end: number;
	/** Year of first release or publication (negative = BC). */
	released: number;
	/** Shown instead of `released` when the date is a range or a guess. */
	releasedLabel?: string;
	/** Set when the release date itself is uncertain, e.g. a scholar's estimate of when a book was written. */
	releasedStatus?: Status;
	saga?: string;
	status: Status;
	src: string;
	note?: string;
}

export interface ArcPoint {
	t: number;
	/** -1 (lowest ebb) to 1 (height of fortune). This page's own reading. */
	f: number;
	label: string;
	/** Points sharing a `meet` key are the same moment seen by several characters. */
	meet?: string;
	/** A turning point: drawn larger. */
	turn?: boolean;
}

export interface Character {
	id: string;
	name: string;
	/** The name on the line's end label, when the first word of `name` is a family name (Monkey D. Luffy). */
	short?: string;
	/** Unused by the page, which draws characters in validated chart slots by order. */
	color?: string;
	blurb: string;
	points: ArcPoint[];
}

export interface BeatTag {
	beat: string;
	t: number;
	label: string;
	/** Whose beat it is, when it belongs to a character and not the whole world. */
	who?: string;
	status: Status;
}

export interface Picture {
	src: string;
	title: string;
	credit: string;
	/** Its licence, shown with the credit. Defaults to public domain. */
	licence?: string;
	/**
	 * What the picture is to the story: art of the story or its culture ('art'),
	 * a real place it was filmed or modelled on ('place'), or work it drew on or
	 * that looks like it ('influence'). Captions say so. Defaults to 'art'.
	 */
	kind?: 'art' | 'place' | 'influence';
	/** Plain words of description for screen readers, when the title is not enough. */
	alt?: string;
	/** The `t` this picture illustrates. */
	t: number;
}

/** A named idea, with a plain gloss and where it comes from. */
export interface Concept {
	name: string;
	gloss: string;
	src?: string;
}

/** The person behind a story, with a portrait where a free one exists. */
export interface Author {
	name: string;
	/** One short line: "Author of the novels", "Traditional author", "Compiler". */
	role: string;
	/** Portrait under static/, or unset when there is no free likeness. */
	src?: string;
	alt?: string;
	credit?: string;
	/** The picture is a later imagining, not a likeness made from life. */
	imagined?: boolean;
	/** No author is known; `src` then shows the oldest text instead. */
	unknown?: boolean;
}

/** One person in a family tree. */
export interface Kin {
	id: string;
	name: string;
	/** Ids of the parents this page follows. */
	parents?: string[];
	/** Another telling's parents, shown as a variant. */
	alt?: { parents: string[]; who: string };
	/** Ids of partners, drawn as a link between them. */
	partners?: string[];
	/** A character id in this universe, when the person also has a fortune line. */
	character?: string;
}

/** What moves the world in this story. */
export interface Forces {
	/** The power or energy that runs through the world (the Force, chakra), or null. */
	energy: Concept | null;
	/** Said plainly when there is no such energy. */
	noEnergy?: string;
	/** The god or god-like figure (Aslan, Eru), or null. */
	divine: Concept | null;
	/** Said plainly when there is no such figure. */
	noDivine?: string;
	/** Two to four other ideas the story turns on (the Ring, dharma, fate). */
	concepts: Concept[];
}

export interface Universe {
	id: string;
	name: string;
	/** One line under the name. */
	kicker: string;
	/** What kind of thing this is. The Bible is scripture and literature, not fiction. */
	nature: string;
	timeKind: TimeKind;
	/** How to print a `t` (years universes only). */
	fmt?: (t: number) => string;
	palette: { hue: string; deep: string; glow: string };
	mark: 'orbits' | 'hex' | 'rings' | 'frost' | 'spiral' | 'rays' | 'whirl' | 'meander' | 'wheel' | 'roots' | 'swell' | 'stars' | 'trine' | 'cloud' | 'gate' | 'interlace' | 'candles' | 'quarters' | 'blade' | 'horizon' | 'steps' | 'knots' | 'cowrie' | 'bow' | 'stele' | 'drum' | 'plume' | 'leafmark';
	ages: Age[];
	sagas: Saga[];
	works: Work[];
	characters: Character[];
	beats: BeatTag[];
	/** Where this universe does not fit the shared shape, in plain words. */
	misfit: string;
	forces: Forces;
	pictures?: Picture[];
	/** A heading for the pictures: the series or place they come from. */
	picturesTitle?: string;
	/** One large picture that gives the story's look and mood at a glance. */
	cover?: Picture;
	/** A family tree of the people the story turns on: gods, a house, a bloodline. */
	lineage?: { title: string; people: Kin[] };
	/** The story ends where it began, or turns in a cycle (Ragnarök, the Avatar, the kalpas). */
	cyclic?: boolean;
	sources: Record<string, Source>;
}

export interface Beat {
	id: string;
	name: string;
	scope: 'world' | 'hero';
	gloss: string;
}
