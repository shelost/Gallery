import type { Portrait } from './index';

// Small pictures by Eiichiro Oda and from the anime, as English Wikipedia uses
// them; Nami is an openly licensed frame from Bandai Namco. Wikipedia has no
// picture of Ace or Law alone, so they are left out.
const P = '/arc/portraits/onepiece/';

export const portraits: Record<string, Portrait> = {
	luffy: {
		src: P + 'luffy.webp',
		alt: 'Oda’s drawing of Luffy in his straw hat and red shirt, laughing, fist raised',
		credit: 'Eiichiro Oda, One Piece manga art; via the English Wikipedia article Monkey D. Luffy (non-free file)',
		licence: '© Eiichiro Oda / Shueisha',
		copyrighted: true
	},
	zoro: {
		src: P + 'zoro.webp',
		alt: 'Oda’s drawing of Zoro, green-haired, grinning, with his swords',
		credit: 'Eiichiro Oda, One Piece manga art; via the English Wikipedia article Roronoa Zoro (non-free file)',
		licence: '© Eiichiro Oda / Shueisha',
		copyrighted: true
	},
	nami: {
		src: P + 'nami.webp',
		alt: 'Nami with long orange hair, from the game One Piece Odyssey',
		credit: 'Bandai Namco Entertainment, One Piece Odyssey trailer (YouTube); via Wikimedia Commons',
		licence: 'CC BY 4.0'
	},
	robin: {
		src: P + 'robin.webp',
		alt: 'Robin from the anime, in a purple cowboy hat, hand to her cheek',
		credit: 'One Piece anime (Toei Animation); via the English Wikipedia article Nico Robin (non-free file)',
		licence: '© Eiichiro Oda / Shueisha, Toei Animation',
		copyrighted: true
	}
};
