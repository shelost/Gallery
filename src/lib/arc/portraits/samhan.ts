import type { Portrait } from './index';

// Heewon's own character art for Samhan, from the kingdom project (static/ch_*.png).
const P = '/arc/portraits/samhan/';
const credit = (who: string) => `Heewon Ahn, ${who}, character art for Samhan, made with an image generator, 2026`;

export const portraits: Record<string, Portrait> = {
	chunchu: {
		src: P + 'chunchu.webp',
		alt: 'Kim Chunchu, a young man with long black hair in a crimson robe',
		credit: credit('Kim Chunchu'),
		licence: 'All rights reserved'
	},
	yushin: {
		src: P + 'yushin.webp',
		alt: 'Kim Yushin, bearded, with a tied-back ponytail and blue lamellar armour',
		credit: credit('Kim Yushin'),
		licence: 'All rights reserved'
	},
	euija: {
		src: P + 'euija.webp',
		alt: 'King Euija of Baekje in a gold-trimmed red robe and dragon crown',
		credit: credit('King Euija'),
		licence: 'All rights reserved'
	},
	gesomun: {
		src: P + 'gesomun.webp',
		alt: 'Yeon Gesomun, scowling, in dark armour with several swords on his back',
		credit: credit('Yeon Gesomun'),
		licence: 'All rights reserved'
	},
	munhee: {
		src: P + 'munhee.webp',
		alt: 'Munhee, a young woman with a gold hairpiece, in a pink and blue hanbok',
		credit: credit('Munhee'),
		licence: 'All rights reserved'
	},
	munmu: {
		src: P + 'munmu.webp',
		alt: 'Bupmin, later King Munmu, smiling under a tall Silla gold crown',
		credit: credit('Bupmin (King Munmu)'),
		licence: 'All rights reserved'
	}
};
