import type { Portrait, Still } from './index';

// Tolkien's own drawings are not public domain, so these are small images from
// Peter Jackson's films and from Alan Lee's official book art, as English
// Wikipedia uses them. No suitable image was found for Fëanor or Túrin (the
// only free pictures of them are modern fan art).
const P = '/arc/portraits/tolkien/';

export const portraits: Record<string, Portrait> = {
	beren: {
		src: P + 'beren.webp',
		alt: 'Book cover: Beren and Lúthien riding a great wolf across a rocky landscape under the title',
		credit: 'Alan Lee, cover of Beren and Lúthien, edited by Christopher Tolkien (HarperCollins, 2017); via its English Wikipedia article (non-free file)',
		licence: '© Alan Lee / HarperCollins',
		copyrighted: true
	},
	gandalf: {
		src: P + 'gandalf.webp',
		alt: 'Ian McKellen as Gandalf the Grey, long grey beard, holding his staff',
		credit: 'The Lord of the Rings: The Fellowship of the Ring, 2001 (detail of a cast still); via its English Wikipedia article (non-free file)',
		licence: '© New Line Cinema',
		copyrighted: true
	},
	frodo: {
		src: P + 'frodo.webp',
		alt: 'Elijah Wood as Frodo, a young hobbit with dark curls and blue eyes',
		credit: 'The Lord of the Rings: The Fellowship of the Ring, 2001; via the English Wikipedia article Frodo Baggins (non-free file)',
		licence: '© New Line Cinema',
		copyrighted: true
	},
	aragorn: {
		src: P + 'aragorn.webp',
		alt: 'Viggo Mortensen as Aragorn, bearded, wearing the silver crown of Gondor',
		credit: 'The Lord of the Rings: The Return of the King, 2003; via the English Wikipedia article Aragorn (non-free file)',
		licence: '© New Line Cinema',
		copyrighted: true,
		spoiler: true
	}
};

export const stills: Still[] = [
	{
		title: 'Arwen faces the Ringwraiths at the Ford of Bruinen (the film gives her Glorfindel’s part)',
		src: P + 'still-ford.webp',
		alt: 'A rider on a white horse in a river, facing a line of black riders on the far bank',
		credit: 'The Lord of the Rings: The Fellowship of the Ring, 2001; via its English Wikipedia article (non-free file)',
		licence: '© New Line Cinema',
		copyrighted: true,
		t: 7049.802
	},
	{
		title: 'The Fellowship of the Ring',
		src: P + 'still-fellowship.webp',
		alt: 'The nine walkers together: Aragorn, Gandalf, Legolas, Boromir, Gimli and the four hobbits',
		credit: 'The Lord of the Rings: The Fellowship of the Ring, 2001; via its English Wikipedia article (non-free file)',
		licence: '© New Line Cinema',
		copyrighted: true,
		t: 7049.982
	}
];
