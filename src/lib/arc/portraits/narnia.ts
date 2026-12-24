import type { Portrait } from './index';

// Small images from the Walden Media films, and the Dillons’ cover art for the
// Witch, as English Wikipedia uses them (Pauline Baynes’s drawings are not free).
const P = '/arc/portraits/narnia/';

export const portraits: Record<string, Portrait> = {
	jadis: {
		src: P + 'jadis.webp',
		alt: 'Painted book cover: the White Witch, pale and crowned in white furs, on her sledge behind a grey wolf',
		credit: 'Leo and Diane Dillon, cover of The Lion, the Witch and the Wardrobe (HarperCollins edition, 1994); via the English Wikipedia article White Witch (non-free file)',
		licence: '© Leo and Diane Dillon / HarperCollins',
		copyrighted: true
	},
	edmund: {
		src: P + 'edmund.webp',
		alt: 'Skandar Keynes as Edmund, dark-haired, in armour with a red surcoat and gold lion',
		credit: 'The Chronicles of Narnia: Prince Caspian, 2008; via the English Wikipedia article Edmund Pevensie (non-free file)',
		licence: '© Walden Media / Disney',
		copyrighted: true
	},
	lucy: {
		src: P + 'lucy.webp',
		alt: 'Georgie Henley as Lucy, a girl with long brown hair, looking aside',
		credit: 'The Chronicles of Narnia: Prince Caspian, 2008; via the English Wikipedia article Lucy Pevensie (non-free file)',
		licence: '© Walden Media / Disney',
		copyrighted: true
	},
	caspian: {
		src: P + 'caspian.webp',
		alt: 'Ben Barnes as Caspian, dark-haired in mail, holding up a sword',
		credit: 'The Chronicles of Narnia: Prince Caspian, 2008 (detail of a still with Miraz); via the English Wikipedia article Prince Caspian (character) (non-free file)',
		licence: '© Walden Media / Disney',
		copyrighted: true
	},
	eustace: {
		src: P + 'eustace.webp',
		alt: 'Will Poulter as Eustace, a fair-haired boy in braces, frowning at a desk',
		credit: 'The Chronicles of Narnia: The Voyage of the Dawn Treader, 2010; via the English Wikipedia article Eustace Scrubb (non-free file)',
		licence: '© Walden Media / 20th Century Fox',
		copyrighted: true
	}
};
