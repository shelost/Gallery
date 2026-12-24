import type { Portrait } from './index';

// Japanese paintings and woodblock prints of each figure, from Wikimedia Commons.
const P = '/arc/portraits/japanese/';
const eitaku = 'Kobayashi Eitaku, Izanagi and Izanami Creating the Japanese Islands (detail), c. 1885, Museum of Fine Arts, Boston; via Wikimedia Commons';

export const portraits: Record<string, Portrait> = {
	izanagi: {
		src: P + 'izanagi.webp',
		alt: 'Izanagi, wild-haired, stirring the sea with the jewelled spear from the clouds',
		credit: eitaku,
		licence: 'Public domain'
	},
	izanami: {
		src: P + 'izanami.webp',
		alt: 'Izanami in pale robes, standing in the clouds beside Izanagi',
		credit: eitaku,
		licence: 'Public domain'
	},
	amaterasu: {
		src: P + 'amaterasu.webp',
		alt: 'Woodblock print of Amaterasu stepping out of the rock cave in a burst of rays',
		credit: 'Utagawa Kunisada (Toyokuni III), The Origin of Iwato Kagura (detail), 1856, woodblock triptych; via Wikimedia Commons',
		licence: 'Public domain'
	},
	susanoo: {
		src: P + 'susanoo.webp',
		alt: 'Woodblock print of a bearded Susanoo bending over Kushinada-hime',
		credit: 'Toyohara Chikanobu, Susanoo rescues Kushinada-hime from the dragon (detail), 1886, San Diego Museum of Art; via Wikimedia Commons',
		licence: 'Public domain'
	},
	okuninushi: {
		src: P + 'okuninushi.webp',
		alt: 'Line drawing of young Ōkuninushi crouching in a burning field as a mouse shows him a hiding hole',
		credit: 'Unknown artist, Ōnamuji (Ōkuninushi) and the mouse, from Shōnen rekishi monogatari, vol. 1, 1923; via Wikimedia Commons',
		licence: 'Public domain'
	},
	jimmu: {
		src: P + 'jimmu.webp',
		alt: 'Emperor Jimmu with a bow, a golden kite settling on its tip',
		credit: 'Emperor Jimmu, after Tsukioka Yoshitoshi, cover of Japan’s first census report, 1920, Museum of Fine Arts, Boston; via Wikimedia Commons',
		licence: 'Public domain'
	}
};
