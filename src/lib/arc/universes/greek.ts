import type { Age, Universe } from '../types';

/*
 * Greek myth, and Roman myth as Ovid tells it: Hesiod, Homer and the
 * Homeric Hymns, the Epic Cycle, Apollonius, the Athenian tragedians, the
 * handbook of Pseudo-Apollodorus, and Ovid's Metamorphoses (AD 8), which
 * retells the same stories in Latin and carries them on to Rome. Ovid's
 * tales are placed where the Greek story puts them (his flood with the
 * Greek flood, his Argonauts, Thebes and Troy with theirs); the tales only
 * he tells (Daphne, Narcissus, Arachne, Pyramus and Thisbe, Orpheus,
 * Pygmalion) sit at their places in that order. His Roman ending is a
 * short epilogue age after the Greek band.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order:
 *   0–1     Chaos and the first gods     5–5.55   the voyage of the Argo
 *   1–2     Kronos and the Titans        5.55–5.8 Theseus and Daedalus
 *   2–3     Zeus's order                 5.8–6    Orpheus and Midas
 *   3–3.6   the ages of men, the flood   6–7      the Theban wars
 *   3.6–4   the loves of the gods        7–9      the Trojan War (7 = the
 *   4–4.3   Cadmus founds Thebes                  wedding of Peleus, 9 = the sack)
 *   4.3–5   Perseus and Heracles         9–10     the returns home
 *                                        10–11    the end of the heroes
 *                                        11–12    Ovid's Roman epilogue
 * From 4 on these are Hesiod's fourth race, the heroes. Their order is the
 * mythic generations, not a strict sequence: Heracles sails with the Argo
 * for part of the voyage, and Aeneas sails west while the Greeks are still
 * on their way home. Spacing inside an age only keeps events in sequence.
 *
 * Reader-facing text tells the story only: no line or book numbers, no
 * editions, translations or dating debates. `released` is the composition
 * date; archaic dates are scholarly estimates and marked so.
 */
const AGES: Age[] = [
	{ id: 'chaos', name: 'Chaos and first gods', start: 0, end: 1, span: 'Theogony; Metamorphoses', status: 'canon', src: 'hesiod', note: 'Chaos, Gaia, Tartarus and Eros; Ouranos; Kronos castrates him. In Ovid a god, or kinder nature, sorts chaos into earth, sea and sky, and man is made.' },
	{ id: 'titans', name: 'Kronos and the Titans', start: 1, end: 2, span: 'Theogony; Works and Days; Metamorphoses', status: 'canon', src: 'hesiod', note: 'Kronos (Saturn) swallows his children while the golden race lives at ease. Zeus is hidden on Crete, returns, and wins the ten-year war with the Titans.' },
	{ id: 'zeus', name: 'Zeus\u2019s order', start: 2, end: 3, span: 'Theogony; the Homeric Hymns; Metamorphoses', status: 'canon', src: 'hesiod', note: 'Prometheus and Pandora; the giants pile mountains to reach the sky and are struck down; Typhon; the births of the Olympians; Hades takes Persephone.' },
	{ id: 'flood', name: 'Ages of men, the flood', start: 3, end: 3.6, span: 'Works and Days; Metamorphoses; Apollodorus', status: 'canon', src: 'wd', key: true, note: 'Silver, bronze and iron: each race worse than the last. Lycaon serves Zeus human flesh, and Zeus drowns the world. Deucalion and Pyrrha survive and throw stones that become people.' },
	{ id: 'loves', name: 'Loves of the gods', start: 3.6, end: 4, span: 'Metamorphoses; Apollodorus', status: 'canon', src: 'ovid', note: 'Apollo kills the Python and chases Daphne, who becomes a laurel; Io is turned into a heifer; Phaethon drives the Sun\u2019s chariot and falls; Callisto becomes a bear; Zeus carries off Europa as a bull.' },
	{ id: 'cadmus', name: 'Cadmus and Thebes', start: 4, end: 4.3, span: 'Metamorphoses; Apollodorus', status: 'canon', src: 'ovid', note: 'Cadmus, sent to find Europa, founds Thebes from dragon\u2019s teeth. Actaeon is turned into a stag, Semele burns, Narcissus loves his reflection and Echo fades to a voice, Pentheus is torn apart. Pyramus and Thisbe die by a mulberry tree. Cadmus and Harmonia end as snakes.' },
	{ id: 'heroes', name: 'Perseus and Heracles', start: 4.3, end: 5, span: 'Metamorphoses; Apollodorus', status: 'canon', src: 'apollodorus', note: 'Perseus kills the Gorgon and saves Andromeda. Mortals who challenge the gods pay for it: Arachne becomes a spider, Niobe a weeping stone, Marsyas is flayed. Procne and Philomela become birds. Heracles does his labours and frees Prometheus.' },
	{ id: 'argo', name: 'The Argonauts', start: 5, end: 5.55, span: 'Argonautica; Metamorphoses; Apollodorus', status: 'canon', src: 'apollonius', key: true, note: 'Jason and the Argonauts sail to Colchis for the golden fleece. Medea helps him take it and flees with him; at Iolcus she makes old Aeson young and tricks Pelias\u2019 daughters into killing their father.' },
	{ id: 'crete', name: 'Theseus and Daedalus', start: 5.55, end: 5.8, span: 'Metamorphoses; Apollodorus', status: 'canon', src: 'ovid', note: 'Theseus comes to Athens; Minos takes Megara; Theseus kills the Minotaur; Daedalus and Icarus fly from Crete; the Calydonian boar hunt; Baucis and Philemon. Heracles dies in the poisoned shirt and rises a god.' },
	{ id: 'orpheus', name: 'Orpheus and Midas', start: 5.8, end: 6, span: 'Metamorphoses', status: 'canon', src: 'ovid', note: 'Orpheus loses Eurydice twice and sings of Ganymede, Hyacinthus, Pygmalion, Myrrha, and Venus and Adonis before he is torn apart. Midas turns all he touches to gold. Ceyx and Alcyone become seabirds.' },
	{ id: 'thebes', name: 'The Theban wars', start: 6, end: 7, span: 'Oedipodeia, Thebaid, Epigoni; Apollodorus', status: 'canon', src: 'apollodorus', note: 'Oedipus, then the Seven against Thebes, where his sons kill each other, then the Epigoni, the sons of the Seven, who take the city.' },
	{ id: 'troy', name: 'The Trojan War', start: 7, end: 9, span: 'Cypria to the Sack of Troy; Metamorphoses', status: 'canon', src: 'proclus', key: true, note: 'Paris takes Helen from Sparta; the Greeks besiege Troy for ten years and take it with the wooden horse. Ovid adds Cygnus turned into a swan, the battle of the Lapiths and Centaurs, and Hecuba\u2019s grief.' },
	{ id: 'returns', name: 'The returns home', start: 9, end: 10, span: 'Nostoi; Odyssey; Oresteia', status: 'canon', src: 'proclus', key: true, note: 'The Greek leaders\u2019 voyages home: Agamemnon is murdered on his return, and Odysseus wanders ten years before he reaches Ithaca.' },
	{ id: 'end', name: 'The end of the heroes', start: 10, end: 11, span: 'Telegony; Works and Days', status: 'canon', src: 'wd', note: 'The heroes die out or go to the Isles of the Blessed; Hesiod\u2019s own iron race follows.' },
	{ id: 'rome', name: 'Aeneas and Rome', start: 11, end: 12, span: 'Metamorphoses', status: 'canon', src: 'ovid', note: 'Ovid\u2019s Roman epilogue, not Greek myth. Aeneas sails west from burning Troy, leaves Dido, goes down to the dead with the Sibyl, wins Latium and is made a god; then Pomona and Vertumnus, Romulus taken up to heaven, Numa and Pythagoras, and Julius Caesar made a star under Augustus. Aeneas sails while the Greeks are still going home; his story stands here so the Greek band stays whole.' }
];

