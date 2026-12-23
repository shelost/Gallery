import type { Universe } from '../types';

/*
 * Greek myth from the older sources: Hesiod, Homer and the Homeric Hymns,
 * the Epic Cycle, Apollonius, the Athenian tragedians, and the handbook of
 * Pseudo-Apollodorus. Proposed relation to Ovid: the Metamorphoses stays its
 * own universe, as a single Latin poem of AD 8 that retells this material
 * its own way and carries it on to Rome. This band is the Greek sources it
 * drew on, centuries older, so the two can be laid side by side and the
 * same stories (the flood, the Argonauts, Troy) compared.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order, one unit per age:
 *   0–1  Chaos and the first gods      6–7   the Theban wars
 *   1–2  Kronos and the Titans          7–9   the Trojan War (7 = the wedding
 *   2–3  Zeus's order                         of Peleus, 9 = the sack)
 *   3–4  the earlier races of men       9–10  the returns home
 *   4–5  Perseus and Heracles           10–11 the end of the heroic age
 *   5–6  the voyage of the Argo
 * Ages 4 to 10 are Hesiod's fourth race, the heroes. Their order is the
 * mythic generations, not a strict sequence: Heracles sails with the Argo
 * for part of the voyage, and Helen is born while Thebes is still at war.
 * Within an age, order follows the sources (Hesiod for the gods,
 * Apollodorus and Proclus for the heroes); spacing inside an age is only
 * there to keep events in sequence.
 *
 * `released` is the composition date. Archaic dates are scholarly
 * estimates and marked so; the tragedies with dated first performances are
 * not. Survival is in each work's note: most of the Epic Cycle is lost and
 * known from Proclus' summary (the Chrestomathy, preserved by Photius and
 * in Iliad manuscripts) and fragments, cited from M.L. West, Greek Epic
 * Fragments (Loeb, 2003).
 */
const AGE_NAMES = [
	'Chaos and the first gods',
	'Kronos and the Titans',
	'Zeus\u2019s order',
	'The earlier races of men',
	'Perseus and Heracles',
	'The voyage of the Argo',
	'The Theban wars',
	'The Trojan War',
	'The Trojan War',
	'The returns home',
	'The end of the heroes'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(10, Math.floor(t)))];

const LOST = 'Lost; known from Proclus\u2019 summary and fragments.';

