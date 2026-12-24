import type { Portrait } from './index';

// Indian paintings and illustrations of each figure, from Wikimedia Commons.
const P = '/arc/portraits/mahabharata/';

export const portraits: Record<string, Portrait> = {
	bhishma: {
		src: P + 'bhishma.webp',
		alt: 'Young Devavrata, long-haired, raising his hand to swear his vow of celibacy',
		credit: 'Raja Ravi Varma, Bhishma’s Oath (detail), c. 1890s; via Wikimedia Commons',
		licence: 'Public domain'
	},
	karna: {
		src: P + 'karna.webp',
		alt: 'Karna, his arm bleeding, handing his cut-away armour to an old beggar',
		credit: 'Bamapada Banerjee, Karna gives away his armour (kavacha) (detail), c. 1900; via Wikimedia Commons',
		licence: 'Public domain'
	},
	arjuna: {
		src: P + 'arjuna.webp',
		alt: 'Bearded Arjuna in an orange shawl embracing Subhadra',
		credit: 'Raja Ravi Varma, Arjuna and Subhadra (detail), 1890; via Wikimedia Commons',
		licence: 'Public domain'
	},
	yudhishthira: {
		src: P + 'yudhishthira.webp',
		alt: 'Yudhishthira in a white dhoti, his dog beside him, before Indra’s chariot',
		credit: 'Yudhishthira and his dog ascend to heaven (detail), illustration from the Gita Press Mahabharata, c. 1950; via Wikimedia Commons',
		licence: 'Public domain',
		spoiler: true
	},
	draupadi: {
		src: P + 'draupadi.webp',
		alt: 'Draupadi in a red sari and jewels, her hair seized, clutching her robe',
		credit: 'Raja Ravi Varma, Draupadi (detail of the dicing-hall scene), c. 1888–90; via Wikimedia Commons',
		licence: 'Public domain'
	}
};
