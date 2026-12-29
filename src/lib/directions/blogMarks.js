/*
 * A small original mark for each blog post, in the manner of the story marks on /arc: one idea
 * from the essay, drawn in thin lines on a 64-unit square, with a solid dot or two for weight and
 * fainter strokes for what's secondary. No logos or known characters. Marks draw in
 * `currentColor`, so they follow the text colour in light and dark.
 */

const c = 'currentColor';

/** Points round a circle, as `x y` strings. @param {number} n @param {number} r @param {number} [turn] */
function ring(n, r, turn = 0) {
	return Array.from({ length: n }, (_, i) => {
		const a = turn + (i / n) * Math.PI * 2;
		return [32 + Math.cos(a) * r, 32 + Math.sin(a) * r].map((v) => v.toFixed(1));
	});
}

/** @type {Record<string, string>} */
const MARKS = {
	// Whoever Writes the Heroes: one culture's stories spreading out in waves from a source.
	'cultural-capture': `<g fill="none" stroke="${c}"><path d="M22 48a10 10 0 0 1 20 0"/><path d="M14 48a18 18 0 0 1 36 0" opacity=".65"/><path d="M6 48a26 26 0 0 1 52 0" opacity=".35"/></g><circle cx="32" cy="48" r="3.2" fill="${c}"/><path d="M4 54h56" stroke="${c}" opacity=".5"/>`,

	// Whoever Names the Children: names read like the rings of a tree, a wave in each ring.
	'cultural-capture-names': `<g fill="none" stroke="${c}"><circle cx="32" cy="33" r="24"/><ellipse cx="31" cy="34" rx="18" ry="17" opacity=".75"/><ellipse cx="32" cy="34" rx="12" ry="11" opacity=".6"/><ellipse cx="33" cy="33" rx="6.5" ry="6" opacity=".45"/></g><circle cx="33" cy="33" r="2" fill="${c}"/><path d="M33 33l14 -16" stroke="${c}" opacity=".5"/>`,

	// Language Layers: a language as strata, each layer laid down by a different wave.
	'language-layers': `<g fill="none" stroke="${c}"><path d="M8 18c8-3 16 3 24 0s16-3 24 0"/><path d="M8 30c8-3 16 3 24 0s16-3 24 0" opacity=".75"/><path d="M8 42c8-3 16 3 24 0s16-3 24 0" opacity=".55"/><path d="M8 54h48" opacity=".4"/></g><circle cx="20" cy="24" r="1.6" fill="${c}"/><circle cx="40" cy="36" r="1.6" fill="${c}" opacity=".7"/><circle cx="28" cy="48" r="1.6" fill="${c}" opacity=".5"/>`,

	// The End of Russia: a great ring that cracks from the centre outward, not from outside.
	'end-of-russia': `<circle cx="32" cy="32" r="24" fill="none" stroke="${c}"/><g fill="none" stroke="${c}" stroke-linecap="round"><path d="M32 32l6-9 3-12"/><path d="M32 32l-8 5-14 3" opacity=".7"/><path d="M32 32l2 11-3 13" opacity=".5"/></g><circle cx="32" cy="32" r="2.6" fill="${c}"/>`,

	// The Tolkien Mafia: a seeing-stone on its stand, with a light caught inside.
	'tolkien-companies': `<circle cx="32" cy="28" r="18" fill="none" stroke="${c}"/><ellipse cx="32" cy="28" rx="9" ry="9" fill="none" stroke="${c}" opacity=".45"/><circle cx="32" cy="28" r="3" fill="${c}"/><path d="M24 22a10 10 0 0 1 6-5" fill="none" stroke="${c}" opacity=".6"/><path d="M22 52h20M26 46l-4 6M38 46l4 6M24 46h16" fill="none" stroke="${c}" stroke-linecap="round"/>`,

	// Arc: the shared shape of a story, a fall and a return, with the hero at the low point.
	arc: `<path d="M6 22C16 22 18 48 32 48S48 14 58 14" fill="none" stroke="${c}"/><path d="M6 54h52" stroke="${c}" opacity=".4"/><circle cx="32" cy="48" r="3" fill="${c}"/><circle cx="6" cy="22" r="1.4" fill="${c}" opacity=".6"/><circle cx="58" cy="14" r="1.8" fill="${c}"/>`,

	// The World: a globe with its meridians, turned a little.
	world: `<g fill="none" stroke="${c}"><circle cx="32" cy="32" r="24"/><ellipse cx="32" cy="32" rx="11" ry="24" opacity=".7"/><path d="M32 8v48" opacity=".5"/><path d="M9 26h46M9 38h46" opacity=".45"/></g><circle cx="41" cy="22" r="2" fill="${c}"/>`,

	// I Hate AI Chatbots: a chat bubble set beside the picture it should have been.
	chatbots: `<path d="M8 12h28v18H18l-6 6v-6H8z" fill="none" stroke="${c}" stroke-linejoin="round" opacity=".6"/><g fill="${c}" opacity=".6"><circle cx="16" cy="21" r="1.2"/><circle cx="22" cy="21" r="1.2"/><circle cx="28" cy="21" r="1.2"/></g><g fill="none" stroke="${c}"><rect x="28" y="30" width="28" height="22" rx="2"/><path d="M28 47l9-9 6 6 5-5 8 8"/></g><circle cx="49" cy="36" r="2.2" fill="${c}"/>`,

	// India and Europe: two branches, far apart, from one root.
	'india-europe': `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M32 56V36"/><path d="M32 36C32 24 20 22 14 12"/><path d="M32 36C32 24 44 22 50 12"/><path d="M20 20l-8 2M44 20l8 2" opacity=".55"/><path d="M26 56h12" opacity=".5"/></g><circle cx="14" cy="12" r="2.6" fill="${c}"/><circle cx="50" cy="12" r="2.6" fill="${c}"/><circle cx="32" cy="36" r="1.6" fill="${c}" opacity=".7"/>`,

	// Koryo: an atlas of one state at its height, a coast and a reach to the far north.
	kaliphate: `<g fill="none" stroke="${c}"><path d="M14 54c4-8 2-14 8-20s4-14 12-18 16-6 22-2" stroke-linejoin="round"/><path d="M8 20h48M8 32h48M8 44h48" opacity=".25"/><path d="M20 8v48M32 8v48M44 8v48" opacity=".25"/></g><circle cx="56" cy="14" r="2.4" fill="${c}"/><circle cx="16" cy="50" r="1.6" fill="${c}" opacity=".7"/>`,

	// A Mythology for Samhan: an egg, cracking, for the egg-born kings.
	mythology: `<path d="M32 8C20 8 14 26 14 36a18 18 0 0 0 36 0C50 26 44 8 32 8Z" fill="none" stroke="${c}"/><path d="M18 34l6-4 5 5 5-6 5 5 5-4 5 3" fill="none" stroke="${c}" stroke-linejoin="round" opacity=".7"/><path d="M32 4v-1M24 6l-1-1M40 6l1-1" stroke="${c}" stroke-linecap="round" opacity=".5"/><circle cx="32" cy="44" r="2.4" fill="${c}"/>`,

	// The Kaliphate: an old border, redrawn over today's map.
	caliphate: `<g fill="none" stroke="${c}"><path d="M8 40c6-10 14-6 20-14s14-10 28-8" stroke-dasharray="2 3" opacity=".55"/><path d="M8 48c10-4 14-16 24-18s16 4 24-6"/></g><circle cx="32" cy="30" r="3" fill="${c}"/><path d="M8 56h48" stroke="${c}" opacity=".35"/>`,

	// Tribalism: an inner circle that holds together, and one outside it.
	tribalism: `<circle cx="28" cy="32" r="18" fill="none" stroke="${c}" opacity=".55"/><g fill="${c}">${ring(7, 11)
		.map(([x, y]) => `<circle cx="${(+x - 4).toFixed(1)}" cy="${y}" r="2"/>`)
		.join('')}</g><circle cx="28" cy="32" r="2.4" fill="none" stroke="${c}"/><circle cx="55" cy="32" r="2" fill="none" stroke="${c}"/>`,

	// Pivoting My Story Idea: a path that turns a corner.
	pivot: `<path d="M10 52h18a6 6 0 0 0 6-6V14" fill="none" stroke="${c}" stroke-linecap="round"/><path d="M28 20l6-7 6 7" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 52h20" stroke="${c}" stroke-dasharray="2 3" opacity=".45"/><circle cx="10" cy="52" r="2.4" fill="${c}"/>`,

	// The Aesthetics Age: a frame, and a mood rather than a thing inside it.
	americana: `<rect x="10" y="10" width="44" height="44" rx="1" fill="none" stroke="${c}"/><g stroke="${c}"><path d="M16 42h32" opacity=".7"/><path d="M16 36h32" opacity=".5"/><path d="M16 30h32" opacity=".35"/><path d="M16 24h32" opacity=".2"/></g><circle cx="40" cy="22" r="4" fill="${c}"/>`,

	// A Visual Interface for Thought: things you think with laid out as pictures, one picked up.
	pygmalion: `<g fill="none" stroke="${c}" opacity=".55">${[10, 26, 42]
		.flatMap((y) => [10, 26, 42].map((x) => (x === 42 && y === 10 ? '' : `<rect x="${x}" y="${y}" width="12" height="12" rx="1.5"/>`)))
		.join('')}</g><rect x="44" y="6" width="12" height="12" rx="1.5" fill="${c}"/><path d="M38 24l12-12" stroke="${c}" stroke-dasharray="2 2"/>`,

	// My Favorite Movies: a strip of film frames.
	movies: `<g fill="none" stroke="${c}"><rect x="12" y="6" width="40" height="52" rx="1.5"/><path d="M20 6v52M44 6v52" opacity=".6"/><path d="M20 23h24M20 41h24" opacity=".6"/></g><g fill="${c}" opacity=".7">${[11, 17, 29, 35, 47, 53]
		.map((y) => `<rect x="14" y="${y - 1.5}" width="3" height="3"/><rect x="47" y="${y - 1.5}" width="3" height="3"/>`)
		.join('')}</g><circle cx="32" cy="32" r="2.4" fill="${c}"/>`,

	// The AI Palace Economy: a palace front.
	palace: `<g fill="none" stroke="${c}" stroke-linejoin="round"><path d="M10 24L32 10l22 14z"/><path d="M12 48h40M10 54h44"/><path d="M18 26v20M28 26v20M36 26v20M46 26v20" opacity=".65"/></g><circle cx="32" cy="18" r="2" fill="${c}"/>`,

	// The Roman-Persian Wars: two powers pushing at one frontier.
	persia: `<path d="M32 8v48" stroke="${c}" stroke-dasharray="2 3" opacity=".5"/><g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M8 26h18M20 20l6 6-6 6"/><path d="M56 38H38M44 32l-6 6 6 6" opacity=".7"/></g><circle cx="8" cy="26" r="2.4" fill="${c}"/><circle cx="56" cy="38" r="2.4" fill="${c}" opacity=".7"/>`,

	// The Civilization Timeline: lanes of history side by side, each with its own spans.
	timeline: `<path d="M8 54h48" stroke="${c}" opacity=".4"/><g fill="${c}"><rect x="12" y="12" width="18" height="4" rx="2" opacity=".8"/><rect x="34" y="12" width="18" height="4" rx="2" opacity=".8"/><rect x="8" y="24" width="30" height="4" rx="2" opacity=".6"/><rect x="42" y="24" width="12" height="4" rx="2" opacity=".6"/><rect x="16" y="36" width="12" height="4" rx="2" opacity=".45"/><rect x="30" y="36" width="26" height="4" rx="2" opacity=".45"/></g><path d="M38 8v50" stroke="${c}"/><circle cx="38" cy="8" r="2" fill="${c}"/>`,

	// Xi Jinping, the Chinese Bismarck: two links of an iron chain.
	xi: `<g fill="none" stroke="${c}"><rect x="8" y="22" width="30" height="20" rx="10"/><rect x="26" y="22" width="30" height="20" rx="10" opacity=".65"/></g><circle cx="32" cy="32" r="2.4" fill="${c}"/>`,

	// Is Europe Falling Like the Qing?: a column of steps, going down.
	europe: `<path d="M8 12h12v10h12v10h12v10h12v10" fill="none" stroke="${c}" stroke-linejoin="round"/><path d="M8 56h48" stroke="${c}" opacity=".35"/><circle cx="14" cy="8" r="2.4" fill="${c}"/><circle cx="50" cy="48" r="1.6" fill="${c}" opacity=".6"/>`,

	// The Super Mario Bros. Movie: a ticket stub.
	mario: `<path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" fill="none" stroke="${c}" stroke-linejoin="round"/><path d="M40 20v24" stroke="${c}" stroke-dasharray="2 2" opacity=".55"/><path d="M14 28h18M14 36h12" stroke="${c}" opacity=".55"/><circle cx="48" cy="32" r="2.4" fill="${c}"/>`,

	// Doomsday: worlds of a multiverse, crowding into one another.
	doomsday: `<g fill="none" stroke="${c}"><circle cx="26" cy="28" r="14"/><circle cx="40" cy="28" r="14" opacity=".65"/><circle cx="33" cy="40" r="14" opacity=".4"/></g><circle cx="33" cy="32" r="2.6" fill="${c}"/>`,

	// The Markings ARC: a puzzle grid, some cells marked.
	marc: `<g fill="none" stroke="${c}" opacity=".45">${[0, 1, 2, 3]
		.flatMap((r) => [0, 1, 2, 3].map((q) => `<rect x="${10 + q * 11}" y="${10 + r * 11}" width="11" height="11"/>`))
		.join('')}</g><g fill="${c}"><rect x="21" y="10" width="11" height="11"/><rect x="21" y="21" width="11" height="11" opacity=".6"/><rect x="32" y="32" width="11" height="11"/><rect x="43" y="43" width="11" height="11" opacity=".6"/></g>`
};

/** A plain mark for a post without one of its own: a page of text. */
const PAGE = `<g fill="none" stroke="${c}"><path d="M16 8h24l8 8v40H16z" stroke-linejoin="round"/><path d="M22 26h20M22 34h20M22 42h12" opacity=".55"/></g><circle cx="40" cy="16" r="1.8" fill="${c}"/>`;

/** The mark's SVG for a post, by its slug. @param {string} slug */
export function blogMark(slug) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">${MARKS[slug] ?? PAGE}</svg>`;
}
