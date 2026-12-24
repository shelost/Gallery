import type { Universe } from '../types';

/*
 * The Mahabharata gives order, not dates. t is the position in the epic:
 * parva k (of the eighteen) runs from t = k-1 to t = k, so Adi Parva is
 * 0–1 and Svargarohana Parva is 17–18. Inside a parva, an event's t is
 * roughly its chapter (adhyaya) number divided by the parva's chapter
 * count in the Pune critical edition, so Adi Parva's long frame stories
 * (the snake sacrifice, the ancestors of the Bharatas) fill its first part.
 *
 * Durations the text gives (twelve years in the forest, one year in hiding,
 * eighteen days of war) appear in labels and notes only, never as years.
 * The Ramayana is a separate epic and is not placed here.
 */
const PARVAS = [
	'Adi',
	'Sabha',
	'Vana',
	'Virata',
	'Udyoga',
	'Bhishma',
	'Drona',
	'Karna',
	'Shalya',
	'Sauptika',
	'Stri',
	'Shanti',
	'Anushasana',
	'Ashvamedhika',
	'Ashramavasika',
	'Mausala',
	'Mahaprasthanika',
	'Svargarohana'
];

const fmt = (t: number) => `${PARVAS[Math.min(17, Math.max(0, Math.floor(t)))]} Parva`;

