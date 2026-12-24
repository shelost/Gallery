import type { Universe, Status } from './types';
import { starwars } from './universes/starwars';
import { mcu } from './universes/mcu';
import { tolkien } from './universes/tolkien';
import { narnia } from './universes/narnia';
import { bible } from './universes/bible';
import { naruto } from './universes/naruto';
import { bone } from './universes/bone';
import { greek } from './universes/greek';
import { mahabharata } from './universes/mahabharata';
import { onepiece } from './universes/onepiece';
import { norse } from './universes/norse';
import { dragonball } from './universes/dragonball';
import { samhan } from './universes/samhan';
import { chinese } from './universes/chinese';
import { germanic } from './universes/germanic';
import { japanese } from './universes/japanese';
import { harrypotter } from './universes/harrypotter';
import { egyptian } from './universes/egyptian';
import { arthurian } from './universes/arthurian';
import { avatar } from './universes/avatar';
import { shahnameh } from './universes/shahnameh';
import { kebranagast } from './universes/kebranagast';
import { mwindo } from './universes/mwindo';
import { yoruba } from './universes/yoruba';
import { aztec } from './universes/aztec';
import { inca } from './universes/inca';
import { sundiata } from './universes/sundiata';

/** What kind of story each universe is. The Bible stands in a category of its own. */
export type Category = 'myth' | 'bible' | 'legend' | 'literature' | 'modern';

export const CATEGORIES: { id: Category; name: string; gloss: string }[] = [
	{ id: 'myth', name: 'Myth', gloss: 'The gods and the making of a world, told by a whole people.' },
	{ id: 'bible', name: 'The Bible', gloss: 'Scripture, read here as scripture and literature.' },
	{ id: 'legend', name: 'Legend and epic', gloss: 'Heroes, kings and their wars, half in history.' },
	{ id: 'literature', name: 'Literature', gloss: 'A world made in books by one author.' },
	{ id: 'modern', name: 'Screen and manga', gloss: 'Worlds made for film, television and manga.' }
];

export const CATEGORY: Record<string, Category> = {
	egyptian: 'myth',
	greek: 'myth',
	norse: 'myth',
	chinese: 'myth',
	japanese: 'myth',
	yoruba: 'myth',
	aztec: 'myth',
	inca: 'myth',
	bible: 'bible',
	mahabharata: 'legend',
	germanic: 'legend',
	shahnameh: 'legend',
	kebranagast: 'legend',
	mwindo: 'legend',
	sundiata: 'legend',
	arthurian: 'legend',
	samhan: 'legend',
	tolkien: 'literature',
	narnia: 'literature',
	harrypotter: 'literature',
	starwars: 'modern',
	avatar: 'modern',
	naruto: 'modern',
	bone: 'modern',
	onepiece: 'modern',
	dragonball: 'modern',
	mcu: 'modern'
};

/** Short names for tight spots (map labels, bubbles). Myths drop the word
 * "mythology" and show a small mark instead; see `isMyth`. */
const SHORT: Record<string, string> = {
	mcu: 'Marvel',
	narnia: 'Narnia',
	avatar: 'Avatar',
	arthurian: 'Arthurian'
};
export function shortName(un: { id: string; name: string }): string {
	return SHORT[un.id] ?? un.name.replace(/ mythology$/, '').replace(/^The /, '');
}
export const isMyth = (id: string) => CATEGORY[id] === 'myth';

export const categoryOf = (id: string) => CATEGORIES.find((c) => c.id === CATEGORY[id])!;

/**
 * Gold is kept for the Bible alone. Universes whose own colour sat in the
 * golds are moved off it here, so the universe files can stay as they are.
 */
const RECOLOUR: Record<string, Partial<Universe['palette']>> = {
	bible: { hue: '#e3b54a', glow: '#fff1c2' },
	egyptian: { hue: '#5fae86' },
	germanic: { hue: '#a3876c' },
	onepiece: { hue: '#d86a4f' },
	shahnameh: { glow: '#7fd6cf' },
	yoruba: { hue: '#4f63c8', glow: '#ffb38a' },
	aztec: { hue: '#c44fb0' },
	inca: { hue: '#b8506e' },
	kebranagast: { hue: '#4f8f4a', glow: '#c7e3a3' },
	mwindo: { hue: '#9c4a2e' }
};

/** Grouped by kind, and within each kind roughly by when it began to be told. */
export const UNIVERSES: Universe[] = [egyptian, greek, norse, chinese, japanese, yoruba, aztec, inca, bible, mahabharata, germanic, kebranagast, shahnameh, arthurian, sundiata, mwindo, samhan, tolkien, narnia, harrypotter, starwars, bone, avatar, naruto, onepiece, dragonball, mcu];

for (const u of UNIVERSES) Object.assign(u.palette, RECOLOUR[u.id] ?? {});
export { GOLD_ID } from './era';

export const STATUS: Record<Status, { name: string; gloss: string }> = {
	canon: { name: 'Canon', gloss: 'The author\u2019s text or the rights-holder\u2019s current canon.' },
	legends: { name: 'Legends', gloss: 'Set aside by the current canon (Star Wars Legends).' },
	adaptation: { name: 'Adaptation', gloss: 'A film, series or translation retelling the written canon.' },
	estimate: { name: 'Estimate', gloss: 'A scholar\u2019s or reference work\u2019s reconstruction.' },
	reading: { name: 'Our reading', gloss: 'This page\u2019s interpretation: fortune lines and beat tags.' },
	scripture: { name: 'Scripture', gloss: 'Sacred text, read here as scripture and literature.' }
};

export const KIND_NAME: Record<string, string> = {
	film: 'Film',
	series: 'Series',
	book: 'Book',
	comic: 'Manga or comic',
	game: 'Game',
	poem: 'Poem',
	play: 'Play',
	scripture: 'Book of the Bible'
};
