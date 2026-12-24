import type { Portrait } from './index';

// Victorian and Edwardian paintings and book illustrations of each figure, from Wikimedia Commons.
const P = '/arc/portraits/arthurian/';
const pyle = (title: string) =>
	`Howard Pyle, ${title}, from The Story of King Arthur and His Knights, 1903; via Wikimedia Commons`;

export const portraits: Record<string, Portrait> = {
	arthur: {
		src: P + 'arthur.webp',
		alt: 'Young Arthur in mail and plate armour, raising a crown above his head',
		credit: 'Charles Ernest Butler, King Arthur (detail), 1903; via Wikimedia Commons',
		licence: 'Public domain'
	},
	merlin: {
		src: P + 'merlin.webp',
		alt: 'Pen drawing of Merlin, long-bearded, reading a great book',
		credit: pyle('The Enchanter Merlin (detail)'),
		licence: 'Public domain'
	},
	guinevere: {
		src: P + 'guinevere.webp',
		alt: 'Pen drawing of Guinevere with long dark hair and a circlet of flowers',
		credit: pyle('The Lady Guinevere (detail)'),
		licence: 'Public domain'
	},
	lancelot: {
		src: P + 'lancelot.webp',
		alt: 'Dark-bearded Lancelot in a red cloak beside Guinevere under the trees',
		credit: 'James Archer, Sir Launcelot and Queen Guinevere (detail), 19th century; via Wikimedia Commons',
		licence: 'Public domain'
	},
	gawain: {
		src: P + 'gawain.webp',
		alt: 'Pen drawing of Gawain with a griffin crest, holding his helm and shield',
		credit: pyle('Sir Gawaine the Son of Lot, King of Orkney (detail)'),
		licence: 'Public domain'
	},
	mordred: {
		src: P + 'mordred.webp',
		alt: 'Drawing of Mordred in a dark winged helm, leaning on his sword over the fallen at Camlann',
		credit: 'Henry Justice Ford, Sir Mordred (detail), c. 1902, from Andrew Lang, The Book of Romance; via Wikimedia Commons',
		licence: 'Public domain',
		spoiler: true
	}
};
