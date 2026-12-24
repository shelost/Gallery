import type { Portrait } from './index';

// Old master paintings and sculpture of each figure, from Wikimedia Commons.
const P = '/arc/portraits/bible/';

export const portraits: Record<string, Portrait> = {
	joseph: {
		src: P + 'joseph.webp',
		alt: 'Young Joseph in a red cap, seated in the light of a prison window',
		credit: 'Gerbrand van den Eeckhout (pupil of Rembrandt), Joseph in Prison (detail), 17th century, National Library of Wales; via Wikimedia Commons',
		licence: 'Public domain'
	},
	moses: {
		src: P + 'moses.webp',
		alt: 'Bearded Moses raising the stone tablets of the law above his head',
		credit: 'Rembrandt, Moses with the Ten Commandments (detail), 1659, Gemäldegalerie, Berlin; via Wikimedia Commons',
		licence: 'Public domain'
	},
	david: {
		src: P + 'david.webp',
		alt: 'Marble head and shoulders of young David, looking to his left, sling over his shoulder',
		credit: 'Michelangelo, David (detail), marble, 1501–04, Galleria dell’Accademia, Florence; photo Jörg Bittner Unna, via Wikimedia Commons',
		licence: 'CC BY 3.0'
	},
	peter: {
		src: P + 'peter.webp',
		alt: 'Peter, white-bearded and wrapped in a cloak, lit by a candle as a servant girl questions him',
		credit: 'Rembrandt, The Denial of Saint Peter (detail), 1660, Rijksmuseum, Amsterdam; via Wikimedia Commons',
		licence: 'Public domain'
	}
};
