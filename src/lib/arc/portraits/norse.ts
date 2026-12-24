import type { Portrait } from './index';

// Art of each figure, from Wikimedia Commons.
const P = '/arc/portraits/norse/';

export const portraits: Record<string, Portrait> = {
	odin: {
		src: P + 'odin.webp',
		alt: 'Odin as a grey-bearded wanderer in a wide hat, holding a staff',
		credit: 'Georg von Rosen, Odin the Wanderer (Oden som vandringsman), 1886, for the 1893 Swedish Poetic Edda; via Wikimedia Commons',
		licence: 'Public domain'
	},
	thor: {
		src: P + 'thor.webp',
		alt: 'Red-haired Thor raising his hammer in a storm of lightning',
		credit: 'Mårten Eskil Winge, Thor’s Fight with the Giants (detail), 1872, Nationalmuseum, Stockholm; via Wikimedia Commons',
		licence: 'Public domain'
	},
	loki: {
		src: P + 'loki.webp',
		alt: 'Loki in a red cap and long yellow hair, grinning, with the fishing net he invented',
		credit: 'Loki with his net, Icelandic manuscript SÁM 66, 18th century, Árni Magnússon Institute, Reykjavík; via Wikimedia Commons',
		licence: 'Public domain'
	},
	baldr: {
		src: P + 'baldr.webp',
		alt: 'Engraving of a bearded Baldr in a halo of light, holding a spear and flowers',
		credit: 'Johannes Gehrts (engraved by E. Ade), Baldur, 1888, from Felix and Therese Dahn, Walhall; via Wikimedia Commons',
		licence: 'Public domain'
	},
	freyja: {
		src: P + 'freyja.webp',
		alt: 'Red-haired Freyja in a white gown, touching the necklace Brísingamen',
		credit: 'James Doyle Penrose, Freyja and the Necklace, 1890; via Wikimedia Commons',
		licence: 'Public domain'
	},
	sigurd: {
		src: P + 'sigurd.webp',
		alt: 'Wood carving of Sigurd in a pointed helmet, sucking his burnt thumb',
		credit: 'Portal of Hylestad stave church (detail: Sigurd tastes the dragon’s heart), late 12th century, Museum of Cultural History, Oslo; photo Marieke Kuijjer, via Wikimedia Commons',
		licence: 'CC BY-SA 2.0'
	}
};
