/**
 * Side-by-side comparisons, one row per theme. Each table names its columns once;
 * a row gives one cell per column, in the same order.
 */

/** @typedef {{ name: string, color: string }} Column */
/** @typedef {{ theme: string, cells: string[] }} Row */
/** @typedef {{ columns: Column[], rows: Row[] }} Table */

const GREEK = '#c77d86';
const INDIAN = '#e08a35';
const CHINESE = '#6a76a8';
const LATIN = '#c4613f';

/** @type {Table} */
export const EPICS = {
	columns: [
		{ name: 'Greece and Rome', color: GREEK },
		{ name: 'India', color: INDIAN }
	],
	rows: [
		{
			theme: 'The poems',
			cells: [
				'The *Iliad* and the *Odyssey*, about 28,000 lines between them.',
				'The *Mahābhārata* and the *Rāmāyaṇa*. Tradition gives the *Mahābhārata* alone 100,000 verses.'
			]
		},
		{
			theme: 'The poet',
			cells: [
				'Homer, a blind singer by legend, who may never have been one man.',
				'Vyāsa, who compiles the *Mahābhārata* and is the grandfather of both its warring sides. Vālmīki is remembered as the first poet.'
			]
		},
		{
			theme: 'How it lasted',
			cells: [
				'Sung from memory by bards for centuries before anyone wrote it down, in dactylic hexameter.',
				'Recited from memory by bards and then Brahmins for centuries before writing, in the *śloka*, two lines of sixteen syllables.'
			]
		},
		{
			theme: 'The stolen queen',
			cells: [
				'Helen is carried off from Sparta to Troy, and the Greeks sail to besiege the city.',
				'Sītā is carried off from the forest to Lanka, and Rāma’s army crosses the sea to besiege it.'
			]
		},
		{
			theme: 'The bow',
			cells: [
				'Odysseus comes home in disguise, strings the bow none of the suitors can, and wins back his wife.',
				'Rāma lifts and breaks Śiva’s bow, which no other suitor could, and wins Sītā. Arjuna, in disguise, wins Draupadī with a feat of archery.'
			]
		},
		{
			theme: 'The god’s son',
			cells: [
				'Achilles, son of the sea goddess Thetis, fights in armour a god made for him.',
				'Karṇa, son of the sun god, is born wearing armour that cannot be pierced, and gives it away to Indra.'
			]
		},
		{
			theme: 'One weak spot',
			cells: [
				'In later tellings, Achilles was dipped in the Styx, all but the heel, and an arrow finds it.',
				'In later tellings, Duryodhana’s mother made his body hard as iron, all but his thighs, and Bhīma’s club finds them.'
			]
		},
		{
			theme: 'The death that turns the war',
			cells: [
				'Patroclus dies in Achilles’ armour, and Achilles comes back to the fight in a rage.',
				'Arjuna’s son Abhimanyu is trapped and killed, and Arjuna swears to kill the man responsible before sunset.'
			]
		},
		{
			theme: 'A god in the chariot',
			cells: [
				'Athena takes the reins of Diomedes’ chariot and drives him at the god of war.',
				'Krishna drives Arjuna’s chariot and, before the battle, speaks the *Bhagavad Gītā*.'
			]
		},
		{
			theme: 'The rest of the cycle',
			cells: [
				'The Epic Cycle, a ring of mostly lost poems, told the rest: from the apple of discord to the sack of Troy and Odysseus’s death.',
				'The *Mahābhārata* is told as a story within a story, and the *Harivaṃśa* and the Purāṇas fill in what it leaves out.'
			]
		},
		{
			theme: 'The court epic',
			cells: [
				'Virgil’s *Aeneid*, written under Augustus, traces Rome to a prince who escaped from Troy.',
				'Kālidāsa’s *Raghuvaṃśa*, probably written at the Gupta court, traces a royal line through Rāma.'
			]
		},
		{
			theme: 'In the vernaculars',
			cells: [
				'Retold in Old French in the 1160s, then by Chaucer and Shakespeare in English.',
				'Retold by Kamban in Tamil, Krittibas in Bengali and Tulsidas in Awadhi, whose version is the one most of north India knows.'
			]
		}
	]
};

/** @type {Table} */
export const CULTURE = {
	columns: [
		{ name: 'Europe', color: LATIN },
		{ name: 'India', color: INDIAN },
		{ name: 'China', color: CHINESE }
	],
	rows: [
		{
			theme: 'Classical language',
			cells: ['Latin, and Greek in the east', 'Sanskrit', 'Literary Chinese']
		},
		{
			theme: 'What came after it',
			cells: [
				'Its daughters, Italian, French, Spanish, became written languages with national literatures.',
				'So did its daughters, Hindi, Bengali, Marathi, alongside Tamil’s own classics.',
				'The spoken languages drifted apart, but one written language stayed on top of them all.'
			]
		},
		{
			theme: 'Writing',
			cells: [
				'Alphabets, from the Phoenician.',
				'Scripts descended from Brahmi, which was probably adapted from the Aramaic alphabet.',
				'Characters, invented in China, that stand for words rather than sounds.'
			]
		},
		{
			theme: 'National epic',
			cells: [
				'The *Iliad*, the *Odyssey*, the *Aeneid*.',
				'The *Mahābhārata*, the *Rāmāyaṇa*.',
				'No war epic. The classics are poems, histories and books of ritual and philosophy.'
			]
		},
		{
			theme: 'Highest god',
			cells: [
				'Zeus and Jupiter, the sky father, with a wife, children and affairs.',
				'Dyauṣ Pitā, the same sky father, later overshadowed by Indra.',
				'*Tiān*, Heaven, which judges rulers but has no family and no love life.'
			]
		},
		{
			theme: 'Orders of society',
			cells: [
				'Those who pray, those who fight, those who work.',
				'Brahmins, Kshatriyas and Vaishyas, priests, warriors and producers, with a fourth order below.',
				'Scholars, farmers, artisans, merchants. Soldiers had no honoured place in the list.'
			]
		},
		{
			theme: 'The king',
			cells: [
				'*Rēx*, anointed by the Church.',
				'*Rājā*, consecrated by Brahmins.',
				'The Son of Heaven, whose mandate is lost if he rules badly.'
			]
		},
		{
			theme: 'Rebirth',
			cells: [
				'Taught by Pythagoras and Plato, and rejected by the Church.',
				'At the centre of almost every Indian religion.',
				'Arrived from India, with Buddhism.'
			]
		},
		{
			theme: 'Grammar',
			cells: [
				'Greek and Latin grammarians from the 2nd century BC.',
				'Pāṇini, around the 4th century BC, the most complete grammar of the ancient world.',
				'No grammar of Chinese was written until 1898. Scholars made dictionaries and rhyme tables instead.'
			]
		},
		{
			theme: 'Political shape',
			cells: [
				'Many states. Rome held the south and west for a few centuries.',
				'Many states. The Mauryas, the Mughals and the British came close to holding all of it.',
				'One state most of the time since 221 BC.'
			]
		}
	]
};
