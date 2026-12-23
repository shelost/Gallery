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
	/** The `t` this picture illustrates. */
	t: number;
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
	mark: 'orbits' | 'hex' | 'rings' | 'frost' | 'spiral' | 'rays' | 'whirl' | 'meander' | 'wheel';
	ages: Age[];
	sagas: Saga[];
	works: Work[];
	characters: Character[];
	beats: BeatTag[];
	/** Where this universe does not fit the shared shape, in plain words. */
	misfit: string;
	pictures?: Picture[];
	sources: Record<string, Source>;
}

export interface Beat {
	id: string;
	name: string;
	scope: 'world' | 'hero';
	gloss: string;
}
