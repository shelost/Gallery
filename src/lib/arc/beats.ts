import type { Beat } from './types';

/*
 * The shared beats, in the order the "align" mode lines them up.
 *
 * This is finer than Campbell's monomyth and covers the world as well as the
 * hero: a cosmos is made, has a golden age, is betrayed, falls, waits, and is
 * restored or ended. The order is the one most of the universes here follow;
 * the page shows which universes break it and where.
 */
export const BEATS: Beat[] = [
	{ id: 'creation', name: 'Creation', scope: 'world', gloss: 'The world is sung, spoken or shaped out of nothing or chaos.' },
	{ id: 'golden-age', name: 'Golden age', scope: 'world', gloss: 'A first order of peace and plenty, remembered later as lost.' },
	{ id: 'hubris', name: 'Overreach', scope: 'world', gloss: 'A maker, people or power reaches past its limit.' },
	{ id: 'betrayal', name: 'First betrayal', scope: 'world', gloss: 'Trust is broken from inside: a theft, a lie, a turned servant.' },
	{ id: 'fall', name: 'Fall', scope: 'world', gloss: 'The order collapses: a flood, a purge, an expulsion, a sacked city.' },
	{ id: 'exile', name: 'Exile', scope: 'world', gloss: 'The people or the faithful are scattered and live in someone else\u2019s land.' },
	{ id: 'long-defeat', name: 'Long defeat', scope: 'world', gloss: 'A dark age or a tyranny that seems permanent.' },
	{ id: 'hidden-heir', name: 'Hidden heir', scope: 'hero', gloss: 'The one who will undo it grows up unknown, often an orphan.' },
	{ id: 'call', name: 'Call', scope: 'hero', gloss: 'A summons, a message, a stranger at the door.' },
	{ id: 'mentor', name: 'Mentor', scope: 'hero', gloss: 'An older guide who knows the old order.' },
	{ id: 'fellowship', name: 'Fellowship', scope: 'hero', gloss: 'A company forms around the task.' },
	{ id: 'temptation', name: 'Temptation', scope: 'hero', gloss: 'Power is offered on the wrong terms.' },
	{ id: 'mentor-death', name: 'Mentor\u2019s death', scope: 'hero', gloss: 'The guide is lost and the hero has to stand alone.' },
	{ id: 'descent', name: 'Descent', scope: 'hero', gloss: 'Into the underworld, the belly, the pit or the dark side.' },
	{ id: 'sacrifice', name: 'Sacrifice', scope: 'hero', gloss: 'Someone gives a life, or something like one, for the others.' },
	{ id: 'turn', name: 'Sudden turn', scope: 'world', gloss: 'Tolkien\u2019s eucatastrophe: the last-minute grace nobody earned.' },
	{ id: 'return', name: 'Return', scope: 'hero', gloss: 'The hero comes home changed, often to a home that has changed too.' },
	{ id: 'restoration', name: 'Restoration', scope: 'world', gloss: 'The rightful order is set back up: a king, a republic, a temple.' },
	{ id: 'fading', name: 'Fading', scope: 'world', gloss: 'The old magic, the gods or the elder people leave the world.' },
	{ id: 'next-generation', name: 'Next generation', scope: 'world', gloss: 'The children inherit the peace and its unfinished business.' },
	{ id: 'ending', name: 'Ending', scope: 'world', gloss: 'The last battle, the apotheosis or the new heaven: the band runs out.' }
];

export const BEAT_INDEX: Record<string, number> = Object.fromEntries(BEATS.map((b, i) => [b.id, i]));
export const BEAT_BY_ID: Record<string, Beat> = Object.fromEntries(BEATS.map((b) => [b.id, b]));
