// The paper's text marks every localized name as [[id]] or [[id|display text]], so the page
// can show the modern name on hover and the pipeline can check that names stay consistent.
// *Asterisks* set a Latin or Greek term in italics.

const TOKEN = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]|\*([^*]+)\*/g;

/**
 * @typedef {{ type: 'text', text: string } | { type: 'name', id: string, text: string | null } | { type: 'em', text: string }} Token
 * @param {string} source
 * @returns {Token[]}
 */
export function tokenize(source) {
	/** @type {Token[]} */
	const out = [];
	let last = 0;
	for (const match of source.matchAll(TOKEN)) {
		if (match.index > last) out.push({ type: 'text', text: source.slice(last, match.index) });
		if (match[1]) out.push({ type: 'name', id: match[1], text: match[2] ?? null });
		else out.push({ type: 'em', text: match[3] });
		last = match.index + match[0].length;
	}
	if (last < source.length) out.push({ type: 'text', text: source.slice(last) });
	return out;
}

/**
 * Names like "the Senate" carry their own article, so "before the [[senate]]" would print
 * "the the Senate". Drop the name's article when the text already supplies one.
 * @param {string} before the text just ahead of the name
 * @param {string} name
 */
export function withoutDoubleArticle(before, name) {
	return /\bthe\s+$/i.test(before) ? name.replace(/^the\s+/i, '') : name;
}

/** Every lexicon id a piece of text uses. @param {string} source */
export function idsIn(source) {
	return [...source.matchAll(TOKEN)].filter((m) => m[1]).map((m) => m[1]);
}

/**
 * Plain text, with names resolved through the lexicon.
 * @param {string} source
 * @param {Map<string, { name: string, modern: string }>} lexicon
 * @param {'local' | 'modern'} mode
 */
/** Fold case and long vowels, so "Tribūnī" and "tribuni" compare equal. @param {string} s */
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * The modern name to show for a localized one, plural when the display text is the
 * entry's plural ("[[colonel|tribunes]]" reads "colonels").
 * @param {any} entry @param {string | undefined} display
 */
export function modernFor(entry, display) {
	if (display && entry.plural && entry.modernPlural && fold(display).replace(/^the /, '') === fold(entry.plural).replace(/^the /, '')) return entry.modernPlural;
	return entry.modern;
}

export function plain(source, lexicon, mode = 'local') {
	let out = '';
	for (const t of tokenize(source)) {
		if (t.type !== 'name') out += t.text;
		else {
			const entry = lexicon.get(t.id);
			out += !entry ? (t.text ?? t.id) : withoutDoubleArticle(out, mode === 'modern' ? modernFor(entry, t.text) : (t.text ?? entry.name));
		}
	}
	return out;
}

/** @param {{ entries: any[] }} lexicon */
export function indexLexicon(lexicon) {
	return new Map(lexicon.entries.map((e) => [e.id, e]));
}
