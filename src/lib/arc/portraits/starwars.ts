import type { Portrait, Still } from './index';

// Small images from the Lucasfilm films, as English Wikipedia uses them, and an
// openly licensed photograph from the official Star Wars Flickr.
const P = '/arc/portraits/starwars/';

export const portraits: Record<string, Portrait> = {
	anakin: {
		src: P + 'anakin.webp',
		alt: 'Darth Vader in black helmet and cape, reaching out a gloved hand',
		credit: 'The Empire Strikes Back, 1980; via the English Wikipedia article Darth Vader (non-free file)',
		licence: '© Lucasfilm',
		copyrighted: true,
		spoiler: true
	},
	obiwan: {
		src: P + 'obiwan.webp',
		alt: 'Alec Guinness as Obi-Wan, hooded and white-bearded, holding a blue lightsaber',
		credit: 'Star Wars, 1977; via the English Wikipedia article Obi-Wan Kenobi (non-free file)',
		licence: '© Lucasfilm',
		copyrighted: true
	},
	luke: {
		src: P + 'luke.webp',
		alt: 'Painted banner of Mark Hamill as Luke, holding a blaster',
		credit: 'Bonnie Burton, photograph of the Luke Skywalker welcome banner at Star Wars Celebration Europe, 2007, for the official Star Wars Flickr; via Wikimedia Commons',
		licence: 'CC BY 2.0'
	},
	kylo: {
		src: P + 'kylo.webp',
		alt: 'Kylo Ren in black mask and hood with a red crossguard lightsaber',
		credit: 'Promotional image for The Force Awakens, 2015; via the English Wikipedia article Kylo Ren (non-free file)',
		licence: '© Lucasfilm',
		copyrighted: true
	},
	rey: {
		src: P + 'rey.webp',
		alt: 'Daisy Ridley as Rey in pale wrappings, holding a blue lightsaber in a forest',
		credit: 'The Rise of Skywalker, 2019; via the English Wikipedia article Rey (Star Wars) (non-free file)',
		licence: '© Lucasfilm',
		copyrighted: true
	}
};

export const stills: Still[] = [
	{
		title: 'Qui-Gon Jinn and Obi-Wan Kenobi, the year Anakin is found',
		src: P + 'still-jedi.webp',
		alt: 'Two Jedi with green and blue lightsabers drawn in a hangar',
		credit: 'The Phantom Menace, 1999; via the English Wikipedia article Jedi (non-free file)',
		licence: '© Lucasfilm',
		copyrighted: true,
		t: -32
	}
];
