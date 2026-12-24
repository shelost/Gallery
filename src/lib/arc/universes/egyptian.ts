import type { Universe } from '../types';

/*
 * Egyptian myth, from the dark water before creation to Horus on the throne
 * and the end Atum foretells. There is no single telling, and several
 * creation accounts stand side by side (Heliopolis, Hermopolis, Memphis);
 * the first age holds all three. Reader-facing text tells the story only;
 * `sources` and `released` keep it checkable.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order, one unit per age:
 *   0–1  Nun and the first mound      5–6  Horus in the marshes
 *   1–2  the Ennead                    6–7  Horus and Seth contend
 *   2–3  Ra's reign on earth           7–8  Horus on the throne
 *   3–4  Ra withdraws to the sky       8–9  the end foretold
 *   4–5  the murder of Osiris
 * The sun's nightly journey through the Duat is a cycle, not an event: the
 * page draws it as a saga under the band from Ra's withdrawal to the end,
 * and places the one night the Amduat describes where the cycle begins.
 */
const AGE_NAMES = [
	'Nun and the first mound',
	'The Ennead',
	'Ra\u2019s reign on earth',
	'Ra withdraws to the sky',
	'The murder of Osiris',
	'Horus in the marshes',
	'Horus and Seth contend',
	'Horus on the throne',
	'The end foretold'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(8, Math.floor(t)))];

