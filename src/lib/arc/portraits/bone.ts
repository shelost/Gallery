import type { Portrait, Still } from './index';

// Jeff Smith's own art, small, for commentary. Five portraits come from
// Cartoon Books' official site (boneville.com, its 2019 posts asking readers
// to cast the planned Netflix series); Kingdok and the stills are the volume
// covers that Wikipedia uses in its articles on each book.
const P = '/arc/portraits/bone/';
const OWNER = '\u00a9 Jeff Smith / Cartoon Books';

export const portraits: Record<string, Portrait> = {
	fone: {
		src: P + 'fone.webp',
		alt: 'Fone Bone, small, round and white, shading his eyes with one hand and holding up a leaf, a satchel on his shoulder',
		credit: 'Jeff Smith, Fone Bone, colour art, from boneville.com (2019)',
		licence: OWNER,
		copyrighted: true
	},
	phoney: {
		src: P + 'phoney.webp',
		alt: 'Phoney Bone in his black shirt with a gold star, mouth wide open in alarm, clutching his chest',
		credit: 'Jeff Smith, Bone, panel posted on boneville.com (2019)',
		licence: OWNER,
		copyrighted: true
	},
	smiley: {
		src: P + 'smiley.webp',
		alt: 'Smiley Bone, tall and white, grinning hugely with stars in his eyes',
		credit: 'Jeff Smith, Bone, panel posted on boneville.com (2019)',
		licence: OWNER,
		copyrighted: true
	},
	thorn: {
		src: P + 'thorn.webp',
		alt: 'Thorn, with long red-gold hair and a dark streak across her face, holding a dagger, a red cloak over her arm',
		credit: 'Jeff Smith, Bone, panel posted on boneville.com (2019)',
		licence: OWNER,
		copyrighted: true
	},
	granma: {
		src: P + 'granma.webp',
		alt: 'Gran\u2019ma Ben, white-haired in a black dress and white apron, running with her fists up',
		credit: 'Jeff Smith, Gran\u2019ma Ben, colour art posted on boneville.com (2019)',
		licence: OWNER,
		copyrighted: true
	},
	kingdok: {
		src: P + 'kingdok.webp',
		alt: 'The huge horned face of Kingdok, the Rat Creature lord, with half-shut yellow eyes',
		credit: 'Jeff Smith, cover of Bone vol. 9, Crown of Horns (Cartoon Books, 2004), as used on Wikipedia',
		licence: OWNER,
		copyrighted: true
	}
};

export const stills: Still[] = [
	{
		src: P + 'still-out-from-boneville.webp',
		title: 'Out from Boneville',
		t: 5.03,
		alt: 'Fone, Phoney and Smiley Bone huddle in the dark, surrounded by watching eyes',
		credit: 'Jeff Smith, cover of Bone vol. 1, Out from Boneville (Cartoon Books, 1995), as used on Wikipedia',
		licence: OWNER,
		copyrighted: true
	},
	{
		src: P + 'still-the-great-cow-race.webp',
		title: 'The Great Cow Race',
		t: 5.45,
		alt: 'Thorn clutches Fone Bone in a dark wood as red-eyed Rat Creatures close in',
		credit: 'Jeff Smith, cover of Bone vol. 2, The Great Cow Race (Cartoon Books, 1995), as used on Wikipedia',
		licence: OWNER,
		copyrighted: true
	},
	{
		src: P + 'still-rock-jaw.webp',
		title: 'Rock Jaw: Master of the Eastern Border',
		t: 6.45,
		alt: 'The great mountain lion Rock Jaw looms over Fone and Smiley Bone, birds wheeling round his head',
		credit: 'Jeff Smith, cover of Bone vol. 5, Rock Jaw (Cartoon Books, 1998), as used on Wikipedia',
		licence: OWNER,
		copyrighted: true
	},
	{
		src: P + 'still-ghost-circles.webp',
		title: 'Ghost Circles',
		t: 7.1,
		alt: 'Thorn and Fone peer over a rock at night, her hair blowing across her face',
		credit: 'Jeff Smith, cover of Bone vol. 7, Ghost Circles (Cartoon Books, 2001), as used on Wikipedia',
		licence: OWNER,
		copyrighted: true
	}
];
