import type { GeoMap, World } from './index';

/*
 * Two real-world maps, switched like ages: Greece and the Aegean (the main
 * one, shown first) and the voyages west, from Carthage and Latium to Troy,
 * for the Odyssey\u2019s wanderings, the Argo\u2019s way home and Ovid\u2019s
 * Aeneas and Rome. One map wide enough for both would shrink the Aegean to a
 * third of the board.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, checked December
 * 2026), Wikidata where Wikipedia had none, and Pleiades for ancient sites
 * (Aulis, Leibethra, Maroneia, Anaphe, Kios, Pithekoussai, Neapolis,
 * Charybdis). Odysseus\u2019 stops off the known map are the ancient
 * identifications, each named with who made it, and marked uncertain.
 * Story references: Homer by book and line, Apollonius\u2019 Argonautica by
 * book and line, Ovid\u2019s Metamorphoses by book and line (Latin text on
 * The Latin Library). t values are the moments on the timeline in
 * universes/greek.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const P = (id: number, name: string) => `Pleiades ${id} (${name})`;
const WD = (title: string) => `Wikidata: ${title}`;

const AEGEAN: GeoMap = {
	box: [17.6, 34.5, 33.4, 42.0],
	period:
		'Coasts are today\u2019s, except the bay below Troy, which reached close to the citadel before the Scamander silted it, and Lake Copais in Boeotia, drained in the 1880s; both are drawn as they were.',
	places: [
		// Gods and the beginning
		{ name: 'Mount Olympus', lon: 22.3586, lat: 40.0856, kind: 'holy', rank: 1, t: 2.0, src: W('Mount Olympus'), note: 'Home of Zeus and the gods once the Titans are beaten.' },
		{ name: 'Mount Othrys', lon: 22.7097, lat: 39.0169, kind: 'nature', rank: 3, t: 1.8, src: W('Mount Othrys'), note: 'The Titans\u2019 stronghold through the ten-year war with Zeus.' },
		{ name: 'Mount Ossa', lon: 22.6869, lat: 39.7969, kind: 'nature', rank: 3, t: 2.5, src: W('Mount Ossa (Greece)'), note: 'The giants pile Ossa on Olympus and Pelion on Ossa to climb the sky.' },
		{ name: 'Pallene (Phlegra)', lon: 23.4334, lat: 40.0229, kind: 'battle', rank: 3, t: 2.5, uncertain: true, src: W('Kassandra, Chalkidiki'), note: 'Phlegra, where the gods fight the giants, was placed on this peninsula by Herodotus and others; some put it in Italy.' },
		{ name: 'Psychro cave (Dikte)', lon: 25.4451, lat: 35.1629, kind: 'holy', rank: 2, t: 1.3, uncertain: true, src: W('Psychro Cave'), note: 'Rhea hides the baby Zeus from Kronos in a Cretan cave; this is the cave most often named as Dikte\u2019s.' },
		{ name: 'Idaean cave', lon: 24.7725, lat: 35.2267, kind: 'holy', rank: 3, t: 1.3, uncertain: true, src: W('Mount Ida (Crete)'), note: 'The other cave named as Zeus\u2019s nursery, on Crete\u2019s Mount Ida.' },
		{ name: 'Kythera', lon: 22.9975, lat: 36.2575, kind: 'holy', rank: 3, t: 0.7, src: W('Kythira'), note: 'Aphrodite, born of the sea foam, comes first to Kythera, Hesiod says.' },
		{ name: 'Petra tou Romiou', lon: 32.627, lat: 34.6635, kind: 'nature', rank: 3, t: 0.72, uncertain: true, src: W('Petra tou Romiou'), note: 'The rock on Cyprus where tradition lands Aphrodite from the foam.' },
		{ name: 'Delos', lon: 25.2711, lat: 37.3933, kind: 'holy', rank: 2, t: 2.7, src: W('Delos'), note: 'The floating island where Leto gives birth to Apollo and Artemis; Aeneas stops here with King Anius.' },
		{ name: 'Delphi', lon: 22.5013, lat: 38.4823, kind: 'holy', rank: 1, t: 2.72, src: W('Delphi'), note: 'Apollo kills the Python and founds his oracle, the navel of the world, which later tells Oedipus his fate.' },
		{ name: 'Mount Parnassus', lon: 22.6242, lat: 38.5358, kind: 'nature', rank: 2, t: 3.55, src: W('Mount Parnassus'), note: 'Deucalion and Pyrrha\u2019s boat comes to rest on its peak when the flood goes down.' },
		{ name: 'Mount Helicon', lon: 22.8225, lat: 38.3528, kind: 'holy', rank: 3, src: W('Mount Helicon'), note: 'The Muses\u2019 mountain, where they meet Hesiod; Pegasus strikes the spring Hippocrene from it.' },
		{ name: 'Eleusis', lon: 23.5333, lat: 38.0333, kind: 'holy', rank: 2, t: 2.6, src: W('Elefsina'), note: 'Demeter, searching for Persephone, rests here and founds her mysteries.' },
		{ name: 'Mount Lykaion', lon: 21.975, lat: 37.4569, kind: 'holy', rank: 3, t: 3.3, src: W('Mount Lykaion'), note: 'Lycaon, king of Arcadia, serves Zeus human flesh and is turned into a wolf.' },
		{ name: 'Vale of Tempe', lon: 22.566, lat: 39.877, kind: 'nature', rank: 2, t: 3.65, src: W('Vale of Tempe'), note: 'Ovid\u2019s home of the river Peneus, whose daughter Daphne becomes a laurel to escape Apollo.' },
		{ name: 'Ladon river', lon: 21.8203, lat: 37.5931, kind: 'nature', rank: 3, t: 3.7, src: W('Ladon (river)'), note: 'The nymph Syrinx, fleeing Pan, becomes reeds by the Ladon, and Pan makes his pipes from them.' },
		{ name: 'Gortyn', lon: 24.9469, lat: 35.0631, kind: 'town', rank: 3, t: 3.95, src: W('Gortyn'), note: 'Zeus, as a bull, brings Europa to Crete; Gortyn showed the plane tree where he lay with her.' },
		// Cadmus, Thebes and Boeotia
		{ name: 'Thebes', lon: 23.3178, lat: 38.3208, kind: 'capital', rank: 1, t: 4.05, src: W('Thebes, Greece'), note: 'Cadmus founds it from the dragon\u2019s teeth; later Oedipus, the Seven against Thebes and Antigone.' },
		{ name: 'Mount Cithaeron', lon: 23.2492, lat: 38.1842, kind: 'nature', rank: 2, t: 6.05, src: W('Cithaeron'), note: 'Actaeon is torn by his hounds and Pentheus by the Maenads here; Oedipus is left on it as a baby.' },
		{ name: 'Aulis', lon: 23.5937, lat: 38.4303, kind: 'port', rank: 2, t: 7.3, src: P(579889, 'Aulis'), note: 'The Greek fleet waits for wind; Agamemnon sacrifices Iphigenia to Artemis.' },
		{ name: 'Colonus', lon: 23.7219, lat: 37.9991, kind: 'holy', rank: 3, t: 6.47, src: W('Colonus (Attica)'), note: 'The blind Oedipus dies in the grove of the Furies and becomes a guardian of Athens.' },
		// Perseus, Heracles and the Argolid
		{ name: 'Argos', lon: 22.7167, lat: 37.6167, kind: 'capital', rank: 2, t: 4.35, src: W('Argos, Peloponnese'), note: 'Io\u2019s home; Danae bears Perseus here; the Seven march out from it against Thebes.' },
		{ name: 'Seriphos', lon: 24.5, lat: 37.15, kind: 'realm', rank: 3, t: 4.4, src: W('Serifos'), note: 'Danae and the baby Perseus wash up here in a chest; he turns the king to stone with the Gorgon\u2019s head.' },
		{ name: 'Mycenae', lon: 22.7575, lat: 37.7303, kind: 'capital', rank: 1, t: 9.3, src: W('Mycenae'), note: 'Perseus\u2019s city, then Agamemnon\u2019s, where he is killed on his homecoming.' },
		{ name: 'Tiryns', lon: 22.8, lat: 37.5994, kind: 'fortress', rank: 3, t: 4.6, src: W('Tiryns'), note: 'Eurystheus\u2019s seat, from which Heracles is sent on his labours.' },
		{ name: 'Nemea', lon: 22.7103, lat: 37.8089, kind: 'battle', rank: 3, t: 4.62, src: W('Nemea'), note: 'First labour: Heracles strangles the lion whose skin no blade could cut.' },
		{ name: 'Lerna', lon: 22.7167, lat: 37.55, kind: 'battle', rank: 3, t: 4.64, src: W('Lerna'), note: 'Second labour: the marsh where Heracles kills the many-headed Hydra.' },
		{ name: 'Mount Erymanthos', lon: 21.8333, lat: 37.9667, kind: 'nature', rank: 3, t: 4.66, src: W('Mount Erymanthos'), note: 'Heracles catches the boar alive in the snow.' },
		{ name: 'Stymphalos', lon: 22.4611, lat: 37.8511, kind: 'battle', rank: 3, t: 4.68, src: W('Lake Stymphalia'), note: 'Heracles drives the man-eating birds off the lake.' },
		{ name: 'Elis', lon: 21.3749, lat: 37.8913, kind: 'capital', rank: 3, t: 4.7, src: W('Elis (city)'), note: 'King Augeas\u2019 stables, which Heracles cleans by turning two rivers through them.' },
		{ name: 'Olympia', lon: 21.63, lat: 37.6383, kind: 'holy', rank: 2, src: W('Olympia, Greece'), note: 'Pelops wins Hippodamia in the chariot race; the river Alpheus runs past, chasing Arethusa under the sea to Sicily.' },
		{ name: 'Cape Taenarum', lon: 22.4825, lat: 36.3889, kind: 'holy', rank: 2, t: 5.83, src: W('Cape Matapan'), note: 'A way down to Hades: Heracles drags Cerberus up through it, and Orpheus goes down by it for Eurydice.' },
		{ name: 'Mount Oeta', lon: 22.2886, lat: 38.8286, kind: 'holy', rank: 2, t: 5.75, src: W('Mount Oeta'), note: 'Heracles, burning in the poisoned shirt, builds his own pyre on the summit and rises a god.' },
		{ name: 'Trachis', lon: 22.4349, lat: 38.7903, kind: 'town', rank: 3, t: 5.74, src: WD('Trachis'), note: 'Heracles\u2019 last home, where Deianira sends him the shirt soaked in Nessus\u2019 blood.' },
		{ name: 'Celaenae', lon: 30.1667, lat: 38.0667, kind: 'town', rank: 3, t: 4.5, src: W('Celaenae'), note: 'The satyr Marsyas challenges Apollo with the pipes, loses, and is flayed; his blood becomes a river.' },
		{ name: 'Mount Sipylus', lon: 27.4547, lat: 38.5672, kind: 'nature', rank: 2, t: 4.52, src: W('Mount Sipylus'), note: 'Niobe, who boasted of her fourteen children, weeps forever here as a rock.' },
		{ name: 'Hypaepa', lon: 27.9719, lat: 38.2311, kind: 'town', rank: 3, t: 4.48, src: W('Hypaepa'), note: 'Arachne\u2019s small Lydian town; she weaves against Athena and becomes a spider.' },
		// The Argo
		{ name: 'Iolcus', lon: 22.9833, lat: 39.3833, kind: 'capital', rank: 2, t: 5.05, src: W('Iolcus'), note: 'Jason\u2019s home and Pelias\u2019 city; Medea tricks Pelias\u2019 daughters into killing him.' },
		{ name: 'Pagasae', lon: 22.9307, lat: 39.3129, kind: 'port', rank: 3, t: 5.05, src: W('Pagasae'), note: 'The harbour where the Argo is built and launched, and where she comes home.' },
		{ name: 'Mount Pelion', lon: 23.0464, lat: 39.4386, kind: 'nature', rank: 2, t: 7, src: W('Pelion'), note: 'The centaur Chiron\u2019s cave; Peleus marries Thetis here and Eris throws the golden apple.' },
		{ name: 'Lemnos', lon: 25.25, lat: 39.9167, kind: 'realm', rank: 2, t: 5.08, src: W('Lemnos'), note: 'The Argonauts\u2019 first stop, an island of women; later Philoctetes is left there with his wound.' },
		{ name: 'Samothrace', lon: 25.5875, lat: 40.45, kind: 'holy', rank: 3, t: 5.09, src: W('Samothrace'), note: 'Orpheus has the crew initiated into the mysteries here.' },
		{ name: 'Cyzicus', lon: 27.8706, lat: 40.3878, kind: 'town', rank: 3, t: 5.11, src: W('Cyzicus'), note: 'The Argonauts kill their host King Cyzicus by mistake in a night battle.' },
		{ name: 'Cius', lon: 29.1564, lat: 40.4325, kind: 'town', rank: 3, t: 5.13, src: P(511385, 'Prusias ad Mare/Kios'), note: 'Hylas is pulled into a spring by a nymph; Heracles stays behind searching for him.' },
		{ name: 'Salmydessus', lon: 28.0911, lat: 41.6372, kind: 'town', rank: 3, t: 5.15, uncertain: true, src: W('Salmydessus'), note: 'Blind Phineus, tormented by the Harpies; later writers put his house here.' },
		{ name: 'Clashing Rocks', lon: 29.1167, lat: 41.2333, kind: 'nature', rank: 2, t: 5.2, uncertain: true, src: W('Rumelifeneri, Istanbul'), note: 'The Argo slips between the rocks with a dove\u2019s help; Herodotus and Strabo set them at the Bosporus mouth.' },
		{ name: 'Thynias', lon: 28.0275, lat: 41.8898, kind: 'holy', rank: 3, t: 5.21, src: W('Thynias'), note: 'Apollo appears to the crew at dawn on this little island.' },
		{ name: 'Acherusian cape', lon: 31.4147, lat: 41.2847, kind: 'holy', rank: 3, t: 5.22, src: W('Heraclea Pontica'), note: 'Among the Mariandyni, a cave down to Hades, by which some said Heracles brought up Cerberus.' },
		{ name: 'Phasis', lon: 41.6667, lat: 42.15, kind: 'port', rank: 2, t: 5.3, src: W('Phasis (town)'), note: 'The Argo rows up the river Phasis into Colchis.' },
		{ name: 'Aia (Kutaisi)', lon: 42.7, lat: 42.25, kind: 'capital', rank: 2, t: 5.35, uncertain: true, src: W('Kutaisi'), note: 'King Aeetes\u2019 city, where the fleece hangs in the grove of Ares; Georgian tradition places it at Kutaisi.' },
		{ name: 'Mount Kazbek', lon: 44.5183, lat: 42.6992, kind: 'nature', rank: 3, t: 2.4, uncertain: true, src: W('Mount Kazbek'), note: 'Prometheus is chained on a Caucasian peak; Georgian legend names Kazbek. Aeschylus puts the rock in Scythia.' },
		// Theseus, Crete, Calydon
		{ name: 'Athens', lon: 23.7261, lat: 37.9717, kind: 'capital', rank: 1, t: 5.6, src: W('Acropolis of Athens'), note: 'Athena\u2019s city: Theseus comes to his father Aegeus here, and Orestes is tried and set free.' },
		{ name: 'Areopagus', lon: 23.7236, lat: 37.9722, kind: 'holy', rank: 3, t: 9.68, src: W('Areopagus'), note: 'Athena\u2019s court acquits Orestes; the Furies become the Kindly Ones.' },
		{ name: 'Troezen', lon: 23.35, lat: 37.4833, kind: 'town', rank: 3, t: 5.56, src: W('Troezen'), note: 'Theseus grows up here and lifts the rock that hides his father\u2019s sword.' },
		{ name: 'Megara', lon: 23.3444, lat: 37.9964, kind: 'town', rank: 3, t: 5.6, src: W('Megara'), note: 'Scylla cuts her father Nisus\u2019 purple lock and gives the city to Minos.' },
		{ name: 'Aegina', lon: 23.49, lat: 37.73, kind: 'realm', rank: 3, src: W('Aegina'), note: 'King Aeacus\u2019 island, repeopled after a plague with ants turned into men, the Myrmidons.' },
		{ name: 'Knossos', lon: 25.1631, lat: 35.2981, kind: 'capital', rank: 1, t: 5.65, src: W('Knossos'), note: 'Minos\u2019s palace, Daedalus\u2019 labyrinth and the Minotaur, killed by Theseus.' },
		{ name: 'Naxos', lon: 25.4039, lat: 37.0875, kind: 'realm', rank: 2, t: 5.67, src: W('Naxos'), note: 'Theseus leaves Ariadne asleep on the shore; Dionysus finds her and sets her crown in the stars.' },
		{ name: 'Calydon', lon: 21.5331, lat: 38.3724, kind: 'battle', rank: 2, t: 5.7, src: W('Calydon'), note: 'The hunt for the great boar, Atalanta\u2019s first blood, and Meleager\u2019s death by his mother\u2019s firebrand.' },
		{ name: 'Achelous river', lon: 21.1014, lat: 38.3314, kind: 'nature', rank: 3, t: 5.72, src: W('Achelous River'), note: 'The river god wrestles Heracles for Deianira and loses a horn, which becomes the horn of plenty.' },
		// Orpheus, Midas, Cyprus
		{ name: 'Leibethra', lon: 22.535, lat: 40.0254, kind: 'ruin', rank: 3, t: 5.94, src: P(491650, 'Leibethra'), note: 'Below Olympus, where Pausanias says the Muses buried Orpheus.' },
		{ name: 'Mouth of the Hebrus', lon: 26.035, lat: 40.7306, kind: 'nature', rank: 3, t: 5.94, src: W('Maritsa'), note: 'The Maenads tear Orpheus apart in Thrace and throw his head and lyre into the Hebrus.' },
		{ name: 'Antissa', lon: 26.019, lat: 39.2914, kind: 'town', rank: 3, t: 5.945, src: W('Antissa'), note: 'Orpheus\u2019 singing head floats out to sea and comes ashore on Lesbos.' },
		{ name: 'Lesbos', lon: 26.28, lat: 39.21, kind: 'realm', rank: 3, src: W('Lesbos'), note: 'The island of song, where Orpheus\u2019 head and lyre were said to rest.' },
		{ name: 'Pactolus', lon: 28.0428, lat: 38.5233, kind: 'nature', rank: 3, t: 5.97, src: W('Pactolus'), note: 'Midas washes off his golden touch in the river, whose sands turn to gold.' },
		{ name: 'Mount Tmolus', lon: 28.1022, lat: 38.3231, kind: 'nature', rank: 3, t: 5.98, src: W('Mount Tmolus'), note: 'The mountain god judges Apollo against Pan; Midas disagrees and gets ass\u2019s ears.' },
		{ name: 'Sardis', lon: 28.0403, lat: 38.4883, kind: 'capital', rank: 3, src: W('Sardis'), note: 'The Lydian capital on the Pactolus, rich from its golden sand.' },
		{ name: 'Gordion', lon: 31.9782, lat: 39.6504, kind: 'capital', rank: 3, t: 5.97, src: W('Gordion'), note: 'The Phrygian capital, city of the historical kings named Midas.' },
		{ name: 'Paphos', lon: 32.4167, lat: 34.7667, kind: 'holy', rank: 2, t: 5.88, src: W('Paphos'), note: 'Aphrodite\u2019s city: Pygmalion\u2019s statue wakes, and their child Paphos gives it its name.' },
		{ name: 'Amathus', lon: 33.1417, lat: 34.7125, kind: 'town', rank: 3, t: 5.88, src: W('Amathus'), note: 'Venus turns the Propoetides to stone and the horned Cerastae into bullocks.' },
		// Thebes and Troy
		{ name: 'Corinth', lon: 22.8802, lat: 37.9053, kind: 'capital', rank: 2, t: 6.1, src: W('Ancient Corinth'), note: 'Oedipus grows up here as the king\u2019s son; Medea kills Jason\u2019s new bride and flees.' },
		{ name: 'Sparta', lon: 22.4236, lat: 37.0819, kind: 'capital', rank: 1, t: 7.1, src: W('Sparta'), note: 'Menelaus\u2019 city, from which Paris takes Helen; Telemachus visits it for news.' },
		{ name: 'Pylos', lon: 21.695, lat: 37.0272, kind: 'capital', rank: 2, t: 9.74, src: W('Palace of Nestor'), note: 'Old Nestor\u2019s palace, where Telemachus first comes asking for his father.' },
		{ name: 'Phthia', lon: 22.5333, lat: 38.9, kind: 'realm', rank: 3, t: 7, uncertain: true, src: W('Phthia'), note: 'Peleus\u2019 kingdom and Achilles\u2019 home; its exact place is not known.' },
		{ name: 'Skyros', lon: 24.525, lat: 38.8725, kind: 'realm', rank: 3, t: 7.2, src: W('Skyros'), note: 'Achilles is hidden among the king\u2019s daughters; Odysseus finds him out.' },
		{ name: 'Mount Ida', lon: 26.8292, lat: 39.7044, kind: 'nature', rank: 2, t: 7.05, src: WD('Mount Ida (Turkey)'), note: 'Paris judges the three goddesses on its slopes; Zeus watches the war from its peak.' },
		{ name: 'Troy', lon: 26.2389, lat: 39.9575, kind: 'capital', rank: 1, t: 8.95, src: W('Troy'), note: 'Priam\u2019s city, besieged ten years and taken by the wooden horse.' },
		{ name: 'Tenedos', lon: 26.0289, lat: 39.8219, kind: 'realm', rank: 3, t: 8.9, src: W('Tenedos'), note: 'The Greek fleet hides behind the island while Troy takes in the horse.' },
		{ name: 'Antandrus', lon: 26.7906, lat: 39.5758, kind: 'port', rank: 3, t: 8.97, src: W('Antandrus'), note: 'Aeneas sails from here with his father, his son and the Trojan gods.' },
		{ name: 'Brauron', lon: 23.9936, lat: 37.9261, kind: 'holy', rank: 3, t: 7.3, src: W('Brauron'), note: 'Artemis\u2019 sanctuary, where Iphigenia was said to have served as priestess and been buried.' },
		// The returns
		{ name: 'Cape Malea', lon: 23.1986, lat: 36.4381, kind: 'nature', rank: 3, t: 9.03, src: W('Cape Maleas'), note: 'The north wind drives Odysseus past the cape and off the known map for nine days.' },
		{ name: 'Ithaca', lon: 20.7202, lat: 38.3647, kind: 'capital', rank: 1, t: 9.8, uncertain: true, src: W('Vathy, Ithaca'), note: 'Odysseus\u2019 island, reached ten years after Troy. Most take it to be today\u2019s Ithaca; some argue for Cephalonia.' },
		{ name: 'Corfu (Scheria)', lon: 19.87, lat: 39.6, kind: 'realm', rank: 2, t: 9.72, uncertain: true, src: W('Corfu'), note: 'The Phaeacians\u2019 island, where Nausicaa finds Odysseus; Thucydides identified it with Corfu.' },
		{ name: 'Acheron', lon: 20.5345, lat: 39.2362, kind: 'holy', rank: 2, t: 9.14, src: W('Necromanteion of Acheron'), note: 'A river of the dead with an oracle of the dead beside it; Pausanias thought Homer took his underworld rivers from here.' },
		{ name: 'Dodona', lon: 20.7878, lat: 39.5464, kind: 'holy', rank: 3, t: 5.05, src: W('Dodona'), note: 'Zeus\u2019s oracle of the speaking oak; a beam of it speaks on the Argo.' },
		{ name: 'Strofades', lon: 21, lat: 37.25, kind: 'nature', rank: 3, t: 11.08, src: W('Strofades'), note: 'The Harpy Aello frightens off Aeneas\u2019 crews.' },
		{ name: 'Epidaurus', lon: 23.0744, lat: 37.5978, kind: 'holy', rank: 3, t: 11.85, src: W('Epidaurus'), note: 'In Ovid\u2019s last book the healer god leaves here as a serpent and sails to Rome to end a plague.' }
	],
	routes: [
		{
			name: 'The Argo, out to Colchis',
			note: 'In Apollonius\u2019 order: from Pagasae by Lemnos and the Hellespont into the Black Sea, along its south coast to the Phasis.',
			reading: 'Several stops are ancient identifications, one reading among several; Apollonius\u2019 own geography of the Black Sea is often vague.',
			points: [
				[22.9307, 39.3129],
				[23.4, 39.15],
				[24.3, 39.4],
				[25.25, 39.9167],
				[25.5875, 40.45],
				[26.2, 40.05],
				[26.4, 40.2],
				[26.7, 40.4],
				[27.8706, 40.42],
				[29.0, 40.5],
				[29.1564, 40.4325],
				[28.9, 40.75],
				[29.0, 41.05],
				[28.0911, 41.6372],
				[29.1167, 41.2333],
				[30.3, 41.25],
				[31.4147, 41.32],
				[35.1511, 42.05],
				[37.0, 41.3],
				[39.5, 41.1],
				[41.6667, 42.15]
			],
			stops: [
				{ name: 'Pagasae', at: [22.9307, 39.3129], t: 5.05, is: 'real', src: W('Pagasae'), note: 'Argonautica 1.317\u2013518: the heroes gather and launch the Argo.' },
				{ name: 'Lemnos', at: [25.25, 39.9167], t: 5.08, is: 'real', src: W('Lemnos'), note: 'Argonautica 1.608: the women who killed their men welcome the crew.' },
				{ name: 'Samothrace', at: [25.5875, 40.45], t: 5.09, is: 'real', src: W('Samothrace'), note: 'Argonautica 1.915: initiation into the mysteries.' },
				{ name: 'Hellespont', at: [26.4, 40.2], t: 5.1, is: 'real', src: W('Dardanelles'), note: 'Argonautica 1.927: through the strait named for Helle, who fell from the golden ram.' },
				{ name: 'Cyzicus', at: [27.8706, 40.42], t: 5.11, is: 'real', src: W('Cyzicus'), note: 'Argonautica 1.936\u20131077: the night battle with the Doliones.' },
				{ name: 'Cius', at: [29.1564, 40.4325], t: 5.13, is: 'real', src: P(511385, 'Prusias ad Mare/Kios'), note: 'Argonautica 1.1177\u20131357: Hylas is lost and Heracles left behind.' },
				{ name: 'Phineus\u2019 house', at: [28.0911, 41.6372], t: 5.15, is: 'guess', src: W('Salmydessus'), note: 'Argonautica 2.178: the sons of Boreas drive off the Harpies. Set at Salmydessus by later writers.' },
				{ name: 'Clashing Rocks', at: [29.1167, 41.2333], t: 5.2, is: 'guess', src: W('Symplegades'), note: 'Argonautica 2.549\u2013606: a dove shows the way through. Herodotus and Strabo place them at the Bosporus mouth.' },
				{ name: 'Thynias', at: [28.0275, 41.8898], t: 5.21, is: 'real', src: W('Thynias'), note: 'Argonautica 2.672: Apollo passes over the island at dawn.' },
				{ name: 'Acherusian cape', at: [31.4147, 41.32], t: 5.22, is: 'real', src: W('Heraclea Pontica'), note: 'Argonautica 2.727: King Lycus of the Mariandyni hosts them; Idmon and Tiphys die.' },
				{ name: 'Sinope', at: [35.1511, 42.05], t: 5.24, is: 'real', src: W('Sinop, Turkey'), note: 'Argonautica 2.946: three lost companions of Heracles join the crew.' },
				{ name: 'The Phasis', at: [41.6667, 42.15], t: 5.3, is: 'real', src: W('Phasis (town)'), note: 'Argonautica 2.1260: they row up the river into Colchis.' }
			]
		}
	],
	insets: [{ name: 'Colchis and the Caucasus', box: [40.4, 41.5, 44.9, 43.6] }],
	regions: [
		{ name: 'Thrace', lon: 25.6, lat: 41.25 },
		{ name: 'Thessaly', lon: 22.1, lat: 39.45 },
		{ name: 'Epirus', lon: 20.6, lat: 39.85 },
		{ name: 'Boeotia', lon: 23.05, lat: 38.55 },
		{ name: 'Attica', lon: 23.85, lat: 38.2 },
		{ name: 'Arcadia', lon: 22.15, lat: 37.6 },
		{ name: 'Laconia', lon: 22.6, lat: 36.85 },
		{ name: 'Troad', lon: 26.6, lat: 39.85 },
		{ name: 'Mysia', lon: 28.0, lat: 39.75 },
		{ name: 'Lydia', lon: 28.4, lat: 38.75 },
		{ name: 'Phrygia', lon: 31.0, lat: 39.1 },
		{ name: 'Lycia', lon: 29.9, lat: 36.75 },
		{ name: 'Crete', lon: 24.3, lat: 35.32 },
		{ name: 'Cyprus', lon: 33.0, lat: 35.05 }
	],
	features: {
		water: [
			{ name: 'Aegean Sea', kind: 'sea', at: [25.0, 38.9], rank: 1 },
			{ name: 'Ionian Sea', kind: 'sea', at: [19.2, 37.8], rank: 1 },
			{ name: 'Euxine Sea', kind: 'sea', at: [30.4, 41.7], rank: 1 },
			{ name: 'Myrtoan Sea', kind: 'sea', at: [23.6, 36.9], rank: 2 },
			{ name: 'Cretan Sea', kind: 'sea', at: [25.0, 35.9], rank: 2 },
			{ name: 'Icarian Sea', kind: 'sea', at: [26.3, 37.4], rank: 2 },
			{ name: 'Thracian Sea', kind: 'sea', at: [25.0, 40.4], rank: 2 },
			{ name: 'Libyan Sea', kind: 'sea', at: [24.8, 34.7], rank: 2 },
			{ name: 'Propontis', kind: 'sea', at: [28.0, 40.67], rank: 2 },
			{ name: 'Hellespont', kind: 'strait', at: [26.4, 40.2], angle: 38, rank: 2 },
			{ name: 'Bosporus', kind: 'strait', at: [29.075, 41.12], angle: -55, rank: 3 },
			{ name: 'Euripus', kind: 'strait', at: [23.5894, 38.4628], rank: 3 },
			{ name: 'Gulf of Corinth', kind: 'gulf', at: [22.4, 38.2], angle: 12, rank: 2 },
			{ name: 'Saronic Gulf', kind: 'gulf', at: [23.55, 37.75], rank: 2 },
			{ name: 'Argolic Gulf', kind: 'gulf', at: [22.9167, 37.3333], rank: 3 },
			{ name: 'Laconian Gulf', kind: 'gulf', at: [22.6667, 36.5833], rank: 3 },
			{ name: 'Messenian Gulf', kind: 'gulf', at: [22.1667, 36.75], rank: 3 },
			{ name: 'Ambracian Gulf', kind: 'gulf', at: [20.9692, 38.9725], rank: 3 },
			{ name: 'Pagasetic Gulf', kind: 'gulf', at: [23.0, 39.25], rank: 3 },
			{ name: 'Thermaic Gulf', kind: 'gulf', at: [22.8333, 40.25], rank: 3 },
			{ name: 'Gulf of Euboea', kind: 'gulf', at: [23.5, 38.55], rank: 3 },
			{ name: 'Peneus', kind: 'river', at: [22.45, 39.75], rank: 3 },
			{ name: 'Alpheus', kind: 'river', at: [21.75, 37.6], rank: 3 },
			{ name: 'Hebrus', kind: 'river', at: [26.2, 41.1], angle: -70, rank: 3 },
			{ name: 'Lake Copais', kind: 'lake', at: [23.1, 38.47], rank: 3 },
			{ name: 'Phasis', kind: 'river', at: [42.2, 42.15], rank: 3 }
		],
		lakes: [
			{
				name: 'Lake Copais',
				points: [
					[22.93, 38.47],
					[22.99, 38.51],
					[23.1, 38.53],
					[23.22, 38.51],
					[23.3, 38.47],
					[23.24, 38.42],
					[23.12, 38.41],
					[23.0, 38.42]
				]
			}
		],
		biomes: [
			{
				kind: 'ocean',
				name: 'The old bay of Troy',
				rank: 3,
				points: [
					[26.17, 40.03],
					[26.21, 40.03],
					[26.235, 39.995],
					[26.225, 39.975],
					[26.2, 39.98],
					[26.18, 40.0]
				]
			},
			{
				kind: 'marsh',
				name: 'Lerna',
				rank: 3,
				points: [
					[22.7, 37.56],
					[22.725, 37.565],
					[22.735, 37.545],
					[22.71, 37.538]
				]
			}
		],
		ranges: [
			{ name: 'Pindus', rank: 2, points: [[20.7, 40.6], [20.95, 40.1], [21.2, 39.6], [21.45, 39.1], [21.75, 38.8]] },
			{ name: 'Taygetus', rank: 3, points: [[22.3, 37.3], [22.3522, 36.9539], [22.42, 36.65], [22.4825, 36.42]] },
			{ name: 'Rhodope', rank: 2, points: [[23.6, 41.85], [24.1, 41.7], [24.5742, 41.6011], [25.1, 41.55], [25.6, 41.45]] },
			{ name: 'Caucasus', rank: 2, points: [[40.5, 43.55], [41.5, 43.45], [42.4392, 43.355], [43.5, 42.95], [44.5183, 42.6992], [44.9, 42.6]] }
		]
	}
};

const WEST: GeoMap = {
	box: [9.4, 33.5, 27.2, 42.4],
	period: 'Coasts are today\u2019s, except the Pontine Marshes below Circeo, drained in the 1930s, drawn as they were.',
	places: [
		{ name: 'Troy', lon: 26.2389, lat: 39.9575, kind: 'capital', rank: 1, t: 8.95, src: W('Troy'), note: 'Odysseus and Aeneas both set out from the fallen city.' },
		{ name: 'Ithaca', lon: 20.7202, lat: 38.3647, kind: 'capital', rank: 1, t: 9.8, uncertain: true, src: W('Vathy, Ithaca'), note: 'Odysseus\u2019 home, reached ten years after Troy; Aeneas sails past it.' },
		{ name: 'Ismarus', lon: 25.5193, lat: 40.8789, kind: 'town', rank: 3, t: 9.02, src: P(19771164, 'theatre of Maroneia'), note: 'Odysseus sacks the Cicones\u2019 town and loses six men from each ship. Marked at Maroneia, beside it.' },
		{ name: 'Cape Malea', lon: 23.1986, lat: 36.4381, kind: 'nature', rank: 2, t: 9.03, src: W('Cape Maleas'), note: 'A storm off the cape blows Odysseus out of the known world.' },
		{ name: 'Djerba (the Lotus-eaters)', lon: 10.8833, lat: 33.8, kind: 'realm', rank: 2, t: 9.04, uncertain: true, src: W('Djerba'), note: 'The land of the lotus, which makes men forget home; Strabo and Polybius identified it with Djerba.' },
		{ name: 'Mount Etna', lon: 14.995, lat: 37.755, kind: 'nature', rank: 1, t: 9.05, src: W('Mount Etna'), note: 'The Cyclopes\u2019 country, where Odysseus blinds Polyphemus; Typhon lies buried under the mountain.' },
		{ name: 'Lipari (Aeolia)', lon: 14.95, lat: 38.4667, kind: 'realm', rank: 2, t: 9.07, uncertain: true, src: W('Lipari'), note: 'Aeolus\u2019 floating island; he gives Odysseus the winds in a bag. Thucydides and Strabo put it in these islands.' },
		{ name: 'Stromboli', lon: 15.2111, lat: 38.7939, kind: 'nature', rank: 3, t: 5.43, uncertain: true, src: W('Stromboli'), note: 'Hephaestus\u2019 smoking islands, beside which Apollonius sets the Wandering Rocks.' },
		{ name: 'Formia (Laestrygonians)', lon: 13.6069, lat: 41.2564, kind: 'town', rank: 2, t: 9.1, uncertain: true, src: WD('Formia'), note: 'Lamus\u2019 city of the giant cannibals, who sink eleven of Odysseus\u2019 twelve ships. Romans, Ovid among them, placed it at Formiae.' },
		{ name: 'Monte Circeo (Aeaea)', lon: 13.05, lat: 41.2333, kind: 'holy', rank: 1, t: 9.12, uncertain: true, src: W('Mount Circeo'), note: 'Circe\u2019s island, where she turns the crew into pigs; Theophrastus and Strabo name this headland.' },
		{ name: 'Lake Avernus', lon: 14.075, lat: 40.8383, kind: 'holy', rank: 2, t: 11.25, uncertain: true, src: W('Lake Avernus'), note: 'Aeneas goes down to the dead here with the Sibyl; Ephorus and Strabo placed Odysseus\u2019 meeting with the shades here too.' },
		{ name: 'Li Galli (the Sirens)', lon: 14.433, lat: 40.581, kind: 'nature', rank: 2, t: 9.16, uncertain: true, src: W('Sirenuse'), note: 'Odysseus, tied to the mast, hears the Sirens and sails on; Strabo names these islets.' },
		{ name: 'Scylla', lon: 15.719, lat: 38.2507, kind: 'nature', rank: 2, t: 9.17, uncertain: true, src: W('Scilla, Calabria'), note: 'The six-headed monster on her cliff takes six men; Ovid tells how Circe made her so. Thucydides set her at the Strait of Messina.' },
		{ name: 'Charybdis', lon: 15.6604, lat: 38.2603, kind: 'nature', rank: 2, t: 9.19, uncertain: true, src: P(462157, 'Charybdis'), note: 'The whirlpool across the strait; Odysseus clings to a fig tree above it.' },
		{ name: 'Mylae (Thrinacia)', lon: 15.2414, lat: 38.2208, kind: 'realm', rank: 3, t: 9.18, uncertain: true, src: W('Milazzo'), note: 'The island of the Sun\u2019s cattle, which the crew eat and drown for; Thrinacia was taken to be Sicily, and Pliny put the herds at Mylae.' },
		{ name: 'Gozo (Ogygia)', lon: 14.25, lat: 36.05, kind: 'realm', rank: 2, t: 9.5, uncertain: true, src: W('Gozo'), note: 'Calypso keeps Odysseus seven years; Callimachus identified her island with Gozo.' },
		{ name: 'Corfu (Scheria)', lon: 19.87, lat: 39.6, kind: 'realm', rank: 2, t: 9.72, uncertain: true, src: W('Corfu'), note: 'The Phaeacians carry Odysseus home; the Argo\u2019s crew marry Jason and Medea here; Aeneas passes its orchards.' },
		{ name: 'Enna and Lake Pergusa', lon: 14.3058, lat: 37.5139, kind: 'holy', rank: 2, t: 2.6, src: W('Pergusa Lake'), note: 'Ovid\u2019s meadow where Dis seizes Proserpina as she picks flowers.' },
		{ name: 'Syracuse (Arethusa)', lon: 15.2929, lat: 37.0573, kind: 'holy', rank: 2, t: 2.62, src: W('Fountain of Arethusa'), note: 'The nymph Arethusa, fleeing the river Alpheus under the sea, rises as this spring and tells Ceres where her daughter is.' },
		{ name: 'Cape Pelorus', lon: 15.6508, lat: 38.2647, kind: 'nature', rank: 3, t: 11.15, src: W('Faro Point'), note: 'One of Sicily\u2019s three capes; Aeneas lands at Zancle below it.' },
		{ name: 'Cape Pachynus', lon: 15.1374, lat: 36.689, kind: 'nature', rank: 3, src: W('Capo Passero'), note: 'Sicily\u2019s southern cape, facing the rainy south wind, as Ovid says.' },
		{ name: 'Lilybaeum', lon: 12.4342, lat: 37.7981, kind: 'nature', rank: 3, src: W('Marsala, Sicily'), note: 'Sicily\u2019s western cape, facing the west wind.' },
		{ name: 'Eryx', lon: 12.5921, lat: 38.0353, kind: 'holy', rank: 2, t: 11.2, src: W('Monte Erice'), note: 'Venus\u2019 mountain, where Aeneas honours his father\u2019s tomb with King Acestes.' },
		{ name: 'Carthage', lon: 10.3233, lat: 36.8528, kind: 'capital', rank: 1, t: 11.18, src: W('Carthage'), note: 'Dido takes Aeneas in; when he leaves she kills herself on a pyre.' },
		{ name: 'Pithecusae', lon: 13.882, lat: 40.758, kind: 'realm', rank: 3, t: 11.22, src: P(433026, 'Pithekoussai'), note: 'Ape Islands, named for the lying Cercopes, whom Jupiter turned into monkeys.' },
		{ name: 'Parthenope', lon: 14.2529, lat: 40.84, kind: 'town', rank: 3, t: 11.23, src: P(433014, 'Parthenope/Neapolis'), note: 'The Siren\u2019s city, later Naples, which Aeneas leaves on his right.' },
		{ name: 'Misenum', lon: 14.0842, lat: 40.7867, kind: 'nature', rank: 3, t: 11.23, src: W('Miseno'), note: 'The cape named for Aeneas\u2019 trumpeter Misenus, buried there.' },
		{ name: 'Cumae', lon: 14.0536, lat: 40.8486, kind: 'holy', rank: 1, t: 11.24, src: W('Cumae'), note: 'The Sibyl\u2019s cave; she takes Aeneas to the dead and tells him how Apollo gave her a thousand years.' },
		{ name: 'Caieta', lon: 13.5667, lat: 41.2167, kind: 'port', rank: 3, t: 11.27, src: WD('Gaeta'), note: 'Named for Aeneas\u2019 nurse, buried here; Macareus tells of Circe and Odysseus.' },
		{ name: 'Mouth of the Tiber', lon: 12.2917, lat: 41.7558, kind: 'port', rank: 2, t: 11.3, src: W('Ostia Antica'), note: 'Aeneas lands where the yellow Tiber runs out to sea.' },
		{ name: 'Laurentum', lon: 12.3469, lat: 41.7111, kind: 'capital', rank: 3, t: 11.31, uncertain: true, src: W('Laurentum'), note: 'King Latinus\u2019 city; Aeneas wins his daughter Lavinia, and with her a war with Turnus.' },
		{ name: 'Lavinium', lon: 12.4784, lat: 41.6616, kind: 'town', rank: 2, t: 11.33, src: W('Lavinium'), note: 'The town Aeneas founds and names for Lavinia.' },
		{ name: 'Ardea', lon: 12.55, lat: 41.6167, kind: 'town', rank: 3, t: 11.35, src: WD('Ardea, Lazio'), note: 'Turnus\u2019 city burns when he falls, and a heron rises from the ashes.' },
		{ name: 'Numicus', lon: 12.4249, lat: 41.6504, kind: 'holy', rank: 3, t: 11.4, uncertain: true, src: WD('Numicus'), note: 'Venus has the river wash away what is mortal in Aeneas, and he becomes a god.' },
		{ name: 'Alba Longa', lon: 12.6503, lat: 41.7469, kind: 'capital', rank: 3, t: 11.43, uncertain: true, src: W('Alba Longa'), note: 'Ascanius\u2019 city, ruled by the Alban kings down to Romulus\u2019 grandfather.' },
		{ name: 'Rome', lon: 12.4869, lat: 41.8883, kind: 'capital', rank: 1, t: 11.5, src: W('Palatine Hill'), note: 'Romulus founds it on the Palatine and is taken up to heaven; Julius Caesar becomes a star.' },
		{ name: 'Croton', lon: 17.1167, lat: 39.0833, kind: 'town', rank: 3, t: 11.6, src: W('Crotone'), note: 'Hercules\u2019 city, founded by Myscelus; Pythagoras teaches here and Numa learns from him.' },
		{ name: 'Strofades', lon: 21, lat: 37.25, kind: 'nature', rank: 3, t: 11.08, src: W('Strofades'), note: 'The Harpy Aello frightens off Aeneas\u2019 crews.' },
		{ name: 'Buthrotum', lon: 20.0206, lat: 39.7456, kind: 'town', rank: 3, t: 11.13, src: W('Butrint'), note: 'Hector\u2019s brother Helenus has built a little Troy here and foretells Aeneas\u2019 road.' },
		{ name: 'Actium', lon: 20.768, lat: 38.953, kind: 'holy', rank: 3, t: 11.1, src: W('Actium'), note: 'Ambracia\u2019s shore, known in Ovid\u2019s day for Actian Apollo and Augustus\u2019 victory.' },
		{ name: 'Delos', lon: 25.2711, lat: 37.3933, kind: 'holy', rank: 3, t: 11.04, src: W('Delos'), note: 'King Anius, Apollo\u2019s priest, welcomes Aeneas.' },
		{ name: 'Crete', lon: 24.91, lat: 35.21, kind: 'realm', rank: 2, t: 5.5, src: W('Crete'), note: 'The bronze giant Talos stones the Argo until Medea brings him down; Aeneas tries to settle here.' },
		{ name: 'Anaphe', lon: 25.8238, lat: 36.3613, kind: 'holy', rank: 3, t: 5.51, src: P(599504, 'Apollo Asgelatos'), note: 'Apollo\u2019s bow lights the Argo to this island in the dark, and the crew build him a shrine.' },
		{ name: 'Iolcus', lon: 22.9833, lat: 39.3833, kind: 'capital', rank: 2, t: 5.53, src: W('Iolcus'), note: 'Where the Argo comes home with the fleece.' }
	],
	routes: [
		{
			name: 'The Odyssey',
			note: 'Odysseus\u2019 wanderings in the order they happen, though he tells most of them in flashback at the Phaeacian court.',
			reading: 'Past Cape Malea the stops are ancient identifications (Thucydides, Strabo, Callimachus and others), one reading among several; many think Homer\u2019s geography beyond Greece is imaginary.',
			points: [
				[26.2389, 39.9575],
				[25.5193, 40.8789],
				[24.6, 38.9],
				[24.0, 37.4],
				[23.1986, 36.4381],
				[18.0, 35.4],
				[10.8833, 33.8],
				[12.5, 36.2],
				[14.995, 37.755],
				[15.2, 38.1],
				[14.95, 38.4667],
				[17.5, 38.6],
				[20.5, 38.3],
				[17.5, 38.7],
				[14.95, 38.4667],
				[13.6069, 41.2564],
				[13.05, 41.2333],
				[14.075, 40.8383],
				[13.05, 41.2333],
				[14.433, 40.581],
				[15.68, 38.255],
				[15.2414, 38.2208],
				[15.66, 38.26],
				[14.25, 36.05],
				[17.0, 37.5],
				[19.87, 39.6],
				[20.7202, 38.3647]
			],
			stops: [
				{ name: 'Troy', at: [26.2389, 39.9575], t: 8.95, is: 'real', src: W('Troy'), note: 'Odyssey 9.39: the wind carries him from Ilios.' },
				{ name: 'Ismarus', at: [25.5193, 40.8789], t: 9.02, is: 'real', src: P(19771164, 'Maroneia'), note: 'Odyssey 9.39\u201361: the raid on the Cicones.' },
				{ name: 'Cape Malea', at: [23.1986, 36.4381], t: 9.03, is: 'real', src: W('Cape Maleas'), note: 'Odyssey 9.80: the north wind drives him off course for nine days.' },
				{ name: 'Lotus-eaters', at: [10.8833, 33.8], t: 9.04, is: 'guess', src: W('Djerba'), note: 'Odyssey 9.82\u2013104. Djerba, after Strabo and Polybius.' },
				{ name: 'Cyclopes', at: [14.995, 37.755], t: 9.05, is: 'guess', src: W('Mount Etna'), note: 'Odyssey 9.105\u2013566: Polyphemus. Sicily by Etna, after Thucydides and Euripides.' },
				{ name: 'Aeolia', at: [14.95, 38.4667], t: 9.07, is: 'guess', src: W('Lipari'), note: 'Odyssey 10.1\u201327: the bag of winds. The Lipari islands, after Thucydides and Strabo.' },
				{ name: 'In sight of Ithaca', at: [20.5, 38.3], t: 9.075, is: 'real', src: W('Ithaca'), note: 'Odyssey 10.28\u201355: the crew open the bag and the winds blow them back to Aeolus.' },
				{ name: 'Laestrygonians', at: [13.6069, 41.2564], t: 9.1, is: 'guess', src: WD('Formia'), note: 'Odyssey 10.80\u2013132: eleven ships lost. Formiae, after Cicero, Horace and Ovid.' },
				{ name: 'Aeaea', at: [13.05, 41.2333], t: 9.12, is: 'guess', src: W('Mount Circeo'), note: 'Odyssey 10.135\u2013574: a year with Circe. Monte Circeo, after Theophrastus and Strabo.' },
				{ name: 'The dead', at: [14.075, 40.8383], t: 9.14, is: 'guess', src: W('Lake Avernus'), note: 'Odyssey 11: he calls up the shades at the edge of Ocean. Avernus, after Ephorus and Strabo; others say the Acheron in Epirus.' },
				{ name: 'Aeaea again', at: [13.05, 41.2333], t: 9.15, is: 'guess', src: W('Mount Circeo'), note: 'Odyssey 12.1\u2013150: they bury Elpenor and Circe tells him the way.' },
				{ name: 'Sirens', at: [14.433, 40.581], t: 9.16, is: 'guess', src: W('Sirenuse'), note: 'Odyssey 12.166\u2013200: lashed to the mast. Li Galli, after Strabo.' },
				{ name: 'Scylla and Charybdis', at: [15.68, 38.255], t: 9.17, is: 'guess', src: W('Strait of Messina'), note: 'Odyssey 12.234\u2013259: six men taken. The Strait of Messina, after Thucydides.' },
				{ name: 'Thrinacia', at: [15.2414, 38.2208], t: 9.18, is: 'guess', src: W('Milazzo'), note: 'Odyssey 12.260\u2013419: the Sun\u2019s cattle are eaten and Zeus wrecks the ship. Sicily; Pliny names Mylae.' },
				{ name: 'Charybdis again', at: [15.66, 38.26], t: 9.19, is: 'guess', src: P(462157, 'Charybdis'), note: 'Odyssey 12.426\u2013446: alone on a spar, he is swept back to the whirlpool.' },
				{ name: 'Ogygia', at: [14.25, 36.05], t: 9.2, is: 'guess', src: W('Gozo'), note: 'Odyssey 12.447\u2013450 and book 5: seven years with Calypso. Gozo, after Callimachus.' },
				{ name: 'Scheria', at: [19.87, 39.6], t: 9.72, is: 'guess', src: W('Corfu'), note: 'Odyssey 5.451 to 13.92: Nausicaa and the Phaeacians. Corfu, after Thucydides.' },
				{ name: 'Ithaca', at: [20.7202, 38.3647], t: 9.8, is: 'real', src: W('Vathy, Ithaca'), note: 'Odyssey 13.96: put ashore asleep in the harbour of Phorcys.' }
			]
		},
		{
			name: 'The Argo, home from Colchis',
			note: 'Apollonius brings the Argo back by the Danube, the Adriatic and the rivers of Gaul before it reaches Circe; only the part on this map is drawn.',
			reading: 'Apollonius\u2019 return route is his own and mixes real rivers with invented links; the Italian stops are ancient identifications, one reading among several.',
			points: [
				[11.5, 42.4],
				[13.05, 41.2333],
				[14.433, 40.581],
				[15.2111, 38.7939],
				[16.8, 38.6],
				[19.87, 39.6],
				[19.5, 37.0],
				[19.0, 32.0],
				[22.5, 33.2],
				[24.91, 35.3],
				[25.8238, 36.3613],
				[23.49, 37.73],
				[24.0, 38.0],
				[24.6, 38.6],
				[23.4, 39.15],
				[22.9307, 39.3129]
			],
			stops: [
				{ name: 'Aeaea', at: [13.05, 41.2333], t: 5.4, is: 'guess', src: W('Mount Circeo'), note: 'Argonautica 4.659\u2013752: Circe purifies Jason and Medea of Apsyrtus\u2019 murder.' },
				{ name: 'Sirens', at: [14.433, 40.581], t: 5.42, is: 'guess', src: W('Sirenuse'), note: 'Argonautica 4.891\u2013921: Orpheus drowns out their song; only Butes leaps in.' },
				{ name: 'Wandering Rocks', at: [15.2111, 38.7939], t: 5.43, is: 'guess', src: W('Stromboli'), note: 'Argonautica 4.922\u2013981: Thetis and her sisters toss the ship past Scylla, Charybdis and the rocks.' },
				{ name: 'Drepane', at: [19.87, 39.6], t: 5.45, is: 'guess', src: W('Corfu'), note: 'Argonautica 4.982\u20131222: the Phaeacians\u2019 island; Jason and Medea marry in a cave.' },
				{ name: 'Crete', at: [24.91, 35.3], t: 5.5, is: 'real', src: W('Crete'), note: 'Argonautica 4.1636\u20131693: after Libya, Medea\u2019s evil eye brings down the bronze giant Talos.' },
				{ name: 'Anaphe', at: [25.8238, 36.3613], t: 5.51, is: 'real', src: P(599504, 'Apollo Asgelatos'), note: 'Argonautica 4.1694\u20131730: Apollo lights their way in a black night.' },
				{ name: 'Aegina', at: [23.49, 37.73], t: 5.52, is: 'real', src: W('Aegina'), note: 'Argonautica 4.1765\u20131772: a race to fetch water.' },
				{ name: 'Pagasae', at: [22.9307, 39.3129], t: 5.53, is: 'real', src: W('Pagasae'), note: 'Argonautica 4.1781: home.' }
			]
		},
		{
			name: 'Aeneas, as Ovid tells it',
			note: 'Ovid\u2019s short version in Metamorphoses books 13 and 14, which follows Virgil\u2019s route.',
			reading: 'Most of the stops are real places Ovid names; the Thracian halt is a guess, and the route between stops is a sketch.',
			points: [
				[26.7906, 39.5758],
				[26.0833, 40.7222],
				[25.2711, 37.3933],
				[24.91, 35.3],
				[22.2, 36.2],
				[21.0, 37.25],
				[20.72, 38.0],
				[20.768, 38.953],
				[20.7878, 39.5464],
				[19.87, 39.6],
				[20.0206, 39.7456],
				[17.5, 38.3],
				[15.6508, 38.2647],
				[15.55, 38.15],
				[13.5, 37.2],
				[10.3233, 36.8528],
				[12.5921, 38.0353],
				[14.4, 38.7],
				[14.433, 40.581],
				[13.882, 40.758],
				[14.0536, 40.8486],
				[14.075, 40.8383],
				[13.5667, 41.2167],
				[13.05, 41.2],
				[12.2917, 41.7558],
				[12.3469, 41.7111],
				[12.55, 41.6167],
				[12.4249, 41.6504],
				[12.6503, 41.7469],
				[12.4869, 41.8883]
			],
			stops: [
				{ name: 'Antandrus', at: [26.7906, 39.5758], t: 11.0, is: 'real', src: W('Antandrus'), note: 'Metamorphoses 13.623\u2013628: Aeneas carries his father and the gods to the fleet.' },
				{ name: 'Thrace', at: [26.0833, 40.7222], t: 11.02, is: 'guess', src: W('Enez'), note: 'Metamorphoses 13.628\u2013629: he leaves the land soaked with Polydorus\u2019 blood. Aenus (Enez), after the Roman commentators.' },
				{ name: 'Delos', at: [25.2711, 37.3933], t: 11.04, is: 'real', src: W('Delos'), note: 'Metamorphoses 13.631\u2013704: King Anius and his daughters, turned into doves.' },
				{ name: 'Crete', at: [24.91, 35.3], t: 11.06, is: 'real', src: W('Crete'), note: 'Metamorphoses 13.705\u2013708: remembering Teucer, they try Crete and cannot stay.' },
				{ name: 'Strophades', at: [21.0, 37.25], t: 11.08, is: 'real', src: W('Strofades'), note: 'Metamorphoses 13.709\u2013710: the Harpy Aello.' },
				{ name: 'Ambracia', at: [20.768, 38.953], t: 11.1, is: 'real', src: W('Actium'), note: 'Metamorphoses 13.711\u2013715: past Ithaca to Ambracia and Actian Apollo.' },
				{ name: 'Dodona', at: [20.7878, 39.5464], t: 11.11, is: 'real', src: W('Dodona'), note: 'Metamorphoses 13.716: the land of the speaking oak.' },
				{ name: 'Phaeacia', at: [19.87, 39.6], t: 11.12, is: 'guess', src: W('Corfu'), note: 'Metamorphoses 13.719\u2013720: the Phaeacians\u2019 orchards. Corfu, after Thucydides.' },
				{ name: 'Buthrotum', at: [20.0206, 39.7456], t: 11.13, is: 'real', src: W('Butrint'), note: 'Metamorphoses 13.720\u2013723: Helenus\u2019 little Troy and his prophecy.' },
				{ name: 'Zancle', at: [15.6508, 38.2647], t: 11.15, is: 'real', src: W('Faro Point'), note: 'Metamorphoses 13.724\u2013730: Sicily\u2019s three capes; the fleet beaches below Pelorus, between Scylla and Charybdis.' },
				{ name: 'Carthage', at: [10.3233, 36.8528], t: 11.18, is: 'real', src: W('Carthage'), note: 'Metamorphoses 14.75\u201381: blown to Libya; Dido.' },
				{ name: 'Eryx', at: [12.5921, 38.0353], t: 11.2, is: 'real', src: W('Monte Erice'), note: 'Metamorphoses 14.82\u201385: Acestes and Anchises\u2019 tomb; Iris almost burns the ships.' },
				{ name: 'Pithecusae', at: [13.882, 40.758], t: 11.22, is: 'real', src: P(433026, 'Pithekoussai'), note: 'Metamorphoses 14.86\u2013100: past Aeolus\u2019 islands and the Sirens\u2019 rocks to the Ape Islands.' },
				{ name: 'Cumae', at: [14.0536, 40.8486], t: 11.24, is: 'real', src: W('Cumae'), note: 'Metamorphoses 14.101\u2013104: past Parthenope and Misenus\u2019 tomb to the Sibyl.' },
				{ name: 'Avernus', at: [14.075, 40.8383], t: 11.25, is: 'real', src: W('Lake Avernus'), note: 'Metamorphoses 14.105\u2013153: down to see his father among the dead.' },
				{ name: 'Caieta', at: [13.5667, 41.2167], t: 11.27, is: 'real', src: WD('Gaeta'), note: 'Metamorphoses 14.157 and 14.441\u2013444: his nurse\u2019s grave; Macareus\u2019 tales.' },
				{ name: 'Mouth of the Tiber', at: [12.2917, 41.7558], t: 11.3, is: 'real', src: W('Ostia Antica'), note: 'Metamorphoses 14.445\u2013448: past Circe\u2019s shore to the Tiber.' },
				{ name: 'Laurentum', at: [12.3469, 41.7111], t: 11.31, is: 'real', src: W('Laurentum'), note: 'Metamorphoses 14.449\u2013451: Latinus\u2019 house and daughter; Turnus goes to war.' },
				{ name: 'Ardea', at: [12.55, 41.6167], t: 11.35, is: 'real', src: WD('Ardea, Lazio'), note: 'Metamorphoses 14.573\u2013580: Turnus falls and his city becomes a heron.' },
				{ name: 'Numicus', at: [12.4249, 41.6504], t: 11.4, is: 'real', src: WD('Numicus'), note: 'Metamorphoses 14.596\u2013608: Venus makes him a god by the river.' },
				{ name: 'Alba Longa', at: [12.6503, 41.7469], t: 11.43, is: 'real', src: W('Alba Longa'), note: 'Metamorphoses 14.609\u2013621: Ascanius and the Alban kings.' },
				{ name: 'Rome', at: [12.4869, 41.8883], t: 11.5, is: 'real', src: W('Palatine Hill'), note: 'Metamorphoses 14.772\u2013828: Romulus\u2019 city; Mars takes him up from the Palatine.' }
			]
		}
	],
	regions: [
		{ name: 'Latium', lon: 12.9, lat: 41.95 },
		{ name: 'Campania', lon: 14.6, lat: 41.1 },
		{ name: 'Sicily', lon: 14.1, lat: 37.4 },
		{ name: 'Libya', lon: 10.4, lat: 35.2 },
		{ name: 'Epirus', lon: 20.6, lat: 39.95 },
		{ name: 'Greece', lon: 22.2, lat: 38.9 },
		{ name: 'Crete', lon: 24.3, lat: 35.32 },
		{ name: 'Thrace', lon: 25.6, lat: 41.25 }
	],
	features: {
		water: [
			{ name: 'Tyrrhenian Sea', kind: 'sea', at: [12.6, 39.8], rank: 1 },
			{ name: 'Ionian Sea', kind: 'sea', at: [18.6, 37.4], rank: 1 },
			{ name: 'Aegean Sea', kind: 'sea', at: [25.0, 38.9], rank: 2 },
			{ name: 'Adriatic Sea', kind: 'sea', at: [17.4, 41.95], angle: -35, rank: 2 },
			{ name: 'Libyan Sea', kind: 'sea', at: [21.0, 34.4], rank: 2 },
			{ name: 'Strait of Sicily', kind: 'strait', at: [11.2, 37.2], rank: 2 },
			{ name: 'Strait of Messina', kind: 'strait', at: [15.6325, 38.2458], angle: 60, rank: 2 },
			{ name: 'Gulf of Tunis', kind: 'gulf', at: [10.5, 37.0], rank: 3 },
			{ name: 'Gulf of Naples', kind: 'gulf', at: [14.2753, 40.7353], rank: 3 },
			{ name: 'Tiber', kind: 'river', at: [12.42, 41.83], rank: 3 },
			{ name: 'Gulf of Corinth', kind: 'gulf', at: [22.4, 38.2], rank: 3 }
		],
		biomes: [
			{
				kind: 'marsh',
				name: 'Pontine Marshes',
				rank: 3,
				points: [
					[12.7, 41.55],
					[12.9, 41.58],
					[13.1, 41.45],
					[13.25, 41.33],
					[13.1, 41.27],
					[12.95, 41.33],
					[12.75, 41.45]
				]
			}
		],
		ranges: [
			{ name: 'Apennines', rank: 2, points: [[13.0, 42.4], [13.9, 41.8], [14.8, 41.2], [15.6, 40.6], [16.0, 39.9], [16.2, 39.0], [15.95, 38.4]] },
			{ name: 'Pindus', rank: 3, points: [[20.7, 40.6], [20.95, 40.1], [21.2, 39.6], [21.45, 39.1], [21.75, 38.8]] }
		]
	}
};

export const world: World = {
	title: 'The shield of Achilles, and the sea of the heroes',
	caption:
		'Homer puts the whole world on Achilles\u2019 shield: sky and stars at the centre, cities at peace and at war, and the river Ocean round the rim; this picture of it was drawn in 1814. The maps show Greece and the Aegean, and the voyages west to Italy, Sicily and Carthage.',
	image: {
		src: '/arc/worlds/greek.webp',
		alt: 'A round shield in coloured etching: the sun, moon and zodiac at the centre, rings of tiny scenes of ploughing, harvest, a wedding, a city under siege and a dance, and a green band of ocean round the edge.',
		credit: 'Antoine-Chrysostome Quatremère de Quincy, The shield of Achilles after Homer\u2019s description, in Le Jupiter olympien, Paris, Getty Research Institute',
		licence: 'CC0',
		made: 'about 1814'
	},
	geo: AEGEAN,
	// The switch starts on the last entry, so the Aegean, where most of the
	// story happens, comes last.
	ages: [
		{
			name: 'The voyages west',
			from: 9,
			to: 12,
			caption: 'Odysseus\u2019 wanderings, the Argo\u2019s way home and Aeneas\u2019 road to Rome. Odysseus\u2019 stops beyond Greece are where ancient writers placed them.',
			geo: WEST
		},
		{
			name: 'Greece and the Aegean',
			from: 0,
			to: 11,
			caption: 'The gods\u2019 mountains, the heroes\u2019 cities, and the Argo\u2019s way out to Colchis.',
			geo: AEGEAN
		}
	]
};