const fmt = (t: number) => (AGES.find((a) => t >= a.start && t < a.end) ?? AGES[AGES.length - 1]).name;

const pic = (name: string) => `/arc/greek/${name}.webp`;

export const greek: Universe = {
	id: 'greek',
	name: 'Greek mythology',
	kicker: 'From Chaos to the death of Odysseus, and on through Ovid\u2019s changed shapes to Rome',
	nature: 'Ancient Greek poems and plays, many of them lost, composed from c. 700 BC on, and Ovid\u2019s Latin Metamorphoses of AD 8, which retells them and carries them on to Rome. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#7cc3b8', deep: '#142a2a', glow: '#f3d9a4' },
	mark: 'meander',
	sources: {
		hesiod: { label: 'Hesiod, Theogony and Works and Days, ed. and trans. G.W. Most (Loeb, 2006; rev. 2018)', url: 'https://www.theoi.com/Text/HesiodTheogony.html' },
		wd: { label: 'Hesiod, Works and Days 106\u2013201 (the five races), trans. Evelyn-White on Theoi', url: 'https://www.theoi.com/Text/HesiodWorksDays.html' },
		catalogue: { label: 'Hesiod, Catalogue of Women fr. 204 Merkelbach-West (155 Most): the end of the demigods' },
		hymns: { label: 'Homeric Hymns, ed. and trans. M.L. West (Loeb, 2003)', url: 'https://www.theoi.com/Text/HomericHymns1.html' },
		homer: { label: 'Homer, Iliad and Odyssey, trans. A.T. Murray, rev. Wyatt and Dimock (Loeb, 1919\u20131924/1995\u20131999)' },
		proclus: { label: 'Proclus, Chrestomathy, summaries of the Epic Cycle, in M.L. West, Greek Epic Fragments (Loeb, 2003)' },
		west: { label: 'M.L. West, Greek Epic Fragments (Loeb, 2003): fragments and testimonia of the Cycle and the Theban epics' },
		westcycle: { label: 'M.L. West, The Epic Cycle: A Commentary on the Lost Troy Epics (Oxford, 2013)' },
		apollonius: { label: 'Apollonius of Rhodes, Argonautica, ed. and trans. W.H. Race (Loeb, 2008)', url: 'https://www.theoi.com/Text/ApolloniusRhodius1.html' },
		aeschylus: { label: 'Aeschylus, Oresteia and Seven against Thebes, ed. and trans. A.H. Sommerstein (Loeb, 2009)' },
		sophocles: { label: 'Sophocles, Antigone, Oedipus Tyrannus, Oedipus at Colonus, ed. and trans. H. Lloyd-Jones (Loeb, 1994)' },
		apollodorus: { label: 'Apollodorus, The Library, trans. J.G. Frazer (Loeb, 1921)', url: 'https://www.theoi.com/Text/Apollodorus1.html' },
		pv: { label: 'Aeschylus (attributed), Prometheus Bound, ed. and trans. A.H. Sommerstein (Loeb, 2009)' },
		gantz: { label: 'Timothy Gantz, Early Greek Myth: A Guide to Literary and Artistic Sources (Johns Hopkins, 1993)' },
		ovid: { label: 'Ovid, Metamorphoses, ed. and trans. F.J. Miller, rev. G.P. Goold (Loeb, 1916/1977)' },
		ovidDate: { label: 'Metamorphoses: a Latin narrative poem of AD 8 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Metamorphoses' },
		commons: { label: 'Pictures: Wikimedia Commons file pages (credit and licence on each)', url: 'https://commons.wikimedia.org/' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: AGES,
	sagas: [
		{ id: 'succession', name: 'The succession myth', start: 0.3, end: 2.6, status: 'canon', src: 'hesiod' },
		{ id: 'cadmus-house', name: 'The house of Cadmus', start: 4, end: 6.97, status: 'canon', src: 'apollodorus' },
		{ id: 'heracles', name: 'The labours of Heracles', start: 4.6, end: 4.9, status: 'canon', src: 'apollodorus' },
		{ id: 'argo', name: 'Jason and the fleece', start: 5, end: 5.55, status: 'canon', src: 'apollonius' },
		{ id: 'orpheus-song', name: 'The song of Orpheus', start: 5.86, end: 5.93, status: 'canon', src: 'ovid' },
		{ id: 'theban', name: 'The Theban cycle', start: 6, end: 7, status: 'estimate', src: 'west' },
		{ id: 'trojan', name: 'The Trojan cycle', start: 7, end: 10.6, status: 'estimate', src: 'proclus' },
		{ id: 'atreus', name: 'The house of Atreus', start: 4.6, end: 9.7, status: 'canon', src: 'gantz' },
		{ id: 'pythagoras', name: 'The speech of Pythagoras', start: 11.6, end: 11.75, status: 'canon', src: 'ovid' }
	],
	works: [
		// Hesiod and the Hymns
		{ id: 'theogony', title: 'Hesiod, Theogony', kind: 'poem', start: 0, end: 3, released: -700, releasedLabel: 'c. 700 BC', releasedStatus: 'estimate', saga: 'succession', status: 'canon', src: 'hesiod', note: 'The births of the gods and Zeus\u2019s rise to power.' },
		{ id: 'wd', title: 'Hesiod, Works and Days', kind: 'poem', start: 1.4, end: 11, released: -700, releasedLabel: 'c. 700 BC', releasedStatus: 'estimate', status: 'canon', src: 'wd', note: 'Prometheus and Pandora, then the five races of men, ending in Hesiod\u2019s own iron age.' },
		{ id: 'titanomachy', title: 'Titanomachy', kind: 'poem', start: 1.5, end: 2, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'succession', status: 'estimate', src: 'west', note: 'Lost. The war of the gods and the Titans.' },
		{ id: 'h-demeter', title: 'Homeric Hymn to Demeter', kind: 'poem', start: 2.6, end: 2.7, released: -600, releasedLabel: 'c. 650\u2013550 BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Hades takes Persephone; Demeter\u2019s grief; the Eleusinian rites.' },
		{ id: 'h-apollo', title: 'Homeric Hymn to Apollo', kind: 'poem', start: 2.7, end: 2.75, released: -550, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Apollo\u2019s birth on Delos and his founding of Delphi.' },
		{ id: 'h-hermes', title: 'Homeric Hymn to Hermes', kind: 'poem', start: 2.75, end: 2.8, released: -520, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'The newborn Hermes steals Apollo\u2019s cattle and invents the lyre.' },
		{ id: 'h-aphrodite', title: 'Homeric Hymn to Aphrodite', kind: 'poem', start: 6.93, end: 6.95, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Aphrodite and Anchises; she foretells Aeneas, who carries the story to Rome.' },

		// The age of heroes
		{ id: 'argonautica', title: 'Apollonius, Argonautica', kind: 'poem', start: 5, end: 5.5, released: -250, releasedLabel: 'c. 3rd c. BC', releasedStatus: 'estimate', saga: 'argo', status: 'canon', src: 'apollonius', note: 'The voyage to Colchis and back, in four books.' },
		{ id: 'oedipodeia', title: 'Oedipodeia', kind: 'poem', start: 6.05, end: 6.4, released: -650, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost. The story of Oedipus.' },
		{ id: 'ot', title: 'Sophocles, Oedipus Tyrannus', kind: 'play', start: 6.3, end: 6.38, released: -429, releasedLabel: 'c. 429 BC', releasedStatus: 'estimate', saga: 'theban', status: 'canon', src: 'sophocles', note: 'Oedipus hunts the killer of Laius and finds himself.' },
		{ id: 'oc', title: 'Sophocles, Oedipus at Colonus', kind: 'play', start: 6.45, end: 6.5, released: -401, releasedLabel: '401 BC', saga: 'theban', status: 'canon', src: 'sophocles', note: 'The blind Oedipus finds his resting place near Athens.' },
		{ id: 'thebaid', title: 'Thebaid', kind: 'poem', start: 6.5, end: 6.8, released: -625, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost. The Seven against Thebes.' },
		{ id: 'seven', title: 'Aeschylus, Seven against Thebes', kind: 'play', start: 6.72, end: 6.76, released: -467, releasedLabel: '467 BC', saga: 'theban', status: 'canon', src: 'aeschylus', note: 'Eteocles and Polynices kill each other at the seventh gate.' },
		{ id: 'antigone', title: 'Sophocles, Antigone', kind: 'play', start: 6.76, end: 6.8, released: -441, releasedLabel: 'c. 441 BC', releasedStatus: 'estimate', saga: 'theban', status: 'canon', src: 'sophocles', note: 'Antigone buries her brother against Creon\u2019s order.' },
		{ id: 'epigoni', title: 'Epigoni', kind: 'poem', start: 6.85, end: 6.97, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost. The sons of the Seven take Thebes.' },

		// The Trojan cycle
		{ id: 'cypria', title: 'Cypria', kind: 'poem', start: 7, end: 8, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. Zeus\u2019s plan, the judgement of Paris, Aulis and nine years of war.' },
		{ id: 'iliad', title: 'Homer, Iliad', kind: 'poem', start: 8, end: 8.3, released: -700, releasedLabel: 'c. 750\u2013650 BC', releasedStatus: 'estimate', saga: 'trojan', status: 'canon', src: 'homer', note: 'A few weeks in the tenth year: the wrath of Achilles.' },
		{ id: 'aethiopis', title: 'Aethiopis', kind: 'poem', start: 8.3, end: 8.5, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. Penthesilea, Memnon, the death of Achilles.' },
		{ id: 'little-iliad', title: 'Little Iliad', kind: 'poem', start: 8.5, end: 8.85, released: -620, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. The contest for Achilles\u2019 arms, Philoctetes, the wooden horse.' },
		{ id: 'iliou-persis', title: 'Sack of Troy (Iliou Persis)', kind: 'poem', start: 8.85, end: 9, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. Laocoon, the fall of the city, Astyanax and Polyxena killed.' },
		{ id: 'nostoi', title: 'Nostoi (Returns)', kind: 'poem', start: 9, end: 9.6, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. The Greek leaders\u2019 voyages home, ending with Agamemnon\u2019s murder and Orestes\u2019 revenge.' },
		{ id: 'odyssey', title: 'Homer, Odyssey', kind: 'poem', start: 9, end: 9.95, released: -675, releasedLabel: 'c. 725\u2013650 BC', releasedStatus: 'estimate', saga: 'trojan', status: 'canon', src: 'homer', note: 'Told in the tenth year after Troy, with the wanderings in flashback.' },
		{ id: 'telegony', title: 'Telegony', kind: 'poem', start: 10, end: 10.6, released: -566, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: 'Lost. Odysseus killed by Telegonus, his son by Circe.' },
		{ id: 'oresteia', title: 'Aeschylus, Oresteia', kind: 'play', start: 9.05, end: 9.7, released: -458, releasedLabel: '458 BC', saga: 'atreus', status: 'canon', src: 'aeschylus', note: 'Agamemnon, Libation Bearers, Eumenides: the murder of Agamemnon, Orestes\u2019 revenge, and his trial at Athens.' },

		// The handbook and Ovid
		{ id: 'bibliotheke', title: 'Pseudo-Apollodorus, Library (Bibliotheke)', kind: 'book', start: 0, end: 10.6, released: 150, releasedLabel: 'c. 1st\u20132nd c. AD', releasedStatus: 'estimate', status: 'canon', src: 'apollodorus', note: 'A prose handbook of the myths, from the first gods to the returns from Troy.' },
		{ id: 'metamorphoses', title: 'Ovid, Metamorphoses', kind: 'poem', start: 0, end: 12, released: 8, releasedLabel: 'AD 8', status: 'canon', src: 'ovidDate', note: 'Fifteen books of changed shapes, from chaos to Julius Caesar\u2019s star. It skips much of Thebes and Troy and dwells on the transformation tales.' }
	],
	characters: [
		{
			id: 'prometheus', name: 'Prometheus', color: '#e8a070',
			blurb: 'The Titan who tricks Zeus for mankind and is chained for it.',
			points: [
				{ t: 2.2, f: 0.5, label: 'Shapes men from water and earth (Apollodorus, Ovid)' },
				{ t: 2.3, f: 0.6, label: 'Tricks Zeus over the shares of the sacrifice at Mekone' },
				{ t: 2.35, f: 0.7, label: 'Steals fire back for men in a fennel stalk', turn: true },
				{ t: 2.4, f: -0.9, label: 'Chained to a pillar; an eagle eats his liver each day', turn: true },
				{ t: 3.4, f: -0.6, label: 'Warns his son Deucalion to build a chest before the flood (Apollodorus)' },
				{ t: 4.75, f: 0.5, label: 'Heracles shoots the eagle and sets him free', turn: true }
			]
		},
		{
			id: 'orpheus', name: 'Orpheus', color: '#a6c8e8',
			blurb: 'The singer who sails with the Argo and goes down to the dead.',
			points: [
				{ t: 5.4, f: 0.6, label: 'Sails with the Argo; his lyre drowns out the Sirens (Argonautica)' },
				{ t: 5.81, f: 0.3, label: 'Marries Eurydice, under bad omens' },
				{ t: 5.815, f: -0.6, label: 'Eurydice dies of a snakebite' },
				{ t: 5.83, f: 0.4, label: 'Sings his way into the underworld and wins her back', turn: true },
				{ t: 5.835, f: -0.9, label: 'Looks back; she dies a second time', turn: true },
				{ t: 5.89, f: -0.4, label: 'Sings to the trees and beasts of other people\u2019s loves' },
				{ t: 5.94, f: -1, label: 'Torn apart by the Maenads' },
				{ t: 5.945, f: 0.7, label: 'His shade finds Eurydice among the dead' }
			]
		},
		{
			id: 'oedipus', name: 'Oedipus', color: '#c9a6d8',
			blurb: 'The exposed child who solves the riddle and becomes the plague.',
			points: [
				{ t: 6.05, f: -0.7, label: 'Left on Mount Cithaeron with pinned ankles' },
				{ t: 6.1, f: 0.3, label: 'Raised as the king\u2019s son in Corinth' },
				{ t: 6.15, f: -0.2, label: 'Kills a stranger, Laius, where three roads meet' },
				{ t: 6.2, f: 0.9, label: 'Answers the Sphinx; king of Thebes, husband of Jocasta', turn: true },
				{ t: 6.35, f: -1, label: 'Learns the truth; Jocasta hangs herself; he blinds himself (in Sophocles)', turn: true },
				{ t: 6.4, f: -0.8, label: 'Driven out, led by Antigone. In Homer he goes on ruling Thebes' },
				{ t: 6.47, f: 0.3, label: 'Dies at Colonus and becomes a guardian hero of Athens' }
			]
		},
		{
			id: 'helen', name: 'Helen', color: '#f0c8a0',
			blurb: 'The daughter of Zeus the war is fought over. Stesichorus said only her phantom went to Troy.',
			points: [
				{ t: 6.6, f: 0.6, label: 'Born to Zeus and Nemesis in the Cypria; to Leda in most versions' },
				{ t: 6.95, f: 0.7, label: 'Her suitors swear to defend whoever wins her; she marries Menelaus', meet: 'oath' },
				{ t: 7.1, f: 0.3, label: 'Goes with Paris to Troy', turn: true },
				{ t: 7.8, f: 0.2, label: 'Aphrodite and Thetis bring her and Achilles together (Cypria)', meet: 'see-helen' },
				{ t: 8.05, f: -0.4, label: 'On the walls, names the Greek leaders and blames herself (Iliad)' },
				{ t: 8.6, f: -0.6, label: 'Paris dies; she is given to his brother Deiphobus' },
				{ t: 8.65, f: -0.1, label: 'Knows Odysseus when he slips into Troy as a beggar, and keeps his secret', meet: 'spy' },
				{ t: 8.95, f: 0.2, label: 'Menelaus finds her in the sack and drops his sword', turn: true },
				{ t: 9.75, f: 0.6, label: 'Back in Sparta, hosts Telemachus (Odyssey)' }
			]
		},
		{
			id: 'achilles', name: 'Achilles', color: '#e8d070',
			blurb: 'Given the choice of a long quiet life or a short famous one.',
			points: [
				{ t: 7, f: 0.5, label: 'Born to Thetis and Peleus; raised by the centaur Chiron' },
				{ t: 7.2, f: 0.2, label: 'Hidden among the girls on Skyros; Odysseus finds him', meet: 'skyros' },
				{ t: 7.45, f: 0.6, label: 'Strangles Cygnus, whom Poseidon turns into a swan (Ovid)' },
				{ t: 7.8, f: 0.4, label: 'Wants to see Helen; the goddesses arrange it', meet: 'see-helen' },
				{ t: 8.02, f: -0.4, label: 'Agamemnon takes Briseis; he leaves the fighting', turn: true },
				{ t: 8.1, f: -0.5, label: 'Turns away Agamemnon\u2019s embassy (Iliad)', meet: 'embassy' },
				{ t: 8.2, f: -1, label: 'Patroclus is killed in his armour', turn: true },
				{ t: 8.25, f: 0.4, label: 'Kills Hector and drags the body' },
				{ t: 8.29, f: 0.3, label: 'Gives Hector\u2019s body back to Priam' },
				{ t: 8.38, f: 0.8, label: 'Kills Penthesilea, then Memnon (Aethiopis)' },
				{ t: 8.45, f: -1, label: 'Shot by Paris with Apollo\u2019s help', turn: true },
				{ t: 8.47, f: 0.5, label: 'Thetis carries him to the White Island (Aethiopis). In the Odyssey he is a shade in Hades' }
			]
		},
		{
			id: 'odysseus', name: 'Odysseus', color: '#8fc0e0',
			blurb: 'The man of many turns, the one hero of Troy who gets all the way home.',
			points: [
				{ t: 6.95, f: 0.4, label: 'Proposes the suitors\u2019 oath; wins Penelope (Apollodorus)', meet: 'oath' },
				{ t: 7.15, f: -0.3, label: 'Feigns madness to dodge the war; Palamedes exposes him (Cypria)' },
				{ t: 7.2, f: 0.3, label: 'Finds Achilles on Skyros', meet: 'skyros' },
				{ t: 8.1, f: 0.2, label: 'Speaks for Agamemnon\u2019s embassy and fails', meet: 'embassy' },
				{ t: 8.55, f: 0.6, label: 'Wins Achilles\u2019 armour; Ajax kills himself, and a flower springs from his blood (Ovid)' },
				{ t: 8.65, f: 0.5, label: 'Spies in Troy as a beggar; Helen knows him', meet: 'spy' },
				{ t: 8.9, f: 0.9, label: 'The wooden horse; Troy falls', turn: true },
				{ t: 9.05, f: -0.2, label: 'Blinds Polyphemus and brings Poseidon\u2019s anger on himself' },
				{ t: 9.14, f: -0.4, label: 'Goes to the edge of the dead and speaks with the shades (Odyssey)' },
				{ t: 9.18, f: -0.9, label: 'His last crew eats the Sun\u2019s cattle and drowns', turn: true },
				{ t: 9.5, f: -0.6, label: 'Seven years on Calypso\u2019s island' },
				{ t: 9.8, f: -0.2, label: 'Home on Ithaca, disguised as a beggar' },
				{ t: 9.85, f: 0.8, label: 'Strings the bow and kills the suitors', turn: true },
				{ t: 10.4, f: -0.8, label: 'Killed by Telegonus, his son by Circe, who does not know him (Telegony)', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.05, label: 'First Chaos, then Gaia, Tartarus and Eros; in Ovid a god sorts chaos into elements', status: 'reading' },
		{ beat: 'betrayal', t: 0.7, label: 'Kronos, with Gaia\u2019s sickle, castrates his father Ouranos', status: 'reading' },
		{ beat: 'hidden-heir', t: 1.3, label: 'Zeus is hidden in a cave on Crete; Kronos swallows a stone', status: 'reading' },
		{ beat: 'golden-age', t: 1.4, label: 'The golden race lives like gods while Kronos is king, without law or ships', status: 'reading' },
		{ beat: 'fall', t: 1.9, label: 'The Titans are thrown down into Tartarus', status: 'reading' },
		{ beat: 'hubris', t: 2.35, label: 'Prometheus steals fire; Zeus answers with Pandora', who: 'prometheus', status: 'reading' },
		{ beat: 'hubris', t: 2.5, label: 'The giants pile mountain on mountain to reach the sky', status: 'reading' },
		{ beat: 'betrayal', t: 3.3, label: 'Lycaon serves Zeus human flesh', status: 'reading' },
		{ beat: 'fall', t: 3.45, label: 'Zeus floods the earth to end the race of men', status: 'reading' },
		{ beat: 'turn', t: 3.55, label: 'Deucalion and Pyrrha throw stones that become people', status: 'reading' },
		{ beat: 'call', t: 3.75, label: 'Phaethon asks for his father\u2019s chariot', status: 'reading' },
		{ beat: 'exile', t: 4.02, label: 'Cadmus is sent out to find Europa, never to come home', status: 'reading' },
		{ beat: 'fellowship', t: 5.05, label: 'The Argonauts gather to fetch the golden fleece', status: 'reading' },
		{ beat: 'sacrifice', t: 5.75, label: 'Heracles on the pyre on Oeta, rising a god', status: 'reading' },
		{ beat: 'descent', t: 5.83, label: 'Orpheus goes down to the dead', who: 'orpheus', status: 'reading' },
		{ beat: 'temptation', t: 5.97, label: 'Midas asks that all he touches turn to gold', status: 'reading' },
		{ beat: 'hidden-heir', t: 6.05, label: 'Oedipus, exposed, grows up a prince in Corinth', who: 'oedipus', status: 'reading' },
		{ beat: 'exile', t: 6.4, label: 'Oedipus, blind, driven from Thebes', who: 'oedipus', status: 'reading' },
		{ beat: 'next-generation', t: 6.9, label: 'The Epigoni, sons of the Seven, take Thebes', status: 'reading' },
		{ beat: 'temptation', t: 7.05, label: 'The judgement of Paris: Aphrodite offers him Helen', status: 'reading' },
		{ beat: 'call', t: 7.15, label: 'Odysseus feigns madness to refuse the call to Troy', who: 'odysseus', status: 'reading' },
		{ beat: 'sacrifice', t: 7.3, label: 'Iphigenia at Aulis; in the Cypria Artemis takes her away', status: 'reading' },
		{ beat: 'fall', t: 8.95, label: 'Troy is sacked', status: 'reading' },
		{ beat: 'exile', t: 8.97, label: 'Aeneas carries his father out of burning Troy', status: 'reading' },
		{ beat: 'descent', t: 9.14, label: 'Odysseus calls up the dead', who: 'odysseus', status: 'reading' },
		{ beat: 'turn', t: 9.68, label: 'Athena\u2019s vote acquits Orestes; the Furies become the Kindly Ones', status: 'reading' },
		{ beat: 'temptation', t: 9.7, label: 'Calypso offers Odysseus immortality; he chooses home', who: 'odysseus', status: 'reading' },
		{ beat: 'mentor', t: 9.75, label: 'Athena, disguised as Mentor, guides Telemachus: the word comes from here', status: 'reading' },
		{ beat: 'return', t: 9.8, label: 'Odysseus lands on Ithaca', who: 'odysseus', status: 'reading' },
		{ beat: 'restoration', t: 9.9, label: 'Athena makes peace on Ithaca between the king and the suitors\u2019 kin', status: 'reading' },
		{ beat: 'next-generation', t: 10.5, label: 'Telegonus marries Penelope and Telemachus marries Circe', status: 'reading' },
		{ beat: 'fading', t: 10.7, label: 'Zeus ends the race of demigods; gods no longer feast with men', status: 'reading' },
		{ beat: 'ending', t: 10.8, label: 'The heroes die at Thebes and Troy; a few go to the Isles of the Blessed', status: 'reading' },
		{ beat: 'long-defeat', t: 10.95, label: 'Hesiod\u2019s own iron race: toil and grief by day and night', status: 'reading' },
		{ beat: 'restoration', t: 11.93, label: 'Augustus\u2019 peace, in Ovid\u2019s Roman epilogue', status: 'reading' },
		{ beat: 'ending', t: 11.97, label: 'Caesar becomes a star; the poet boasts he will live on', status: 'reading' }
	],
	cover: {
		src: pic('cover'),
		title: 'Odysseus\u2019 men among the Laestrygonians',
		credit: 'Odyssey Landscapes, Roman wall painting from a house on the Esquiline, Rome, c. 60\u201340 BC, Vatican Library',
		licence: 'Public domain',
		kind: 'art',
		alt: 'A faded wall painting of a rocky shore: ships lie in a blue harbour beside a tall ochre rock, a woman stands by a spring while small figures in white tunics approach her, and goats graze at the water\u2019s edge.',
		t: 9.1
	},
	picturesTitle: 'Vases, marbles and later masters',
	pictures: [
		{ src: pic('goya-saturn'), title: 'Kronos (Saturn) devouring his son', credit: 'Francisco Goya, Saturn Devouring His Son, 1819\u20131823, Prado, Madrid', licence: 'Public domain', kind: 'art', alt: 'A wild-eyed, grey-haired giant looms out of darkness, gripping the bloody, headless body of a man in both hands and biting into its arm.', t: 1.5 },
		{ src: pic('pergamon-athena-alkyoneus'), title: 'Athena fights the giant Alkyoneus', credit: 'Pergamon Altar, east frieze, c. 180\u2013160 BC, Pergamon Museum, Berlin; photo Carole Raddato', licence: 'CC BY-SA 2.0', kind: 'art', alt: 'A marble relief: Athena in a long robe drags a winged giant by the hair while Gaia, his mother, rises from the ground at her feet and Nike flies in to crown her.', t: 2.5 },
		{ src: pic('cellini-perseus'), title: 'Perseus with the head of Medusa', credit: 'Benvenuto Cellini, bronze, 1545\u20131554, Loggia dei Lanzi, Florence; photo Jebulon', licence: 'CC0', kind: 'art', alt: 'A bronze statue of a nude young man in a winged helmet, standing on Medusa\u2019s body and holding up her severed, snake-haired head with a sword in his other hand.', t: 4.4 },
		{ src: pic('jason-pelias-fleece'), title: 'Jason brings the golden fleece to Pelias', credit: 'Underworld Painter, Apulian red-figure calyx krater, c. 340\u2013330 BC, Louvre (K 127)', licence: 'Public domain', kind: 'art', alt: 'A painted vase: a young man with a spear holds out a golden fleece to a bearded king on a throne, while a winged Victory flies above to crown him.', t: 5.45 },
		{ src: pic('oedipus-sphinx'), title: 'Oedipus and the Sphinx', credit: 'Oedipus Painter, Attic red-figure kylix, 470\u2013460 BC, Vatican Museums; photo Daderot', licence: 'Public domain', kind: 'art', alt: 'Inside a shallow cracked cup, a seated traveller in a broad hat looks up at a winged sphinx perched on a column.', t: 6.2 },
		{ src: pic('exekias-achilles-ajax'), title: 'Achilles and Ajax play a board game', credit: 'Exekias, Attic black-figure amphora, 540\u2013530 BC, Vatican Museums; photo Daderot', licence: 'Public domain', kind: 'art', alt: 'Two armed warriors in black figures, spears over their shoulders, lean over a low block playing a game, on a red clay vase.', t: 7.9 },
		{ src: pic('laocoon'), title: 'Laocoon and his sons', credit: 'Hagesandros, Athenodoros and Polydoros, marble, Vatican Museums', licence: 'Public domain', kind: 'art', alt: 'A marble group: a bearded priest and two boys writhe as huge serpents coil around their bodies and limbs.', t: 8.88 },
		{ src: pic('odysseus-sirens'), title: 'Odysseus and the Sirens', credit: 'Siren Painter, Attic red-figure stamnos, c. 480\u2013470 BC, British Museum (E440)', licence: 'Public domain', kind: 'art', alt: 'A black vase painted in red: a ship with oarsmen passes between rocks where bird-bodied women perch, one diving at the ship, while Odysseus is bound to the mast.', t: 9.16 }
	],
	lineage: {
		title: 'The gods, from Ouranos to Zeus\u2019s children',
		people: [
			{ id: 'ouranos', name: 'Ouranos', partners: ['gaia'] },
			{ id: 'gaia', name: 'Gaia' },
			{ id: 'kronos', name: 'Kronos', parents: ['ouranos', 'gaia'], partners: ['rhea'] },
			{ id: 'rhea', name: 'Rhea', parents: ['ouranos', 'gaia'] },
			{ id: 'iapetus', name: 'Iapetus', parents: ['ouranos', 'gaia'] },
			{ id: 'prometheus', name: 'Prometheus', parents: ['iapetus'], character: 'prometheus' },
			{ id: 'zeus', name: 'Zeus', parents: ['kronos', 'rhea'], partners: ['hera', 'leto', 'leda'] },
			{ id: 'hera', name: 'Hera', parents: ['kronos', 'rhea'] },
			{ id: 'poseidon', name: 'Poseidon', parents: ['kronos', 'rhea'] },
			{ id: 'hades', name: 'Hades', parents: ['kronos', 'rhea'] },
			{ id: 'demeter', name: 'Demeter', parents: ['kronos', 'rhea'] },
			{ id: 'persephone', name: 'Persephone', parents: ['zeus', 'demeter'] },
			{ id: 'athena', name: 'Athena', parents: ['zeus'] },
			{ id: 'leto', name: 'Leto' },
			{ id: 'apollo', name: 'Apollo', parents: ['zeus', 'leto'] },
			{ id: 'aphrodite', name: 'Aphrodite', parents: ['ouranos'], alt: { parents: ['zeus'], who: 'Homer: daughter of Zeus and Dione' } },
			{ id: 'leda', name: 'Leda' },
			{ id: 'helen', name: 'Helen', parents: ['zeus', 'leda'], alt: { parents: ['zeus'], who: 'Cypria: daughter of Zeus and Nemesis' }, character: 'helen' }
		]
	},
	forces: {
		energy: null,
		noEnergy: 'There is no single power running through the world to draw on. What moves events is the will of the gods, their favour or anger toward a mortal, and fate; in Ovid, change itself, as bodies turn into trees, birds, stones and stars.',
		divine: { name: 'Zeus, king of the gods', gloss: 'Zeus (Jupiter to the Romans) rules the other gods from Olympus, but he is one god among many, each with their own domain, and he is not all-powerful. Hesiod makes the Fates his daughters, yet in Homer he will not overrule fate even to save his son Sarpedon, and in Prometheus Bound not even Zeus can escape what is fated.', src: 'homer' },
		concepts: [
			{ name: 'Fate (moira)', gloss: 'Each mortal\u2019s allotted share of life and death, spun by the three Moirai. Hesiod calls them daughters of Night in one passage and of Zeus and Themis in another.', src: 'hesiod' },
			{ name: 'Hubris and nemesis', gloss: 'Hubris is arrogant overreaching against gods or men; nemesis is the retribution that follows. Arachne, Niobe and Marsyas challenge the gods and pay. Nemesis is also a goddess, in the Cypria the mother of Helen.', src: 'hesiod' },
			{ name: 'Kleos (undying fame)', gloss: 'Glory that lives on in song after a hero dies. Achilles chooses it: a short life with undying fame over a long one without.', src: 'homer' },
			{ name: 'Metamorphosis', gloss: 'A change of shape, Ovid\u2019s subject from his first line. It comes as punishment, rescue or reward, often fixes what a person already was, and at its height makes a mortal a god: Heracles, Aeneas, Romulus, Julius Caesar.', src: 'ovid' }
		]
	},
	misfit:
		'Greek myth has no single hero and no single text: it is many poems by many hands, most of them lost, and Ovid retells them again his own way, as a chain of hundreds of tales with no one hero line. Its world-beats run against the shared shape: the golden age comes after the first betrayal, and the flood and the sudden turn of Deucalion\u2019s stones come early. The heroic age does not end in restoration but dies out into Hesiod\u2019s iron age, and only Ovid\u2019s Roman epilogue ends with a peace and an apotheosis. Tragedy takes the place of the sudden turn, and no mentor dies to leave a hero alone.'
};
