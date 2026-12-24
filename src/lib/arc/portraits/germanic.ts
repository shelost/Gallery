import type { Portrait } from './index';

// Medieval manuscripts and later art of each hero, from Wikimedia Commons.
const P = '/arc/portraits/germanic/';

export const portraits: Record<string, Portrait> = {
	beowulf: {
		src: P + 'beowulf.webp',
		alt: 'Beowulf in a helmet, sword drawn, shielding himself from the dragon’s fire',
		credit: 'J. R. Skelton, Beowulf and the dragon (detail), 1908, from H. E. Marshall, Stories of Beowulf; via Wikimedia Commons',
		licence: 'Public domain'
	},
	siegfried: {
		src: P + 'siegfried.webp',
		alt: 'Manuscript drawing of Siegfried in mail with a dragon crest on his helmet, sword in hand',
		credit: 'Workshop of 1418 (Alsace), Siegfried duels Dietrich in the Rosengarten, c. 1420, Heidelberg University Library, Cod. Pal. germ. 359; via Wikimedia Commons',
		licence: 'Public domain'
	},
	kriemhild: {
		src: P + 'kriemhild.webp',
		alt: 'Drawing of Kriemhild, curly-haired, raising her arm in fury',
		credit: 'Henry Fuseli, Kriemhild shows Gunther the Nibelung ring in prison (detail), 1807; photo The Yorck Project, via Wikimedia Commons',
		licence: 'Public domain'
	},
	hagen: {
		src: P + 'hagen.webp',
		alt: 'Manuscript painting of bearded Hagen holding a bow, standing over the fallen Siegfried',
		credit: 'Hundeshagen Codex of the Nibelungenlied, Siegfried’s death (detail: Hagen), c. 1440, Staatsbibliothek zu Berlin, Ms. germ. fol. 855; via Wikimedia Commons',
		licence: 'Public domain',
		spoiler: true
	},
	dietrich: {
		src: P + 'dietrich.webp',
		alt: 'Bronze statue of Theodoric (Dietrich of Bern) in full plate armour and a visored helmet',
		credit: 'Peter Vischer the Elder, Theodoric the Great, bronze, 1512–13, tomb of Maximilian I, Hofkirche, Innsbruck; photo James Steakley, via Wikimedia Commons',
		licence: 'CC BY-SA 3.0'
	},
	hildebrand: {
		src: P + 'hildebrand.webp',
		alt: 'Manuscript drawing of the old, bearded Hildebrand in mail beside Dietrich, a dragon breathing on them',
		credit: 'Workshop of Diebolt Lauber, Dietrich and Hildebrand fight dragons, Virginal, Hagenau 1444–48, Heidelberg University Library, Cod. Pal. germ. 324, fol. 43r; via Wikimedia Commons',
		licence: 'CC BY-SA 3.0'
	}
};
