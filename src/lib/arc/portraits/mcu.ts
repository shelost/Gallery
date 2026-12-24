import type { Portrait } from './index';

// Small images from the Marvel Studios films, as English Wikipedia uses them.
// Doom is comic art: no image of the MCU Doom was on Wikipedia.
const P = '/arc/portraits/mcu/';

export const portraits: Record<string, Portrait> = {
	tony: {
		src: P + 'tony.webp',
		alt: 'Robert Downey Jr. as Tony Stark, with the glowing arc reactor on his chest',
		credit: 'Avengers: Infinity War, 2018; via the English Wikipedia article Tony Stark (Marvel Cinematic Universe) (non-free file)',
		licence: '© Marvel Studios',
		copyrighted: true
	},
	steve: {
		src: P + 'steve.webp',
		alt: 'Chris Evans as Steve Rogers in his Captain America suit, with the shield',
		credit: 'Marvel Studios promotional image (marvel.com); via the English Wikipedia article Steve Rogers (Marvel Cinematic Universe) (non-free file)',
		licence: '© Marvel Studios',
		copyrighted: true
	},
	thor: {
		src: P + 'thor.webp',
		alt: 'Chris Hemsworth as Thor in armour and red cape, holding Mjolnir',
		credit: 'Thor: The Dark World, 2013; via the English Wikipedia article Thor (Marvel Cinematic Universe) (non-free file)',
		licence: '© Marvel Studios',
		copyrighted: true
	},
	natasha: {
		src: P + 'natasha.webp',
		alt: 'Scarlett Johansson as Natasha Romanoff, red-haired, arms folded, in black',
		credit: 'The Avengers, 2012; via the English Wikipedia article Natasha Romanoff (Marvel Cinematic Universe) (non-free file)',
		licence: '© Marvel Studios',
		copyrighted: true
	},
	doom: {
		src: P + 'doom.webp',
		alt: 'Comic art of Doctor Doom in a metal mask and green hooded cloak',
		credit: 'Salvador Larroca and Guru-eFX, Doctor Doom #1, 2019 (comic art, not the film); via the English Wikipedia article Doctor Doom (non-free file)',
		licence: '© Marvel Comics',
		copyrighted: true
	}
};