export const greek: Universe = {
	id: 'greek',
	name: 'Greek myth',
	kicker: 'From Chaos to the death of Odysseus, in the poems and plays that told it first',
	nature: 'Ancient Greek poems and plays, many of them lost, composed from c. 700 BC on. They give order, not dates.',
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
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'chaos', name: 'Chaos and the first gods', start: 0, end: 1, span: 'Theogony 116\u2013210', status: 'canon', src: 'hesiod', note: 'Chaos, Gaia, Tartarus and Eros; Ouranos; Kronos castrates him.' },
		{ id: 'titans', name: 'Kronos and the Titans', start: 1, end: 2, span: 'Theogony 453\u2013735', status: 'canon', src: 'hesiod', note: 'Kronos swallows his children; Zeus is hidden on Crete, returns, and wins the ten-year war with the Titans.' },
		{ id: 'zeus', name: 'Zeus\u2019s order', start: 2, end: 3, span: 'Theogony 535\u20131022; the Homeric Hymns', status: 'canon', src: 'hesiod', note: 'Prometheus and Pandora, Typhon, Zeus\u2019s marriages and the births of the Olympians.' },
		{ id: 'races', name: 'The earlier races of men', start: 3, end: 4, span: 'Works and Days 106\u2013155; Apollodorus 1.7', status: 'canon', src: 'wd', note: 'Silver and bronze. Hesiod puts the golden race under Kronos, so it sits earlier in this band. Apollodorus ends the bronze race with Deucalion\u2019s flood.' },
		{ id: 'heroes', name: 'Perseus and Heracles', start: 4, end: 5, span: 'Works and Days 156\u2013173; Apollodorus 2.4\u20132.7', status: 'canon', src: 'apollodorus', note: 'Hesiod\u2019s fourth race, the demigods, begins. Perseus kills the Gorgon; Heracles does his labours and frees Prometheus.' },
		{ id: 'argo', name: 'The Argonauts', start: 5, end: 6, span: 'Argonautica; Apollodorus 1.9.16\u201328', status: 'canon', src: 'apollonius', key: true, note: 'Jason and the Argonauts sail to Colchis for the golden fleece. Medea helps him take it, and they flee home together.' },
		{ id: 'thebes', name: 'The Theban wars', start: 6, end: 7, span: 'Oedipodeia, Thebaid, Epigoni; Apollodorus 3.5\u20133.7', status: 'canon', src: 'apollodorus', note: 'Oedipus, then the Seven against Thebes, where his sons kill each other, then the Epigoni, the sons of the Seven, who take the city.' },
		{ id: 'troy', name: 'The Trojan War', start: 7, end: 9, span: 'Cypria to the Sack of Troy', status: 'canon', src: 'proclus', key: true, note: 'Paris takes Helen from Sparta; the Greeks besiege Troy for ten years and take it with the wooden horse.' },
		{ id: 'returns', name: 'The returns home', start: 9, end: 10, span: 'Nostoi; Odyssey; Oresteia', status: 'canon', src: 'proclus', key: true, note: 'The Greek leaders\u2019 voyages home: Agamemnon is murdered on his return, and Odysseus wanders ten years before he reaches Ithaca.' },
		{ id: 'end', name: 'The end of the heroes', start: 10, end: 11, span: 'Telegony; Works and Days 167\u2013201', status: 'canon', src: 'wd', note: 'The heroes die out or go to the Isles of the Blessed; Hesiod\u2019s own iron race follows.' }
	],
	sagas: [
		{ id: 'succession', name: 'The succession myth', start: 0.3, end: 2.6, status: 'canon', src: 'hesiod' },
		{ id: 'heracles', name: 'The labours of Heracles', start: 4.2, end: 4.8, status: 'canon', src: 'apollodorus' },
		{ id: 'argo', name: 'Jason and the fleece', start: 5, end: 6, status: 'canon', src: 'apollonius' },
		{ id: 'theban', name: 'The Theban cycle', start: 6, end: 7, status: 'estimate', src: 'west' },
		{ id: 'trojan', name: 'The Trojan cycle', start: 7, end: 10.6, status: 'estimate', src: 'proclus' },
		{ id: 'atreus', name: 'The house of Atreus', start: 4.6, end: 9.7, status: 'canon', src: 'gantz' }
	],
	works: [
		// Hesiod and the Hymns
		{ id: 'theogony', title: 'Hesiod, Theogony', kind: 'poem', start: 0, end: 3, released: -700, releasedLabel: 'c. 700 BC', releasedStatus: 'estimate', saga: 'succession', status: 'canon', src: 'hesiod', note: 'Survives whole. The births of the gods and Zeus\u2019s rise to power.' },
		{ id: 'wd', title: 'Hesiod, Works and Days', kind: 'poem', start: 1.4, end: 11, released: -700, releasedLabel: 'c. 700 BC', releasedStatus: 'estimate', status: 'canon', src: 'wd', note: 'Survives whole. Prometheus and Pandora, then the five races of men, ending in Hesiod\u2019s own iron age.' },
		{ id: 'titanomachy', title: 'Titanomachy', kind: 'poem', start: 1.5, end: 2, released: -600, releasedLabel: 'c. 7th\u20136th c. BC, debated', releasedStatus: 'estimate', saga: 'succession', status: 'estimate', src: 'west', note: 'Lost; a few fragments. Attributed to Eumelus or Arctinus. Stood at the head of the Cycle.' },
		{ id: 'h-demeter', title: 'Homeric Hymn to Demeter', kind: 'poem', start: 2.6, end: 2.7, released: -600, releasedLabel: 'c. 650\u2013550 BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Survives whole. Hades takes Persephone; Demeter\u2019s grief; the Eleusinian rites.' },
		{ id: 'h-apollo', title: 'Homeric Hymn to Apollo', kind: 'poem', start: 2.7, end: 2.75, released: -550, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Survives whole. Apollo\u2019s birth on Delos and his founding of Delphi.' },
		{ id: 'h-hermes', title: 'Homeric Hymn to Hermes', kind: 'poem', start: 2.75, end: 2.8, released: -520, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Survives whole. The newborn Hermes steals Apollo\u2019s cattle and invents the lyre.' },
		{ id: 'h-aphrodite', title: 'Homeric Hymn to Aphrodite', kind: 'poem', start: 6.93, end: 6.95, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', status: 'canon', src: 'hymns', note: 'Survives whole. Aphrodite and Anchises; she foretells Aeneas, who carries the story into Ovid\u2019s.' },

		// The age of heroes
		{ id: 'argonautica', title: 'Apollonius, Argonautica', kind: 'poem', start: 5, end: 6, released: -250, releasedLabel: 'c. 3rd c. BC', releasedStatus: 'estimate', saga: 'argo', status: 'canon', src: 'apollonius', note: 'Survives whole, in four books. A learned Hellenistic epic; the older Argonaut poems are lost.' },
		{ id: 'oedipodeia', title: 'Oedipodeia', kind: 'poem', start: 6.05, end: 6.4, released: -650, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost; a handful of fragments. 6,600 verses, attributed to Cinaethon of Sparta.' },
		{ id: 'ot', title: 'Sophocles, Oedipus Tyrannus', kind: 'play', start: 6.3, end: 6.38, released: -429, releasedLabel: 'c. 429 BC', releasedStatus: 'estimate', saga: 'theban', status: 'canon', src: 'sophocles', note: 'Survives whole. A play; the date is inferred, not recorded.' },
		{ id: 'oc', title: 'Sophocles, Oedipus at Colonus', kind: 'play', start: 6.45, end: 6.5, released: -401, releasedLabel: '401 BC', saga: 'theban', status: 'canon', src: 'sophocles', note: 'Survives whole. Staged after Sophocles\u2019 death.' },
		{ id: 'thebaid', title: 'Thebaid', kind: 'poem', start: 6.5, end: 6.8, released: -625, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost; fragments only. About 7,000 verses; some ancient writers gave it to Homer. The Seven against Thebes.' },
		{ id: 'seven', title: 'Aeschylus, Seven against Thebes', kind: 'play', start: 6.72, end: 6.76, released: -467, releasedLabel: '467 BC', saga: 'theban', status: 'canon', src: 'aeschylus', note: 'Survives whole; the last play of a trilogy whose first two plays are lost.' },
		{ id: 'antigone', title: 'Sophocles, Antigone', kind: 'play', start: 6.76, end: 6.8, released: -441, releasedLabel: 'c. 441 BC', releasedStatus: 'estimate', saga: 'theban', status: 'canon', src: 'sophocles', note: 'Survives whole.' },
		{ id: 'epigoni', title: 'Epigoni', kind: 'poem', start: 6.85, end: 6.97, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'theban', status: 'estimate', src: 'west', note: 'Lost; fewer than ten fragments. About 7,000 verses, given to Homer or to Antimachus of Teos. The sons of the Seven take Thebes.' },

		// The Trojan cycle, in Proclus' order
		{ id: 'cypria', title: 'Cypria', kind: 'poem', start: 7, end: 8, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Eleven books, attributed to Stasinus of Cyprus. Zeus\u2019s plan, the judgement of Paris, Aulis and nine years of war.' },
		{ id: 'iliad', title: 'Homer, Iliad', kind: 'poem', start: 8, end: 8.3, released: -700, releasedLabel: 'c. 750\u2013650 BC', releasedStatus: 'estimate', saga: 'trojan', status: 'canon', src: 'homer', note: 'Survives whole, in 24 books. A few weeks in the tenth year: the wrath of Achilles.' },
		{ id: 'aethiopis', title: 'Aethiopis', kind: 'poem', start: 8.3, end: 8.5, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Five books, attributed to Arctinus of Miletus. Penthesilea, Memnon, the death of Achilles.' },
		{ id: 'little-iliad', title: 'Little Iliad', kind: 'poem', start: 8.5, end: 8.85, released: -620, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Four books, attributed to Lesches. The contest for Achilles\u2019 arms, Philoctetes, the wooden horse.' },
		{ id: 'iliou-persis', title: 'Sack of Troy (Iliou Persis)', kind: 'poem', start: 8.85, end: 9, released: -650, releasedLabel: 'c. 7th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Two books, attributed to Arctinus. Laocoon, the fall of the city, Astyanax and Polyxena killed.' },
		{ id: 'nostoi', title: 'Nostoi (Returns)', kind: 'poem', start: 9, end: 9.6, released: -600, releasedLabel: 'c. 7th\u20136th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Five books, attributed to Agias of Troezen. The Greek leaders\u2019 voyages home, ending with Agamemnon\u2019s murder and Orestes\u2019 revenge.' },
		{ id: 'odyssey', title: 'Homer, Odyssey', kind: 'poem', start: 9, end: 9.95, released: -675, releasedLabel: 'c. 725\u2013650 BC', releasedStatus: 'estimate', saga: 'trojan', status: 'canon', src: 'homer', note: 'Survives whole, in 24 books. Told in the tenth year after Troy, with the wanderings in flashback.' },
		{ id: 'telegony', title: 'Telegony', kind: 'poem', start: 10, end: 10.6, released: -566, releasedLabel: 'c. 6th c. BC', releasedStatus: 'estimate', saga: 'trojan', status: 'estimate', src: 'proclus', note: LOST + ' Two books, by Eugammon of Cyrene. Odysseus killed by Telegonus, his son by Circe. The last poem of the Cycle.' },
		{ id: 'oresteia', title: 'Aeschylus, Oresteia', kind: 'play', start: 9.05, end: 9.7, released: -458, releasedLabel: '458 BC', saga: 'atreus', status: 'canon', src: 'aeschylus', note: 'Survives whole: Agamemnon, Libation Bearers, Eumenides. The only Greek tragic trilogy that survives entire; its satyr play is lost.' },

		// The handbook
		{ id: 'bibliotheke', title: 'Pseudo-Apollodorus, Library (Bibliotheke)', kind: 'book', start: 0, end: 10.6, released: 150, releasedLabel: 'c. 1st\u20132nd c. AD', releasedStatus: 'estimate', status: 'canon', src: 'apollodorus', note: 'Survives in part. The full text breaks off in the story of Theseus (3.16); the Trojan War and the returns survive only in a later epitome. A prose handbook, not by the Athenian scholar Apollodorus.' }
	],
	characters: [
		{
			id: 'prometheus', name: 'Prometheus', color: '#e8a070',
			blurb: 'The Titan who tricks Zeus for mankind and is chained for it.',
			points: [
				{ t: 2.2, f: 0.5, label: 'Shapes men from water and earth (Apollodorus 1.7.1)' },
				{ t: 2.3, f: 0.6, label: 'Tricks Zeus over the shares of the sacrifice at Mekone (Theogony 535)' },
				{ t: 2.35, f: 0.7, label: 'Steals fire back for men in a fennel stalk', turn: true },
				{ t: 2.4, f: -0.9, label: 'Chained to a pillar; an eagle eats his liver each day (Theogony 521)', turn: true },
				{ t: 3.8, f: -0.6, label: 'Warns his son Deucalion to build a chest before the flood (Apollodorus 1.7.2)' },
				{ t: 4.5, f: 0.5, label: 'Heracles shoots the eagle and sets him free (Theogony 526)', turn: true }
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
				{ t: 8.05, f: -0.4, label: 'On the walls, names the Greek leaders and blames herself (Iliad 3)' },
				{ t: 8.6, f: -0.6, label: 'Paris dies; she is given to his brother Deiphobus' },
				{ t: 8.65, f: -0.1, label: 'Knows Odysseus when he slips into Troy as a beggar, and keeps his secret', meet: 'spy' },
				{ t: 8.95, f: 0.2, label: 'Menelaus finds her in the sack and drops his sword', turn: true },
				{ t: 9.75, f: 0.6, label: 'Back in Sparta, hosts Telemachus (Odyssey 4)' }
			]
		},
		{
			id: 'achilles', name: 'Achilles', color: '#e8d070',
			blurb: 'Given the choice of a long quiet life or a short famous one.',
			points: [
				{ t: 7, f: 0.5, label: 'Born to Thetis and Peleus; raised by the centaur Chiron' },
				{ t: 7.2, f: 0.2, label: 'Hidden among the girls on Skyros; Odysseus finds him (Apollodorus 3.13.8)', meet: 'skyros' },
				{ t: 7.8, f: 0.4, label: 'Wants to see Helen; the goddesses arrange it', meet: 'see-helen' },
				{ t: 8.02, f: -0.4, label: 'Agamemnon takes Briseis; he leaves the fighting', turn: true },
				{ t: 8.1, f: -0.5, label: 'Turns away Agamemnon\u2019s embassy (Iliad 9)', meet: 'embassy' },
				{ t: 8.2, f: -1, label: 'Patroclus is killed in his armour', turn: true },
				{ t: 8.25, f: 0.4, label: 'Kills Hector and drags the body' },
				{ t: 8.29, f: 0.3, label: 'Gives Hector\u2019s body back to Priam (Iliad 24)' },
				{ t: 8.38, f: 0.8, label: 'Kills Penthesilea, then Memnon (Aethiopis)' },
				{ t: 8.45, f: -1, label: 'Shot by Paris with Apollo\u2019s help', turn: true },
				{ t: 8.47, f: 0.5, label: 'Thetis carries him to the White Island (Aethiopis). In the Odyssey he is a shade in Hades' }
			]
		},
		{
			id: 'odysseus', name: 'Odysseus', color: '#8fc0e0',
			blurb: 'The man of many turns, the one hero of Troy who gets all the way home.',
			points: [
				{ t: 6.95, f: 0.4, label: 'Proposes the suitors\u2019 oath; wins Penelope (Apollodorus 3.10.9)', meet: 'oath' },
				{ t: 7.15, f: -0.3, label: 'Feigns madness to dodge the war; Palamedes exposes him (Cypria)' },
				{ t: 7.2, f: 0.3, label: 'Finds Achilles on Skyros', meet: 'skyros' },
				{ t: 8.1, f: 0.2, label: 'Speaks for Agamemnon\u2019s embassy and fails', meet: 'embassy' },
				{ t: 8.55, f: 0.6, label: 'Wins Achilles\u2019 armour; Ajax kills himself (Little Iliad)' },
				{ t: 8.65, f: 0.5, label: 'Spies in Troy as a beggar; Helen knows him', meet: 'spy' },
				{ t: 8.9, f: 0.9, label: 'The wooden horse; Troy falls', turn: true },
				{ t: 9.05, f: -0.2, label: 'Blinds Polyphemus and brings Poseidon\u2019s anger on himself' },
				{ t: 9.14, f: -0.4, label: 'Goes to the edge of the dead and speaks with the shades (Odyssey 11)' },
				{ t: 9.18, f: -0.9, label: 'His last crew eats the Sun\u2019s cattle and drowns', turn: true },
				{ t: 9.5, f: -0.6, label: 'Seven years on Calypso\u2019s island' },
				{ t: 9.8, f: -0.2, label: 'Home on Ithaca, disguised as a beggar' },
				{ t: 9.85, f: 0.8, label: 'Strings the bow and kills the suitors', turn: true },
				{ t: 10.4, f: -0.8, label: 'Killed by Telegonus, his son by Circe, who does not know him (Telegony)', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.05, label: 'First Chaos, then Gaia, Tartarus and Eros (Theogony 116)', status: 'reading' },
		{ beat: 'betrayal', t: 0.7, label: 'Kronos, with Gaia\u2019s sickle, castrates his father Ouranos', status: 'reading' },
		{ beat: 'hidden-heir', t: 1.3, label: 'Zeus is hidden in a cave on Crete; Kronos swallows a stone', status: 'reading' },
		{ beat: 'golden-age', t: 1.4, label: 'Hesiod\u2019s golden race lives like gods while Kronos is king', status: 'reading' },
		{ beat: 'fall', t: 1.9, label: 'The Titans are thrown down into Tartarus', status: 'reading' },
		{ beat: 'hubris', t: 2.35, label: 'Prometheus steals fire; Zeus answers with Pandora', who: 'prometheus', status: 'reading' },
		{ beat: 'fall', t: 3.8, label: 'Zeus floods the earth to end the bronze race', status: 'reading' },
		{ beat: 'fellowship', t: 5.05, label: 'The Argonauts gather to fetch the golden fleece', status: 'reading' },
		{ beat: 'hidden-heir', t: 6.05, label: 'Oedipus, exposed, grows up a prince in Corinth', who: 'oedipus', status: 'reading' },
		{ beat: 'exile', t: 6.4, label: 'Oedipus, blind, driven from Thebes', who: 'oedipus', status: 'reading' },
		{ beat: 'next-generation', t: 6.9, label: 'The Epigoni, sons of the Seven, take Thebes', status: 'reading' },
		{ beat: 'temptation', t: 7.05, label: 'The judgement of Paris: Aphrodite offers him Helen', status: 'reading' },
		{ beat: 'call', t: 7.15, label: 'Odysseus feigns madness to refuse the call to Troy', who: 'odysseus', status: 'reading' },
		{ beat: 'sacrifice', t: 7.3, label: 'Iphigenia at Aulis; in the Cypria Artemis takes her away', status: 'reading' },
		{ beat: 'fall', t: 8.95, label: 'Troy is sacked', status: 'reading' },
		{ beat: 'descent', t: 9.14, label: 'Odysseus calls up the dead', who: 'odysseus', status: 'reading' },
		{ beat: 'turn', t: 9.68, label: 'Athena\u2019s vote acquits Orestes; the Furies become the Kindly Ones', status: 'reading' },
		{ beat: 'temptation', t: 9.7, label: 'Calypso offers Odysseus immortality; he chooses home', who: 'odysseus', status: 'reading' },
		{ beat: 'mentor', t: 9.75, label: 'Athena, disguised as Mentor, guides Telemachus: the word comes from here', status: 'reading' },
		{ beat: 'return', t: 9.8, label: 'Odysseus lands on Ithaca', who: 'odysseus', status: 'reading' },
		{ beat: 'restoration', t: 9.9, label: 'Athena makes peace on Ithaca between the king and the suitors\u2019 kin', status: 'reading' },
		{ beat: 'next-generation', t: 10.5, label: 'Telegonus marries Penelope and Telemachus marries Circe', status: 'reading' },
		{ beat: 'fading', t: 10.7, label: 'Zeus ends the race of demigods; gods no longer feast with men', status: 'reading' },
		{ beat: 'ending', t: 10.8, label: 'The heroes die at Thebes and Troy; a few go to the Isles of the Blessed', status: 'reading' },
		{ beat: 'long-defeat', t: 10.95, label: 'Hesiod\u2019s own iron race: toil and grief by day and night', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'There is no single power running through the world to draw on. What moves events is the will of the gods, their favour or anger toward a mortal, and fate.',
		divine: { name: 'Zeus, king of the gods', gloss: 'Zeus rules the other gods from Olympus, but he is one god among many, each with their own domain, and he is not all-powerful. Hesiod makes the Fates his daughters (Theogony 904), yet in Homer he will not overrule fate even to save his son Sarpedon (Iliad 16), and in Prometheus Bound not even Zeus can escape what is fated.', src: 'homer' },
		concepts: [
			{ name: 'Fate (moira)', gloss: 'Each mortal\u2019s allotted share of life and death, spun by the three Moirai. Hesiod calls them daughters of Night in one passage and of Zeus and Themis in another.', src: 'hesiod' },
			{ name: 'Hubris and nemesis', gloss: 'Hubris is arrogant overreaching against gods or men; nemesis is the righteous retribution that follows. Nemesis is also a goddess, in the Cypria the mother of Helen.', src: 'hesiod' },
			{ name: 'Kleos (undying fame)', gloss: 'Glory that lives on in song after a hero dies. Achilles chooses it: a short life with undying fame over a long one without (Iliad 9).', src: 'homer' },
			{ name: 'Xenia (guest-friendship)', gloss: 'The sacred bond between host and guest, protected by Zeus. Paris breaks it by taking Helen from Menelaus\u2019 house; the suitors abuse it in Odysseus\u2019 hall.', src: 'homer' }
		]
	},
	misfit:
		'Greek myth has no single hero and no single text: it is many poems by many hands, most of them lost, and the same story is told differently in each. Its world-beats run backwards against the shared shape: the golden age comes after the first betrayal, the heroic age does not end in restoration but simply dies out, and the long defeat, Hesiod\u2019s iron age, is where the poet stands at the end. Tragedy takes the place of the sudden turn, and no mentor dies to leave a hero alone.'
};