export const egyptian: Universe = {
	id: 'egyptian',
	name: 'Egyptian mythology',
	kicker: 'From the first mound in the dark water to Horus on the throne of the living',
	nature: 'The myths of ancient Egypt: gods, creation, kingship and the dead, with several creation accounts side by side and no single telling. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#d9b35a', deep: '#211a0b', glow: '#8fb0e0' },
	mark: 'horizon',
	sources: {
		pinch: { label: 'Geraldine Pinch, Egyptian Mythology: A Guide to the Gods, Goddesses, and Traditions of Ancient Egypt (Oxford, 2002)' },
		lichtheim: { label: 'Miriam Lichtheim, Ancient Egyptian Literature, vols. I\u2013III (California, 1973\u20131980)' },
		pt: { label: 'The Ancient Egyptian Pyramid Texts, trans. James P. Allen (SBL, 2005)' },
		ct: { label: 'The Ancient Egyptian Coffin Texts, trans. R.O. Faulkner (Aris & Phillips, 1973\u20131978)' },
		bd: { label: 'The Ancient Egyptian Book of the Dead, trans. R.O. Faulkner, ed. Carol Andrews (British Museum, 1985)' },
		cow: { label: 'The Book of the Heavenly Cow (\u201cThe Destruction of Mankind\u201d), in Lichtheim, vol. II; Erik Hornung, Der \u00e4gyptische Mythos von der Himmelskuh (1982)', url: 'https://www.worldhistory.org/Book_of_the_Heavenly_Cow/' },
		contendings: { label: 'The Contendings of Horus and Seth, Papyrus Chester Beatty I, ed. A.H. Gardiner (1931); trans. in Lichtheim, vol. II', url: 'https://en.wikipedia.org/wiki/The_Contendings_of_Horus_and_Seth' },
		shabaka: { label: 'The Shabaka Stone (Memphite Theology), British Museum EA 498; trans. in Lichtheim, vol. I', url: 'https://www.britishmuseum.org/collection/object/Y_EA498' },
		amduat: { label: 'Erik Hornung and Theodor Abt, The Egyptian Amduat: The Book of the Hidden Chamber (Living Human Heritage, 2007)' },
		plutarch: { label: 'Plutarch, On Isis and Osiris (Moralia 351C\u2013384C), trans. F.C. Babbitt (Loeb, 1936)', url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Moralia/Isis_and_Osiris*/A.html' },
		metternich: { label: 'The Metternich Stela, Metropolitan Museum of Art 50.85', url: 'https://www.metmuseum.org/art/collection/search/546037' },
		bremner: { label: 'Papyrus Bremner-Rhind, British Museum EA 10188, trans. R.O. Faulkner, JEA 23\u201324 (1937\u20131938)' },
		gods: { label: 'Gods of Egypt, dir. Alex Proyas (Lionsgate, 2016)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'nun', name: 'Nun and the first mound', start: 0, end: 1, span: 'Before creation to the first gods', status: 'canon', src: 'pinch', key: true, note: 'Before anything, dark still water, Nun. A mound rises and the creator comes into being on it. At Heliopolis he is Atum; at Hermopolis eight water-forces, the Ogdoad, come before him; at Memphis Ptah speaks it all into being. The accounts stand side by side.' },
		{ id: 'ennead', name: 'The Ennead', start: 1, end: 2, span: 'Atum\u2019s children and grandchildren', status: 'canon', src: 'pt', note: 'Atum\u2019s children Shu (air) and Tefnut (moisture) bear Geb (earth) and Nut (sky); Shu lifts Nut off Geb. Nut bears Osiris, Isis, Seth and Nephthys, one on each of the five extra days of the year.' },
		{ id: 'ra-reign', name: 'Ra\u2019s reign on earth', start: 2, end: 3, span: 'The sun god as king', status: 'canon', src: 'cow', note: 'The sun god rules gods and people together. He grows old; Isis poisons him to win his secret name; people plot against him and he sends his Eye, as Hathor-Sekhmet, to kill them, then stops her with beer dyed red.' },
		{ id: 'withdraw', name: 'Ra withdraws to the sky', start: 3, end: 4, span: 'The sky is made', status: 'canon', src: 'cow', note: 'Tired of the world, Ra rises on the back of Nut as a cow, and the sky is made. Thoth becomes his deputy as the moon. From here on the sun crosses the sky by day and the Duat by night.' },
		{ id: 'osiris', name: 'The murder of Osiris', start: 4, end: 5, span: 'Osiris king, Seth his killer', status: 'canon', src: 'plutarch', key: true, note: 'Osiris rules Egypt and teaches it farming and law. Seth strikes him down on the bank at Nedyet; in one telling he tricks him into a chest at a banquet and throws it in the Nile, and it drifts to Byblos.' },
		{ id: 'marshes', name: 'Horus in the marshes', start: 5, end: 6, span: 'Isis searches and hides her son', status: 'canon', src: 'lichtheim', note: 'Isis and Nephthys search and mourn. Isis revives Osiris long enough to conceive Horus, and Osiris becomes king of the dead. She hides the child in the papyrus marshes of Khemmis.' },
		{ id: 'contendings', name: 'Horus and Seth contend', start: 6, end: 7, span: 'Eighty years before the gods', status: 'canon', src: 'contendings', key: true, note: 'Horus claims his father\u2019s throne before the Ennead and Seth fights him for it for eighty years: trials, contests, a lost eye. In another telling Geb first splits Egypt between them, then gives it all to Horus.' },
		{ id: 'horus-king', name: 'Horus on the throne', start: 7, end: 8, span: 'Horus rules the living, Osiris the dead', status: 'canon', src: 'pinch', key: true, note: 'Horus rules the living, Osiris the dead. Every king is Horus in life and becomes Osiris at death, so the myth runs on into history. The dead are judged in Osiris\u2019s hall.' },
		{ id: 'end', name: 'The end foretold', start: 8, end: 9, span: 'Atum\u2019s prophecy', status: 'canon', src: 'bd', note: 'Atum tells Osiris that one day he will destroy all he made and the world will return to Nun, with only himself and Osiris left, as serpents. It is a prophecy, never told as an event.' }
	],
	sagas: [
		{ id: 'creation', name: 'The creation accounts', start: 0, end: 1.9, status: 'estimate', src: 'pinch' },
		{ id: 'ra', name: 'The aging of Ra', start: 2.3, end: 3.6, status: 'canon', src: 'cow' },
		{ id: 'sun', name: 'The sun\u2019s nightly journey', start: 3.6, end: 9, status: 'canon', src: 'amduat' },
		{ id: 'osiris', name: 'The Osiris cycle', start: 4, end: 7.6, status: 'canon', src: 'pinch' }
	],
	works: [
		// Funerary texts, the oldest witnesses
		{ id: 'pt', title: 'Pyramid Texts', kind: 'scripture', start: 0, end: 7.6, released: -2350, releasedLabel: 'c. 2400\u20132300 BC', releasedStatus: 'estimate', status: 'canon', src: 'pt', note: 'Spells carved inside the pyramids to raise the dead king to the sky, among the stars and the sun.' },
		{ id: 'ct', title: 'Coffin Texts', kind: 'scripture', start: 0, end: 7.6, released: -1950, releasedLabel: 'c. 2100\u20131650 BC', releasedStatus: 'estimate', status: 'canon', src: 'ct', note: 'Spells painted inside coffins: Shu as the breath of life, Heka before creation, people made from the tears of the sun god.' },
		{ id: 'amduat', title: 'Amduat (What Is in the Underworld)', kind: 'scripture', start: 3.6, end: 3.95, released: -1470, releasedLabel: 'c. 1500\u20131450 BC', releasedStatus: 'estimate', saga: 'sun', status: 'canon', src: 'amduat', note: 'The sun\u2019s journey through the twelve hours of the night, the fight with Apophis and the rebirth at dawn. It describes one night, which is every night.' },
		{ id: 'bd', title: 'Book of the Dead', kind: 'scripture', start: 0, end: 8.6, released: -1550, releasedLabel: 'from c. 1550 BC', releasedStatus: 'estimate', status: 'canon', src: 'bd', note: 'Spells buried with the dead to guide them through the Duat: the weighing of the heart, and Atum\u2019s prophecy of the end.' },

		// Hymns and stories
		{ id: 'hymn', title: 'Great Hymn to Osiris (stela of Amenmose)', kind: 'poem', start: 4, end: 7.2, released: -1400, releasedLabel: 'c. 1400 BC', releasedStatus: 'estimate', saga: 'osiris', status: 'canon', src: 'lichtheim', note: 'Osiris praised as king; Isis searching for him, reviving him and conceiving Horus, and Horus crowned.' },
		{ id: 'cow', title: 'Book of the Heavenly Cow', kind: 'scripture', start: 2.6, end: 3.6, released: -1325, releasedLabel: 'c. 1325 BC', releasedStatus: 'estimate', saga: 'ra', status: 'canon', src: 'cow', note: 'Mankind\u2019s revolt, its near destruction, and Ra\u2019s withdrawal to the sky.' },
		{ id: 'name', title: 'Isis and the Name of Ra', kind: 'book', start: 2.3, end: 2.5, released: -1200, releasedLabel: 'c. 1200 BC', releasedStatus: 'estimate', saga: 'ra', status: 'canon', src: 'pinch', note: 'Isis makes a snake from Ra\u2019s spittle and earth, and cures him only for his secret name.' },
		{ id: 'contendings', title: 'The Contendings of Horus and Seth', kind: 'book', start: 6, end: 7.1, released: -1147, releasedLabel: 'c. 1147 BC', releasedStatus: 'estimate', saga: 'osiris', status: 'canon', src: 'contendings', note: 'A bawdy, comic court story: the gods bicker, Ra sulks, Seth is tricked again and again.' },

		// Late texts
		{ id: 'shabaka', title: 'Memphite Theology (Shabaka Stone)', kind: 'scripture', start: 0, end: 7.2, released: -710, releasedLabel: 'c. 710 BC', releasedStatus: 'estimate', status: 'canon', src: 'shabaka', note: 'Ptah creates the world by heart and tongue; Geb judges Horus and Seth.' },
		{ id: 'metternich', title: 'The Metternich Stela', kind: 'scripture', start: 5.7, end: 5.95, released: -350, releasedLabel: 'c. 360\u2013343 BC', releasedStatus: 'estimate', saga: 'osiris', status: 'canon', src: 'metternich', note: 'Isis tells how the child Horus was stung by a scorpion in the marshes and how Thoth, stopping the sun\u2019s boat, cured him.' },
		{ id: 'bremner', title: 'Papyrus Bremner-Rhind', kind: 'scripture', start: 0, end: 3.95, released: -310, releasedLabel: 'c. 310 BC', releasedStatus: 'estimate', status: 'canon', src: 'bremner', note: 'The creator tells how he came into being alone and made the gods; and rites to destroy Apophis, the serpent who attacks the sun each night.' },
		{ id: 'plutarch', title: 'Plutarch, On Isis and Osiris', kind: 'book', start: 1.6, end: 7.2, released: 100, releasedLabel: 'c. AD 100', releasedStatus: 'estimate', saga: 'osiris', status: 'canon', src: 'plutarch', note: 'The whole Osiris story told straight through: the chest, Byblos, the fourteen pieces, and Horus\u2019s victory.' },

		// The adaptation
		{ id: 'gods', title: 'Gods of Egypt', kind: 'film', start: 6, end: 7.2, released: 2016, status: 'adaptation', src: 'gods', note: 'A loose action-film retelling of Seth\u2019s seizure of the throne and Horus\u2019s fight to win it back, with a mortal thief added.' }
	],
	characters: [
		{
			id: 'ra', name: 'Ra',
			blurb: 'The sun god and first king, who grows old, leaves the earth, and dies and is reborn every night.',
			points: [
				{ t: 0.5, f: 0.7, label: 'Comes into being on the first mound as Atum', turn: true },
				{ t: 0.9, f: 0.7, label: 'People are born from the tears of his eye' },
				{ t: 2.1, f: 0.9, label: 'King of gods and people together' },
				{ t: 2.4, f: -0.6, label: 'Bitten by Isis\u2019s snake; gives up his secret name to be cured', meet: 'name', turn: true },
				{ t: 2.7, f: -0.4, label: 'Old, his bones silver; people plot against him' },
				{ t: 2.9, f: 0.3, label: 'Floods the fields with red beer to stop his Eye; the rest of mankind is spared' },
				{ t: 3.2, f: 0.1, label: 'Weary, rises on the back of Nut as a cow, and leaves the earth', turn: true },
				{ t: 3.7, f: -0.7, label: 'Each night sails into the Duat and fights Apophis' },
				{ t: 3.9, f: 0.6, label: 'Reborn each dawn as the scarab Khepri' },
				{ t: 6.15, f: -0.3, label: 'Insulted in court, lies down and sulks until Hathor makes him laugh' },
				{ t: 8.5, f: -0.2, label: 'As Atum, foretells that he will undo the world' }
			]
		},
		{
			id: 'osiris', name: 'Osiris',
			blurb: 'The good king murdered by his brother, who becomes ruler and judge of the dead.',
			points: [
				{ t: 1.6, f: 0.4, label: 'Born on the first of the five extra days of the year' },
				{ t: 4.1, f: 0.9, label: 'King of Egypt; teaches farming and law' },
				{ t: 4.5, f: -1, label: 'Seth strikes him down; in one telling, shuts him in a chest and throws it in the Nile', meet: 'murder', turn: true },
				{ t: 5.35, f: -1, label: 'Seth finds the body and cuts it into fourteen pieces', meet: 'pieces' },
				{ t: 5.5, f: -0.2, label: 'Isis restores him and conceives Horus by him', meet: 'conceive', turn: true },
				{ t: 5.6, f: 0.5, label: 'Goes to rule the dead in the Duat', turn: true },
				{ t: 6.9, f: 0.6, label: 'Writes from the underworld threatening the gods; the case ends', meet: 'verdict' },
				{ t: 7.5, f: 0.7, label: 'Presides as the dead are judged' }
			]
		},
		{
			id: 'isis', name: 'Isis',
			blurb: 'The most cunning of the gods, a widow, a mother and the greatest of magicians.',
			points: [
				{ t: 1.6, f: 0.4, label: 'Born on the fourth of the extra days' },
				{ t: 2.4, f: 0.7, label: 'Wins Ra\u2019s secret name, and his power, with a snake she made', meet: 'name', turn: true },
				{ t: 4.5, f: -0.8, label: 'Her husband murdered', meet: 'murder' },
				{ t: 5.2, f: -0.3, label: 'Finds the chest at Byblos, in a pillar of the king\u2019s hall' },
				{ t: 5.5, f: 0.5, label: 'As a kite, revives Osiris and conceives Horus', meet: 'conceive', turn: true },
				{ t: 5.8, f: -0.5, label: 'Hides the child in the marshes; finds him stung by a scorpion', meet: 'sting' },
				{ t: 6.3, f: 0.6, label: 'Disguised, tricks Seth into judging his own case against himself', meet: 'trick' },
				{ t: 6.35, f: -0.7, label: 'Pities Seth and frees him from her harpoon; Horus cuts off her head', meet: 'harpoon', turn: true },
				{ t: 7.1, f: 0.8, label: 'Her son is crowned', meet: 'crown' }
			]
		},
		{
			id: 'seth', name: 'Seth',
			blurb: 'The god of storm, desert and disorder, a murderer who also guards the sun.',
			points: [
				{ t: 1.6, f: 0.2, label: 'Born on the third extra day, tearing out through his mother\u2019s side' },
				{ t: 4.5, f: 0.7, label: 'Kills his brother and takes the throne', meet: 'murder', turn: true },
				{ t: 5.35, f: 0.6, label: 'Hunting by moonlight, finds the body and tears it apart', meet: 'pieces' },
				{ t: 6.1, f: 0.6, label: 'Holds the throne; Ra favours him as the strongest of the gods' },
				{ t: 6.3, f: -0.3, label: 'Tricked by Isis into condemning himself', meet: 'trick' },
				{ t: 6.45, f: 0.4, label: 'Tears out Horus\u2019s eyes', meet: 'eyes' },
				{ t: 6.6, f: -0.5, label: 'His plot to shame Horus turns on him before the gods' },
				{ t: 6.9, f: -0.7, label: 'Loses the case; the throne goes to Horus', meet: 'verdict', turn: true },
				{ t: 6.95, f: 0.2, label: 'Ra takes him into the sky to thunder' },
				{ t: 7.7, f: 0.4, label: 'Stands in the prow of Ra\u2019s boat and spears Apophis', turn: true }
			]
		},
		{
			id: 'horus', name: 'Horus',
			blurb: 'The falcon, Osiris\u2019s son and heir, whose name every living king takes.',
			points: [
				{ t: 5.5, f: 0.2, label: 'Conceived by Isis on the body of Osiris', meet: 'conceive' },
				{ t: 5.8, f: -0.8, label: 'Stung by a scorpion in the marshes; the sun stops until Thoth cures him', meet: 'sting', turn: true },
				{ t: 6.05, f: 0.2, label: 'Claims his father\u2019s throne before the Ennead' },
				{ t: 6.35, f: -0.3, label: 'Cuts off his mother\u2019s head in rage and flees to the mountains', meet: 'harpoon' },
				{ t: 6.45, f: -1, label: 'Seth tears out his eyes', meet: 'eyes', turn: true },
				{ t: 6.5, f: 0.1, label: 'Hathor heals them with gazelle\u2019s milk' },
				{ t: 6.75, f: 0.4, label: 'Wins the race of stone boats with a wooden one plastered to look like stone' },
				{ t: 7.1, f: 1, label: 'Crowned king of Egypt', meet: 'crown', turn: true },
				{ t: 7.2, f: 0.8, label: 'Gives his restored eye to Osiris' },
				{ t: 7.3, f: 0.7, label: 'Lives on as every king: each pharaoh is Horus' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.3, label: 'The first mound rises out of Nun; the creator comes into being on it', status: 'reading' },
		{ beat: 'creation', t: 0.7, label: 'Atum makes Shu and Tefnut; in Memphis, Ptah speaks the world', status: 'reading' },
		{ beat: 'golden-age', t: 2.1, label: 'Ra rules gods and people together on earth', status: 'reading' },
		{ beat: 'betrayal', t: 2.4, label: 'Isis poisons Ra for his secret name', who: 'isis', status: 'reading' },
		{ beat: 'hubris', t: 2.7, label: 'People plot against the old sun god', status: 'reading' },
		{ beat: 'fall', t: 2.8, label: 'The Eye of Ra, as Sekhmet, slaughters mankind', status: 'reading' },
		{ beat: 'fading', t: 3.2, label: 'Ra leaves the earth for the sky; gods and people part', status: 'reading' },
		{ beat: 'descent', t: 3.7, label: 'Every night the sun enters the Duat', who: 'ra', status: 'reading' },
		{ beat: 'return', t: 3.9, label: 'Every dawn the sun is reborn', who: 'ra', status: 'reading' },
		{ beat: 'betrayal', t: 4.5, label: 'Seth kills his brother Osiris', status: 'reading' },
		{ beat: 'long-defeat', t: 4.8, label: 'Seth holds the throne of Egypt', status: 'reading' },
		{ beat: 'descent', t: 5.6, label: 'Osiris becomes king of the dead', who: 'osiris', status: 'reading' },
		{ beat: 'hidden-heir', t: 5.8, label: 'Isis hides the infant Horus in the marshes of Khemmis', who: 'horus', status: 'reading' },
		{ beat: 'call', t: 6.05, label: 'Horus claims his father\u2019s throne', who: 'horus', status: 'reading' },
		{ beat: 'sacrifice', t: 6.45, label: 'Horus loses his eye, later given to Osiris as an offering', who: 'horus', status: 'reading' },
		{ beat: 'turn', t: 6.9, label: 'Osiris\u2019s letter from the underworld ends eighty years of argument', status: 'reading' },
		{ beat: 'restoration', t: 7.1, label: 'Horus crowned; ma\u2019at restored', status: 'reading' },
		{ beat: 'next-generation', t: 7.3, label: 'Every living king is Horus, every dead one Osiris', status: 'reading' },
		{ beat: 'ending', t: 8.5, label: 'Atum foretells the return of everything to Nun', status: 'reading' }
	],
	cover: {
		src: '/arc/egyptian/cover.webp',
		title: 'The judgement of the dead before Osiris',
		credit: 'Book of the Dead of Hunefer, papyrus, c. 1275 BC, British Museum',
		licence: 'Public domain',
		kind: 'art',
		alt: 'A painted papyrus frieze: jackal-headed Anubis leads the scribe Hunefer to a scale where his heart is weighed against a feather, ibis-headed Thoth writes down the result, and falcon-headed Horus presents him to Osiris enthroned under a canopy, with Isis and Nephthys behind.',
		t: 7.5
	},
	picturesTitle: 'Tomb paintings and papyri',
	pictures: [
		{
			src: '/arc/egyptian/geb-nut-shu.webp',
			title: 'Shu lifts Nut off Geb',
			credit: 'Greenfield Papyrus (Book of the Dead of Nestanebetisheru), c. 950 BC, British Museum',
			licence: 'Public domain',
			kind: 'art',
			alt: 'Ink drawing on papyrus: the sky goddess Nut arches her long body over the reclining earth god Geb, held up by the air god Shu with ram-headed helpers at his sides.',
			t: 1.5
		},
		{
			src: '/arc/egyptian/amduat-djedmutesankh.webp',
			title: 'The sun\u2019s boat in the night (Amduat)',
			credit: 'Amduat papyrus of Djedmutesankh, c. 1000–945 BC, Metropolitan Museum of Art',
			licence: 'CC0',
			kind: 'art',
			alt: 'Black ink on papyrus in two registers: rows of gods above, and below them the sun god\u2019s boat with a scarab and a canopied shrine, followed by a long serpent and a line of figures.',
			t: 3.8
		},
		{
			src: '/arc/egyptian/nefertari-isis.webp',
			title: 'Isis leads Queen Nefertari',
			credit: 'Charles K. Wilkinson, facsimile of a painting in the tomb of Nefertari (QV 66), c. 1279–1213 BC, Metropolitan Museum of Art',
			licence: 'CC0',
			kind: 'art',
			alt: 'Isis, crowned with cow horns and a red sun disc and dressed in a beaded red gown, takes the hand of Queen Nefertari in a white pleated robe and tall feathered crown, among columns of hieroglyphs.',
			t: 5.3
		},
		{
			src: '/arc/egyptian/horus-harpoons-seth.webp',
			title: 'Horus harpoons his enemy',
			credit: 'Egyptian temple relief; photograph by Karen Green, 2010',
			licence: 'CC BY-SA 2.0',
			kind: 'art',
			alt: 'A sandstone wall relief: Horus, in a tall crown, stands in a papyrus boat and drives a long harpoon downward, while smaller figures stand behind him.',
			t: 6.5
		},
		{
			src: '/arc/egyptian/sennedjem-iaru.webp',
			title: 'Sennedjem and Iineferti in the Field of Reeds',
			credit: 'Charles K. Wilkinson, 1922 facsimile of a painting in the tomb of Sennedjem (TT 1), Deir el-Medina, c. 1295–1213 BC, Metropolitan Museum of Art',
			licence: 'CC0',
			kind: 'art',
			alt: 'A tomb wall painted as a plot of land ringed by blue water: the dead couple reap tall wheat, plough with dappled oxen and walk among date palms, below a row of seated gods and a sun boat.',
			t: 7.6
		}
	],
	forces: {
		energy: { name: 'Heka', gloss: 'The power the creator used to make the world, and that gods, priests and the dead use to act on it. Often translated magic, but it was not illicit. Heka was also a god, the first thing the creator made.', src: 'ct' },
		divine: { name: 'The sun god, Ra', gloss: 'Many gods, and no one of them all-powerful: Ra grows old and can be poisoned. The creator and first king was the sun god, as Atum or Ra-Atum at Heliopolis. Memphis put Ptah first, and Thebes Amun, who as Amun-Ra became king of the gods.', src: 'pinch' },
		concepts: [
			{ name: 'Ma\u2019at and isfet', gloss: 'Ma\u2019at is right order, truth and justice, set at creation and kept by the king; isfet is the chaos always pressing in. Ma\u2019at is also a goddess, the daughter of Ra.', src: 'pinch' },
			{ name: 'The weighing of the heart', gloss: 'The dead person\u2019s heart is weighed against the feather of Ma\u2019at before Osiris, with Thoth recording. A heavy heart is eaten by Ammit; a true one goes on to the fields of reeds.', src: 'bd' },
			{ name: 'Ka and ba', gloss: 'Two parts of a person that outlive the body. The ka is the life-force, fed by offerings at the tomb; the ba, drawn as a bird with a human head, flies out by day and returns to the body.', src: 'pinch' },
			{ name: 'The daily rebirth of the sun', gloss: 'Creation is not finished once but renewed each day: the sun dies at dusk, passes through the Duat, defeats Apophis and is reborn at dawn.', src: 'amduat' }
		]
	},
	lineage: {
		title: 'The Ennead of Heliopolis and Horus',
		people: [
			{ id: 'atum', name: 'Atum-Ra', character: 'ra' },
			{ id: 'shu', name: 'Shu', parents: ['atum'], partners: ['tefnut'] },
			{ id: 'tefnut', name: 'Tefnut', parents: ['atum'] },
			{ id: 'geb', name: 'Geb', parents: ['shu', 'tefnut'], partners: ['nut'] },
			{ id: 'nut', name: 'Nut', parents: ['shu', 'tefnut'] },
			{ id: 'osiris', name: 'Osiris', parents: ['geb', 'nut'], partners: ['isis'], character: 'osiris' },
			{ id: 'isis', name: 'Isis', parents: ['geb', 'nut'], character: 'isis' },
			{ id: 'seth', name: 'Seth', parents: ['geb', 'nut'], partners: ['nephthys'], character: 'seth' },
			{ id: 'nephthys', name: 'Nephthys', parents: ['geb', 'nut'] },
			{ id: 'horus', name: 'Horus', parents: ['osiris', 'isis'], character: 'horus' },
			{ id: 'anubis', name: 'Anubis', parents: ['osiris', 'nephthys'], alt: { parents: ['atum'], who: 'Early myth: a son of Ra' } }
		]
	},
	cyclic: true,
	misfit:
		'Egyptian myth was rarely told as one story. It lives in allusions inside spells, hymns and rituals, and creation has several accounts at once. And the central shape is not a line but a circle: the sun dies and is reborn every night, so the fall, the descent and the return happen daily. Restoration comes early, with Horus crowned; after that the order is not ended but kept, by each king, and the end is only foretold.'
};
