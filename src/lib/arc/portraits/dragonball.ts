import type { Portrait } from './index';

// Small pictures by Akira Toriyama, as English Wikipedia uses them.
const P = '/arc/portraits/dragonball/';

export const portraits: Record<string, Portrait> = {
	goku: {
		src: P + 'goku.webp',
		alt: 'Toriyama’s drawing of adult Goku in his orange gi, grinning',
		credit: 'Akira Toriyama, Dragon Ball manga art; via the English Wikipedia article Goku (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	},
	vegeta: {
		src: P + 'vegeta.webp',
		alt: 'Toriyama’s manga panel of Vegeta in Saiyan armour, hand to his brow',
		credit: 'Akira Toriyama, Dragon Ball chapter 228, Weekly Shōnen Jump, 1989; via the English Wikipedia article Vegeta (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	},
	piccolo: {
		src: P + 'piccolo.webp',
		alt: 'Toriyama’s drawing of Piccolo, green-skinned, in turban and white cape',
		credit: 'Akira Toriyama, popularity-poll art, Weekly Shōnen Jump, 1993; via the English Wikipedia article Piccolo (Dragon Ball) (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	},
	gohan: {
		src: P + 'gohan.webp',
		alt: 'Toriyama’s colour drawing of adult Gohan in an orange gi',
		credit: 'Akira Toriyama, illustration of adult Gohan; via the English Wikipedia article Gohan (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	},
	bulma: {
		src: P + 'bulma.webp',
		alt: 'Toriyama’s drawing of young Bulma in a cap and BULMA shirt, with a bicycle',
		credit: 'Akira Toriyama, sketch of Bulma; via the English Wikipedia article Bulma (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	},
	frieza: {
		src: P + 'frieza.webp',
		alt: 'Toriyama’s drawing of Frieza, white and purple, with stripes of colour behind',
		credit: 'Akira Toriyama, title page of Dragon Ball chapter 305, Weekly Shōnen Jump, 1991; via the English Wikipedia article Frieza (non-free file)',
		licence: '© Bird Studio / Shueisha',
		copyrighted: true
	}
};
