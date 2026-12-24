import type { Portrait } from './index';

// Paintings and sculpture of each figure, from Wikimedia Commons.
const P = '/arc/portraits/greek/';

export const portraits: Record<string, Portrait> = {
	prometheus: {
		src: P + 'prometheus.webp',
		alt: 'Curly-bearded Prometheus holding up a torch of stolen fire',
		credit: 'Heinrich Füger, Prometheus Brings Fire to Mankind (detail), c. 1817, Liechtenstein Museum, Vienna; via Wikimedia Commons',
		licence: 'Public domain'
	},
	oedipus: {
		src: P + 'oedipus.webp',
		alt: 'Young Oedipus in profile, leaning forward to answer the Sphinx',
		credit: 'Jean-Auguste-Dominique Ingres, Oedipus Explains the Riddle of the Sphinx (detail), 1808, Musée du Louvre; via Wikimedia Commons',
		licence: 'Public domain'
	},
	helen: {
		src: P + 'helen.webp',
		alt: 'Helen with long red-gold hair and a diadem, in a pink gown',
		credit: 'Evelyn De Morgan, Helen of Troy (detail), 1898, De Morgan Foundation; via Wikimedia Commons',
		licence: 'Public domain'
	},
	achilles: {
		src: P + 'achilles.webp',
		alt: 'Young Achilles, hand in his hair, staring in anger',
		credit: 'François-Léon Benouville, The Wrath of Achilles (detail), 1847, Musée Fabre, Montpellier; via Wikimedia Commons',
		licence: 'Public domain'
	},
	odysseus: {
		src: P + 'odysseus.webp',
		alt: 'Marble head of a bearded Odysseus in a sailor’s cap, looking up',
		credit: 'Head of Odysseus from the Polyphemus group, marble, c. 1st century, Museo Archeologico Nazionale, Sperlonga; photo Jastrow, via Wikimedia Commons',
		licence: 'Public domain'
	}
};
