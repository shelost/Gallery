import type { Portrait } from './index';

// Egyptian art of each god, from Wikimedia Commons (file pages linked in each credit).
const P = '/arc/portraits/egyptian/';

export const portraits: Record<string, Portrait> = {
	ra: {
		src: P + 'ra.webp',
		alt: 'Falcon-headed Re-Harakhty enthroned under a red sun disc, from a tomb painting',
		credit: 'Painter of the tomb of Nefertari, Re-Harakhty and Amentet (detail), c. 1255 BCE, tomb of Nefertari (QV66), Valley of the Queens; photo The Yorck Project, via Wikimedia Commons',
		licence: 'Public domain'
	},
	osiris: {
		src: P + 'osiris.webp',
		alt: 'Green-skinned Osiris in the white crown, enthroned with crook and flail',
		credit: 'Scribe-painter of the Papyrus of Hunefer, the judgement before Osiris (detail), c. 1275 BCE, British Museum EA 9901; via Wikimedia Commons',
		licence: 'Public domain'
	},
	isis: {
		src: P + 'isis.webp',
		alt: 'Isis wearing the horned sun-disc crown, from a tomb painting',
		credit: 'Charles K. Wilkinson, facsimile of “Queen Nefertari led by Isis” from the tomb of Nefertari (c. 1279–1213 BCE), Metropolitan Museum of Art 30.4.142; via Wikimedia Commons',
		licence: 'CC0'
	},
	seth: {
		src: P + 'seth.webp',
		alt: 'Granite statue of Seth with the head of the Seth animal, his arm raised',
		credit: 'Horus and Seth crowning Ramesses III (detail), granite, 20th Dynasty, c. 1180 BCE, Egyptian Museum, Cairo; photo A. Parrot, via Wikimedia Commons',
		licence: 'CC0'
	},
	horus: {
		src: P + 'horus.webp',
		alt: 'Painted relief of falcon-headed Horus wearing the double crown',
		credit: 'Painted relief of Horus, temple of Seti I, Abydos, c. 1290 BCE; photo Rhys Davenport, via Wikimedia Commons',
		licence: 'CC BY 2.0'
	}
};
