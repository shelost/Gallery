import type { Universe, Status } from './types';
import { starwars } from './universes/starwars';
import { mcu } from './universes/mcu';
import { tolkien } from './universes/tolkien';
import { narnia } from './universes/narnia';
import { ovid } from './universes/ovid';
import { bible } from './universes/bible';
import { naruto } from './universes/naruto';
import { greek } from './universes/greek';
import { mahabharata } from './universes/mahabharata';
import { onepiece } from './universes/onepiece';
import { norse } from './universes/norse';
import { dragonball } from './universes/dragonball';
import { samhan } from './universes/samhan';

/** Ordered roughly by when each began to be told. */
export const UNIVERSES: Universe[] = [greek, norse, bible, mahabharata, samhan, ovid, tolkien, narnia, starwars, naruto, onepiece, dragonball, mcu];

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
