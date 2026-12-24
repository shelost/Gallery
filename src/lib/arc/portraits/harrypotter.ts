import type { Portrait } from './index';

// Small images from the Warner Bros. films, as English Wikipedia uses them, and
// one free photograph of Daniel Radcliffe in costume on location.
const P = '/arc/portraits/harrypotter/';

export const portraits: Record<string, Portrait> = {
	harry: {
		src: P + 'harry.webp',
		alt: 'Black-and-white photograph of Daniel Radcliffe as Harry, in a jacket, standing in long grass',
		credit: 'Dee Jarvis (Panache Imagery), Daniel Radcliffe filming Harry Potter and the Deathly Hallows at Freshwater West, Pembrokeshire, May 2009; via Wikimedia Commons',
		licence: 'CC BY-SA 3.0'
	},
	hermione: {
		src: P + 'hermione.webp',
		alt: 'Emma Watson as Hermione in a Gryffindor uniform, pointing her wand',
		credit: 'Promotional photograph for Harry Potter and the Order of the Phoenix, 2007; via the English Wikipedia article Hermione Granger (non-free file)',
		licence: '© Warner Bros.',
		copyrighted: true
	},
	ron: {
		src: P + 'ron.webp',
		alt: 'Rupert Grint as Ron in a Gryffindor robe, holding out his wand',
		credit: 'Promotional photograph for Harry Potter and the Order of the Phoenix, 2007; via the English Wikipedia article Ron Weasley (non-free file)',
		licence: '© Warner Bros.',
		copyrighted: true
	},
	dumbledore: {
		src: P + 'dumbledore.webp',
		alt: 'Michael Gambon as Dumbledore, long white beard and a soft hat, before tall windows',
		credit: 'Harry Potter and the Prisoner of Azkaban, 2004; via the English Wikipedia article Albus Dumbledore (non-free file)',
		licence: '© Warner Bros.',
		copyrighted: true
	},
	snape: {
		src: P + 'snape.webp',
		alt: 'Alan Rickman as Snape, black hair and black buttoned robes',
		credit: 'Harry Potter and the Order of the Phoenix, 2007; via the English Wikipedia article Severus Snape (non-free file)',
		licence: '© Warner Bros.',
		copyrighted: true
	},
	voldemort: {
		src: P + 'voldemort.webp',
		alt: 'Ralph Fiennes as Voldemort, pale and noseless, seated in a dark hall',
		credit: 'Harry Potter and the Deathly Hallows – Part 1, 2010 (film half of a book-and-film comparison); via the English Wikipedia article Lord Voldemort (non-free file)',
		licence: '© Warner Bros.',
		copyrighted: true
	}
};
