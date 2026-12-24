import type { Portrait } from './index';

// Chinese paintings, prints and carvings of each figure, from Wikimedia Commons.
const P = '/arc/portraits/chinese/';

export const portraits: Record<string, Portrait> = {
	nuwa: {
		src: P + 'nuwa.webp',
		alt: 'Nüwa with her hair piled high, from a silk painting of Nüwa and Fuxi',
		credit: 'Fuxi and Nüwa (detail: Nüwa), painting on silk, mid-8th century (Tang), from the Astana tombs, Turpan, Xinjiang Uyghur Autonomous Region Museum; via Wikimedia Commons',
		licence: 'Public domain'
	},
	yi: {
		src: P + 'yi.webp',
		alt: 'Woodblock print of Yi drawing his great bow at the sky',
		credit: 'Xiao Yuncong, Hou Yi Shooting an Arrow, from Illustrations to the Heavenly Questions (Tianwen tu), 1645; via Wikimedia Commons',
		licence: 'Public domain'
	},
	change: {
		src: P + 'change.webp',
		alt: 'Chang’e with her hair in a high knot, holding a sprig of osmanthus',
		credit: 'Unknown artist after Tang Yin, The Moon Goddess Chang’e (detail), Ming dynasty, hanging scroll, Metropolitan Museum of Art; via Wikimedia Commons',
		licence: 'Public domain'
	},
	yu: {
		src: P + 'yu.webp',
		alt: 'Painted portrait of Yu the Great with a long beard and a scholar’s cap',
		credit: 'Unknown Chinese artist, Portraits of Famous Men: Da Yu (detail), 19th–early 20th century, Philadelphia Museum of Art; via Wikimedia Commons',
		licence: 'Public domain'
	},
	nezha: {
		src: P + 'nezha.webp',
		alt: 'Stone relief of the child god Nezha with his hair in two buns, holding a spear',
		credit: 'Nezha, stone relief of the Investiture of the Gods, Ping Sien Si temple, Pasir Panjang, Perak, Malaysia; photo Anandajoti (Photo Dharma), 2014, via Wikimedia Commons',
		licence: 'CC BY 2.0'
	},
	wukong: {
		src: P + 'wukong.webp',
		alt: 'Woodblock print of Sun Wukong, the Monkey King, shading his eyes, his staff over his shoulder',
		credit: 'Sun Wukong, from Illustrations for the Original Gist of the Journey to the West (Xiyou yuanzhi tuxiang), 19th century; via Wikimedia Commons',
		licence: 'Public domain'
	}
};
