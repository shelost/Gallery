import type { Portrait, Still } from './index';

// Small images from the Nickelodeon series, as English Wikipedia uses them; the
// Katara frame comes from an openly licensed official video. No clear picture
// of Kyoshi alone was found there, so she is left out.
const P = '/arc/portraits/avatar/';

export const portraits: Record<string, Portrait> = {
	aang: {
		src: P + 'aang.webp',
		alt: 'Aang, a bald boy with a blue arrow tattoo, crouching with his staff',
		credit: 'Official character art, Avatar: The Last Airbender, 2005; via the English Wikipedia article Aang (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true
	},
	katara: {
		src: P + 'katara.webp',
		alt: 'Katara in blue, raising a hand to waterbend',
		credit: 'Frame from an official Avatar: The Last Airbender video (Nickelodeon, 2019); via Wikimedia Commons',
		licence: 'CC BY 3.0'
	},
	zuko: {
		src: P + 'zuko.webp',
		alt: 'Zuko, the scar around his left eye in shadow',
		credit: 'Avatar: The Last Airbender, 2005–08; via the English Wikipedia article Zuko (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true
	},
	toph: {
		src: P + 'toph.webp',
		alt: 'Toph in green, barefoot in an earthbending stance',
		credit: 'Official character art, Avatar: The Last Airbender, 2006; via the English Wikipedia article Toph Beifong (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true
	},
	korra: {
		src: P + 'korra.webp',
		alt: 'Korra firebending, a blast of flame behind her',
		credit: 'The Legend of Korra, 2012; via the English Wikipedia article Korra (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true
	}
};

export const stills: Still[] = [
	{
		title: 'The boy in the iceberg',
		src: P + 'still-iceberg.webp',
		alt: 'The glowing silhouette of Aang inside the ice',
		credit: '“The Boy in the Iceberg”, 2005; via its English Wikipedia article (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true,
		t: 99
	},
	{
		title: 'Aang struck down in the catacombs',
		src: P + 'still-catacombs.webp',
		alt: 'Aang, glowing white in the Avatar State, hit by lightning',
		credit: '“The Crossroads of Destiny”, 2006; via its English Wikipedia article (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true,
		spoiler: true,
		t: 99.75
	},
	{
		title: 'Energybending: Aang takes Ozai’s bending',
		src: P + 'still-energybending.webp',
		alt: 'Aang and Ozai locked together in beams of blue and orange light',
		credit: '“Sozin’s Comet, Part 4: Avatar Aang”, 2008; via the English Wikipedia article Sozin’s Comet (non-free file)',
		licence: '© Nickelodeon',
		copyrighted: true,
		spoiler: true,
		t: 99.99
	}
];