export const mahabharata: Universe = {
	id: 'mahabharata',
	name: 'The Mahabharata',
	kicker: 'Eighteen books, from Bhishma\u2019s vow to the war at Kurukshetra and the climb to heaven',
	nature: 'A sacred epic (itihasa) of Hinduism, read here as scripture and literature. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#5fb0b7', deep: '#142a2e', glow: '#f4c46a' },
	mark: 'wheel',
	sources: {
		bori: { label: 'The Mahabharata, critical edition, ed. V.S. Sukthankar et al. (Bhandarkar Oriental Research Institute, Pune, 1919–1966)' },
		ganguli: { label: 'The Mahabharata, trans. Kisari Mohan Ganguli (1883–1896)', url: 'https://sacred-texts.com/hin/maha/index.htm' },
		brockington: { label: 'John Brockington, The Sanskrit Epics (Brill, 1998)' },
		hiltebeitel: { label: 'Alf Hiltebeitel, Rethinking the Mahabharata (University of Chicago Press, 2001)' },
		adapt: { label: 'Release data: Brook (Avignon, 1985; Canal+, 1989); B.R. Chopra (Doordarshan, 1988–1990); Star Plus (2013–2014)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'ancestors', name: 'The Kuru ancestors', start: 0, end: 0.45, span: 'Adi Parva, first part', status: 'canon', src: 'bori', note: 'The frame of the snake sacrifice, then King Shantanu, Bhishma\u2019s vow, and the births of Dhritarashtra and Pandu.' },
		{ id: 'cousins', name: 'The cousins grow up', start: 0.45, end: 1, span: 'Adi Parva, second part', status: 'canon', src: 'bori', note: 'The births of Karna, the five Pandavas and the hundred Kauravas; Drona\u2019s teaching, the burning of the lacquer house, Draupadi\u2019s marriage.' },
		{ id: 'indraprastha', name: 'Indraprastha', start: 1, end: 1.6, span: 'Sabha Parva, first part', status: 'canon', src: 'bori', note: 'The Pandavas build their city and its hall; Yudhishthira\u2019s royal consecration makes him supreme king.' },
		{ id: 'dice', name: 'The dice game', start: 1.6, end: 2, span: 'Sabha Parva, the dicing', status: 'canon', src: 'bori', key: true, note: 'Shakuni plays for Duryodhana. Yudhishthira loses his kingdom, his brothers, himself and Draupadi, who is dragged into the hall. A second game sends the Pandavas into exile.' },
		{ id: 'exile', name: 'The forest exile', start: 2, end: 3, span: 'Vana Parva', status: 'canon', src: 'bori', key: true, note: 'Twelve years in the forest, with many stories told along the way, among them Nala and Damayanti.' },
		{ id: 'hiding', name: 'The year in hiding', start: 3, end: 4, span: 'Virata Parva', status: 'canon', src: 'bori', note: 'A thirteenth year spent unrecognised, in disguise at the court of King Virata.' },
		{ id: 'peace', name: 'The peace talks fail', start: 4, end: 5, span: 'Udyoga Parva', status: 'canon', src: 'bori', note: 'Both sides gather allies. Krishna goes to Hastinapura as envoy, and Duryodhana refuses to give up even five villages.' },
		{ id: 'war', name: 'The Kurukshetra war', start: 5, end: 10, span: 'Bhishma to Sauptika Parva', status: 'canon', src: 'bori', key: true, note: 'Eighteen days of battle at Kurukshetra, opened by the Bhagavad Gita, then Ashvatthama\u2019s night raid on the sleeping camp.' },
		{ id: 'aftermath', name: 'Mourning the dead', start: 10, end: 11, span: 'Stri Parva', status: 'canon', src: 'bori', note: 'The women of both sides grieve on the battlefield; Gandhari curses Krishna.' },
		{ id: 'teaching', name: 'Bhishma\u2019s teaching', start: 11, end: 13, span: 'Shanti and Anushasana Parvas', status: 'canon', src: 'bori', note: 'Yudhishthira is crowned, and Bhishma, dying on his bed of arrows, teaches him kingship, dharma and liberation.' },
		{ id: 'reign', name: 'Yudhishthira\u2019s reign', start: 13, end: 15, span: 'Ashvamedhika and Ashramavasika Parvas', status: 'canon', src: 'bori', note: 'The horse sacrifice; the elders retire to the forest and die in a fire.' },
		{ id: 'yadavas', name: 'Krishna\u2019s death', start: 15, end: 16, span: 'Mausala Parva', status: 'canon', src: 'bori', note: 'Thirty-six years after the war the Yadavas destroy each other, Krishna is killed by a hunter\u2019s arrow, and the sea takes Dvaraka.' },
		{ id: 'end', name: 'The road to heaven', start: 16, end: 18, span: 'Mahaprasthanika and Svargarohana Parvas', status: 'canon', src: 'bori', note: 'The Pandavas and Draupadi walk north and fall one by one; Yudhishthira reaches heaven.' }
	],
	sagas: [
		{ id: 'nala', name: 'The story of Nala and Damayanti', start: 2.17, end: 2.26, status: 'canon', src: 'bori' },
		{ id: 'gita', name: 'The Bhagavad Gita', start: 5.2, end: 5.34, status: 'canon', src: 'bori' },
		{ id: 'kurukshetra', name: 'The eighteen days', start: 5, end: 10, status: 'canon', src: 'bori' },
		{ id: 'bed-of-arrows', name: 'Bhishma\u2019s teaching from the bed of arrows', start: 11.15, end: 13, status: 'canon', src: 'bori' }
	],
	works: [
		{
			id: 'epic', title: 'The Mahabharata (Sanskrit)', kind: 'poem', start: 0, end: 18,
			released: -100, releasedLabel: 'c. 400 BC–AD 400', releasedStatus: 'estimate',
			status: 'canon', src: 'brockington',
			note: 'Told as Vyasa\u2019s poem; Vyasa is also a character in it, grandfather of both sides.'
		},
		{
			id: 'gita', title: 'The Bhagavad Gita', kind: 'poem', start: 5.2, end: 5.34,
			released: -150, releasedLabel: 'c. 2nd–1st c. BC', releasedStatus: 'estimate',
			saga: 'gita', status: 'canon', src: 'brockington',
			note: 'Krishna\u2019s teaching to Arjuna between the two armies, before the first day of battle.'
		},
		{ id: 'bori', title: 'Critical edition (Pune)', kind: 'book', start: 0, end: 18, released: 1919, releasedLabel: '1919–1966', status: 'canon', src: 'bori' },
		{ id: 'ganguli', title: 'Ganguli\u2019s English translation', kind: 'book', start: 0, end: 18, released: 1883, releasedLabel: '1883–1896', status: 'adaptation', src: 'ganguli' },
		{ id: 'brook', title: 'Peter Brook\u2019s The Mahabharata', kind: 'film', start: 0, end: 18, released: 1989, status: 'adaptation', src: 'adapt' },
		{ id: 'chopra', title: 'Mahabharat (B.R. Chopra)', kind: 'series', start: 0, end: 12, released: 1988, releasedLabel: '1988–1990', status: 'adaptation', src: 'adapt' },
		{ id: 'starplus', title: 'Mahabharat (Star Plus)', kind: 'series', start: 0, end: 12, released: 2013, releasedLabel: '2013–2014', status: 'adaptation', src: 'adapt' }
	],
	characters: [
		{
			id: 'bhishma', name: 'Bhishma', color: '#c9d6e0',
			blurb: 'The prince who gave up the throne and marriage, and served the Kuru house to the end.',
			points: [
				{ t: 0.41, f: 0.6, label: 'Devavrata, son of Shantanu and the river Ganga, the heir' },
				{ t: 0.42, f: 0.3, label: 'Vows never to marry or rule so his father can wed Satyavati; named Bhishma', turn: true },
				{ t: 0.43, f: 0.1, label: 'Carries off the princesses of Kashi; Amba is wronged' },
				{ t: 1.85, f: -0.5, label: 'Sits silent while Draupadi is dragged into the hall', meet: 'hall' },
				{ t: 5.05, f: 0.3, label: 'Commands the Kaurava army for the first ten days' },
				{ t: 5.97, f: -0.8, label: 'Falls on the tenth day, Arjuna\u2019s arrows shot from behind Shikhandi', turn: true, meet: 'bhishma-falls' },
				{ t: 11.15, f: 0.5, label: 'Teaches Yudhishthira dharma from the bed of arrows', meet: 'teaching' },
				{ t: 12.99, f: 0.7, label: 'Chooses his hour and dies when the sun turns north' }
			]
		},
		{
			id: 'karna', name: 'Karna', color: '#e8b45c',
			blurb: 'Kunti\u2019s first son, raised by a charioteer, who fought his brothers to the end.',
			points: [
				{ t: 0.46, f: -0.5, label: 'Born to Kunti and the Sun, set adrift, raised by the charioteer Adhiratha', turn: true },
				{ t: 0.56, f: 0.4, label: 'Mocked at the tournament as a charioteer\u2019s son; Duryodhana makes him king of Anga', turn: true, meet: 'tournament' },
				{ t: 1.85, f: 0.3, label: 'Calls for Draupadi and the Pandavas to be stripped in the hall', meet: 'hall' },
				{ t: 2.96, f: -0.2, label: 'Gives his born armour and earrings to Indra, disguised as a brahmin' },
				{ t: 4.71, f: -0.4, label: 'Krishna tells him he is Kunti\u2019s son and offers him the throne; he refuses', turn: true },
				{ t: 4.73, f: -0.5, label: 'Promises Kunti to spare four of her sons, but not Arjuna' },
				{ t: 4.84, f: -0.3, label: 'Slighted by Bhishma, vows not to fight while he commands' },
				{ t: 7.05, f: 0.4, label: 'Commands the Kauravas on the sixteenth and seventeenth days' },
				{ t: 7.97, f: -1, label: 'His chariot wheel sinks; Arjuna kills him on the seventeenth day', turn: true, meet: 'karna-dies' },
				{ t: 17.85, f: 0.6, label: 'Seen in heaven among the gods', meet: 'heaven' }
			]
		},
		{
			id: 'arjuna', name: 'Arjuna', color: '#7fb6e0',
			blurb: 'The archer who would not fight, and was told why he must.',
			points: [
				{ t: 0.55, f: 0.5, label: 'Drona\u2019s best pupil' },
				{ t: 0.56, f: 0.6, label: 'Outshines the princes at the tournament', meet: 'tournament' },
				{ t: 0.8, f: 0.8, label: 'Strings the bow and wins Draupadi', turn: true, meet: 'svayamvara' },
				{ t: 1.85, f: -0.7, label: 'Lost at dice, he watches Draupadi\u2019s humiliation', meet: 'hall' },
				{ t: 2.13, f: 0.6, label: 'Wrestles Shiva disguised as a hunter and wins his weapon' },
				{ t: 3.75, f: 0.5, label: 'As the eunuch dancer Brihannala, routs the Kuru cattle raid' },
				{ t: 5.2, f: -0.5, label: 'Drops his bow between the armies', meet: 'gita' },
				{ t: 5.34, f: 0.4, label: 'Taught by Krishna, takes it up again', turn: true },
				{ t: 5.97, f: -0.2, label: 'Brings down Bhishma, his grandsire', meet: 'bhishma-falls' },
				{ t: 6.28, f: -0.8, label: 'His son Abhimanyu killed in the circle formation' },
				{ t: 6.7, f: 0.3, label: 'Kills Jayadratha before sunset, as he vowed' },
				{ t: 7.97, f: 0.6, label: 'Kills Karna', meet: 'karna-dies' },
				{ t: 15.85, f: -0.8, label: 'After Krishna\u2019s death he cannot hold off robbers; his strength is gone', turn: true },
				{ t: 16.6, f: -0.5, label: 'Falls on the road north' }
			]
		},
		{
			id: 'yudhishthira', name: 'Yudhishthira', color: '#d8c9a0',
			blurb: 'The son of Dharma, who gambles everything and is tested to the last.',
			points: [
				{ t: 0.51, f: 0.4, label: 'Born to Kunti by the god Dharma, the eldest Pandava' },
				{ t: 1.45, f: 0.9, label: 'The royal consecration at Indraprastha makes him supreme king' },
				{ t: 1.8, f: -0.9, label: 'Stakes his kingdom, his brothers, himself and Draupadi, and loses', turn: true, meet: 'dice' },
				{ t: 2.99, f: 0.2, label: 'Answers the yaksha\u2019s questions and saves his brothers' },
				{ t: 6.95, f: -0.4, label: 'Says \u201cAshvatthama is dead\u201d of an elephant; his chariot sinks to the ground', turn: true },
				{ t: 8.25, f: 0.3, label: 'Kills Shalya on the eighteenth day' },
				{ t: 10.98, f: -0.8, label: 'Learns from Kunti that Karna was his elder brother' },
				{ t: 11.1, f: -0.3, label: 'Crowned at Hastinapura, though he longs to renounce it', meet: 'crowning' },
				{ t: 11.15, f: 0.2, label: 'Learns kingship from Bhishma', meet: 'teaching' },
				{ t: 13.85, f: 0.5, label: 'Performs the horse sacrifice' },
				{ t: 16.9, f: 0.6, label: 'Refuses to enter heaven without the dog, who is Dharma in disguise', turn: true },
				{ t: 17.35, f: -0.7, label: 'Finds his brothers in hell and chooses to stay with them', turn: true },
				{ t: 17.85, f: 0.9, label: 'The vision lifts; he sheds his body and joins them in heaven', meet: 'heaven' }
			]
		},
		{
			id: 'draupadi', name: 'Draupadi', color: '#e08a8a',
			blurb: 'Born from fire, wife of the five brothers, the one the war is fought over.',
			points: [
				{ t: 0.8, f: 0.7, label: 'Won by Arjuna at her bridegroom choice; wife of all five brothers', meet: 'svayamvara' },
				{ t: 1.45, f: 0.8, label: 'Queen at Indraprastha' },
				{ t: 1.85, f: -1, label: 'Dragged into the hall by Duhshasana; the attempt to strip her fails', turn: true, meet: 'hall' },
				{ t: 1.88, f: -0.3, label: 'Wins her husbands\u2019 freedom with Dhritarashtra\u2019s boons' },
				{ t: 3.27, f: -0.6, label: 'Assaulted by Kichaka at Virata\u2019s court; Bhima kills him' },
				{ t: 4.41, f: -0.3, label: 'Shows Krishna her unbound hair and asks that there be no peace' },
				{ t: 7.88, f: 0.2, label: 'Bhima kills Duhshasana, keeping the vow he made in the hall' },
				{ t: 9.45, f: -1, label: 'Her five sons killed in Ashvatthama\u2019s night raid', turn: true },
				{ t: 11.1, f: 0.1, label: 'Queen again at Hastinapura', meet: 'crowning' },
				{ t: 16.4, f: -0.4, label: 'The first to fall on the road north' },
				{ t: 17.85, f: 0.8, label: 'Seen in heaven, radiant', meet: 'heaven' }
			]
		}
	],
	beats: [
		{ beat: 'hidden-heir', t: 0.46, label: 'Karna set adrift and raised by a charioteer', who: 'karna', status: 'reading' },
		{ beat: 'mentor', t: 0.55, label: 'Drona teaches the princes', status: 'reading' },
		{ beat: 'golden-age', t: 1.03, label: 'Indraprastha and Maya\u2019s hall', status: 'reading' },
		{ beat: 'betrayal', t: 1.78, label: 'Shakuni throws the dice for Duryodhana', status: 'reading' },
		{ beat: 'hubris', t: 1.8, label: 'Yudhishthira stakes everything, Draupadi last', status: 'reading' },
		{ beat: 'fall', t: 1.96, label: 'The second game: the kingdom lost', status: 'reading' },
		{ beat: 'exile', t: 2.0, label: 'Twelve years in the forest, then a year in hiding', status: 'reading' },
		{ beat: 'return', t: 3.97, label: 'The Pandavas reveal themselves at Virata\u2019s court', status: 'reading' },
		{ beat: 'fellowship', t: 4.1, label: 'Seven armies gather for the Pandavas', status: 'reading' },
		{ beat: 'temptation', t: 4.71, label: 'Krishna offers Karna the throne', who: 'karna', status: 'reading' },
		{ beat: 'call', t: 5.2, label: 'Arjuna\u2019s despair and Krishna\u2019s teaching', who: 'arjuna', status: 'reading' },
		{ beat: 'mentor', t: 5.25, label: 'Krishna as charioteer and teacher', who: 'arjuna', status: 'reading' },
		{ beat: 'sacrifice', t: 5.85, label: 'Bhishma tells the Pandavas how he can be brought down', who: 'bhishma', status: 'reading' },
		{ beat: 'mentor-death', t: 5.97, label: 'Bhishma falls', status: 'reading' },
		{ beat: 'mentor-death', t: 6.95, label: 'Drona killed after the half-lie', status: 'reading' },
		{ beat: 'restoration', t: 11.1, label: 'Yudhishthira crowned at Hastinapura', status: 'reading' },
		{ beat: 'turn', t: 13.7, label: 'Krishna revives the stillborn Parikshit, the last heir', status: 'reading' },
		{ beat: 'fading', t: 15.5, label: 'Krishna dies and Dvaraka sinks; by tradition, the Kali Yuga begins', status: 'reading' },
		{ beat: 'next-generation', t: 16.2, label: 'Parikshit crowned as the Pandavas leave', status: 'reading' },
		{ beat: 'descent', t: 17.35, label: 'Yudhishthira\u2019s vision of hell', who: 'yudhishthira', status: 'reading' },
		{ beat: 'ending', t: 17.85, label: 'The ascent to heaven', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'There is no single energy that runs through the world. Dharma is a law of right conduct, not a power to draw on. Divine weapons (astras) are given by the gods and called up with mantras, and tapas, the heat built by austerity, can win boons from the gods.',
		divine: { name: 'Krishna', gloss: 'In the text, Krishna is an avatar of Vishnu, born to restore dharma: a Yadava prince, Arjuna\u2019s charioteer and the Pandavas\u2019 counsellor. In the Bhagavad Gita he reveals his universal form to Arjuna. Other gods appear too, among them Indra, Shiva and Dharma.', src: 'ganguli' },
		concepts: [
			{ name: 'Dharma', gloss: 'Right conduct, duty and the order that holds the world together. The epic keeps asking what dharma demands when duties clash; Yudhishthira is the son of the god Dharma.', src: 'bori' },
			{ name: 'Karma', gloss: 'Actions bear fruit, in this life and in later ones. The text explains many fates, Karna\u2019s and Bhishma\u2019s among them, by deeds and curses from before.', src: 'bori' },
			{ name: 'The yugas', gloss: 'Four ages of the world, each worse than the one before. The war is fought between the Dvapara and Kali ages, and tradition dates the Kali Yuga, the age of strife, from Krishna\u2019s death.', src: 'ganguli' },
			{ name: 'Action without attachment', gloss: 'Krishna\u2019s teaching in the Bhagavad Gita: do your duty, but without clinging to its results. Arjuna must fight, but not for gain.', src: 'ganguli' }
		]
	},
	misfit:
		'The Mahabharata has no creation and no single dark age to wait out: the world it opens on is already old, and its dark age is the Kali Yuga that begins as it ends. The victory is ruinous, nearly everyone on both sides dies, and the winning side wins by deceptions that Krishna counsels and the text does not hide. Restoration comes only to be grieved, and the righteous king spends his reign wishing he had renounced it.',
	pictures: [
		{ src: '/arc/mahabharata/ravi-varma-bhishma-oath.webp', title: 'Bhishma\u2019s vow', credit: 'Raja Ravi Varma, oil painting, late 19th century. Public domain, via Wikimedia Commons', t: 0.42 },
		{ src: '/arc/mahabharata/ravi-varma-draupadi-vastraharan.webp', title: 'Draupadi dragged into the hall after the dice game', credit: 'Raja Ravi Varma, Draupadi Vastraharan, c. 1888\u201390. Public domain, via Wikimedia Commons', t: 1.85 },
		{ src: '/arc/mahabharata/ravi-varma-keechaka-sairandhri.webp', title: 'Draupadi, disguised as the maid Sairandhri, turns away Kichaka', credit: 'Raja Ravi Varma, Keechaka and Sairandhri, 1890. Public domain, via Wikimedia Commons', t: 3.4 },
		{ src: '/arc/mahabharata/ravi-varma-krishna-envoy.webp', title: 'Krishna as envoy at the Kaurava court', credit: 'Raja Ravi Varma, Krishna as Envoy, 1905. Public domain, via Wikimedia Commons', t: 4.6 },
		{ src: '/arc/mahabharata/krishna-arjuna-gita.webp', title: 'Krishna, as charioteer, teaches Arjuna before the battle', credit: 'Unknown South Indian artist, from an album of seventy paintings of Hindu deities, c. 1830, British Museum (1992,0410,0.1.15). Public domain, via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'Blue-skinned Krishna drives a gilded, domed chariot drawn by white horses; Arjuna sits inside with his hands joined, under red banners, one bearing Hanuman.', t: 5.25 },
		{ src: '/arc/mahabharata/bhishma-bed-of-arrows.webp', title: 'Bhishma falls on a bed of arrows, Arjuna standing over him', credit: 'Unknown artist, popular print, c. 1895. Public domain, via Wikimedia Commons', t: 5.97 },
		{ src: '/arc/mahabharata/razmnama-bhima-duryodhana.webp', title: 'Bhima defeats Duryodhana', credit: 'Folio from a Razmnama (Persian Mahabharata), Mughal, c. 1616\u201317, Metropolitan Museum of Art. CC0, via Wikimedia Commons', t: 8.9 }
	],
	picturesTitle: 'Paintings of the epic, from Mughal folios to Ravi Varma',
	cover: {
		src: '/arc/mahabharata/angkor-kurukshetra-relief.webp',
		title: 'The armies at Kurukshetra',
		credit: 'Battle of Kurukshetra bas-relief, west gallery, Angkor Wat, Cambodia, 12th century. Photo: Hans Stieglitz, 2008, via Wikimedia Commons',
		licence: 'CC BY-SA 3.0',
		kind: 'art',
		alt: 'Carved sandstone relief: a close rank of crowned foot soldiers with spears on their shoulders, marching in step.',
		t: 5.5
	},
	lineage: {
		title: 'The house of Kuru',
		people: [
			{ id: 'shantanu', name: 'Shantanu', partners: ['ganga', 'satyavati'] },
			{ id: 'ganga', name: 'Ganga' },
			{ id: 'satyavati', name: 'Satyavati' },
			{ id: 'bhishma', name: 'Bhishma', parents: ['shantanu', 'ganga'], character: 'bhishma' },
			{ id: 'vyasa', name: 'Vyasa', parents: ['satyavati'] },
			{ id: 'ambika', name: 'Ambika' },
			{ id: 'ambalika', name: 'Ambalika' },
			{ id: 'dhritarashtra', name: 'Dhritarashtra', parents: ['vyasa', 'ambika'], partners: ['gandhari'] },
			{ id: 'gandhari', name: 'Gandhari' },
			{ id: 'pandu', name: 'Pandu', parents: ['vyasa', 'ambalika'], partners: ['kunti'] },
			{ id: 'kunti', name: 'Kunti' },
			{ id: 'karna', name: 'Karna', parents: ['kunti'], character: 'karna' },
			{ id: 'yudhishthira', name: 'Yudhishthira', parents: ['pandu', 'kunti'], character: 'yudhishthira' },
			{ id: 'bhima', name: 'Bhima', parents: ['pandu', 'kunti'] },
			{ id: 'arjuna', name: 'Arjuna', parents: ['pandu', 'kunti'], character: 'arjuna' },
			{ id: 'duryodhana', name: 'Duryodhana', parents: ['dhritarashtra', 'gandhari'] },
			{ id: 'draupadi', name: 'Draupadi', partners: ['yudhishthira', 'bhima', 'arjuna'], character: 'draupadi' },
			{ id: 'abhimanyu', name: 'Abhimanyu', parents: ['arjuna'] }
		]
	},
	cyclic: true
};
