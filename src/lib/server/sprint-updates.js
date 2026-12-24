/*
 * Sprint 1's daily updates, read from the private store (audit/sprint-1/daily.json) for /audit/sprint/updates.
 * No text, names or pictures live in this repo; this only says which shapes may leave the store.
 *
 * A day: { date: 'YYYY-MM-DD', groups: [{ title, items: [text], lede?, blocks? }] }. `title` and `items` are the
 * whole of the older page (titles cut at 40, items at 600), so a day stays readable there. The rest is optional:
 * `lede`, one short caption; `blocks`, the section's pictures and charts, each one of:
 *   goal   { rows: [{ name, state, note, label? }] }  state: live | merged | building | not-started; label: the pill's
 *          own words for that state ("In progress", "Next"), where the default wording doesn't fit
 *   pair   { who, left: { label, pics, n, of }, right: {…}, note }  two sides of slides, each with its count
 *   strips { rows: [{ label, cells: [{ src } | { color } | { photo: true }] }], note }
 *   range  { rows: [{ label, lo, hi, marks: [{ label, v, tone }] }], note }   a 0-100 scale; tone: was | now
 *   shots  { pics: [{ src, cap, state }] }
 *   table  { head: [text], rows: [[text]] }
 * A picture names a file under audit/sprint-1/ (served by /audit/files, behind the password); a colour is a hex.
 * Anything else is dropped: a bad block never takes its section with it.
 *
 * Beside the days, the file may name the sprint itself, for the Sprint 1 homepage's goal and day tabs:
 *   sprint { goal, days: [{ date, holiday? }] }   goal: this week's Super Specific Goal; days: the sprint's days in
 *   order, a holiday carrying its name (a holiday's tab says so and nothing more).
 *
 * And the day cards, the quick read on top of a day (finished work only), kept beside the days rather than in them,
 * so adding them never changes a day's own entry and the older readers (which read only `days` and `sprint`) are
 * untouched:
 *   cards { 'YYYY-MM-DD': [{ title, line?, state?, goal?, pics?, people?, points?, table?, note?, more?, size? }] }
 *     state: live | done; goal { part, line }: which part of the week's goal the card moves (reliable | quality |
 *     open) and one line on how; pics: up to three of the sprint's pictures; people: { name, pic? }, up to six.
 *     The details under the headline: points, up to five short lines (what changed, an example, a number); table,
 *     shaped as a section's table is; note, one small line (where a number comes from, and when it was counted);
 *     more, up to eight longer lines folded shut. size: s | m | l | full, a hint for the bento grid, which
 *     otherwise sizes a card by what it holds.
 */
const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const pct = (x) => (num(x) === null ? null : Math.min(100, Math.max(0, x)));
const list = (x, max) => (Array.isArray(x) ? x.slice(0, max) : []);
const STATES = ['live', 'merged', 'building', 'not-started'];
const PIC = /^sprint-1\/[\w-]+\/(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|webp|png)$/;
const HEX = /^#[0-9a-f]{6}$/i;

const srcOf = (x) => (typeof x === 'string' && PIC.test(x) && !x.includes('..') ? x : null);
function picOf(p) {
	const src = srcOf(p?.src);
	return src ? { src, alt: str(p.alt, 200), cap: str(p.cap, 140), state: str(p.state, 100) } : null;
}
const pics = (x, max) => list(x, max).map(picOf).filter(Boolean);
function cellOf(c) {
	if (typeof c?.color === 'string') return HEX.test(c.color) ? { color: c.color.toLowerCase() } : null;
	if (c?.photo === true) return { photo: true };
	const src = srcOf(c?.src);
	return src ? { src } : null;
}
function sideOf(s) {
	const n = num(s?.n), of = num(s?.of);
	const counted = n !== null && of !== null && of > 0 && n >= 0 && n <= of;
	if ((n !== null || of !== null) && !counted) return null;
	return { label: str(s?.label, 60), pics: pics(s?.pics, 4), n: counted ? n : null, of: counted ? of : null, cap: str(s?.cap, 120) };
}

const BLOCKS = {
	goal: (b) => {
		const rows = list(b.rows, 6).map((r) => ({ name: str(r?.name, 40), state: STATES.includes(r?.state) ? r.state : null, label: str(r?.label, 24), note: str(r?.note, 200) })).filter((r) => r.name);
		return rows.length ? { rows } : null;
	},
	pair: (b) => {
		const left = sideOf(b.left), right = sideOf(b.right);
		if (!left || !right || !(left.pics.length + right.pics.length)) return null;
		return { who: str(b.who, 40), left, right, note: str(b.note, 200) };
	},
	strips: (b) => {
		const rows = list(b.rows, 4).map((r) => ({ label: str(r?.label, 60), cells: list(r?.cells, 12).map(cellOf).filter(Boolean) })).filter((r) => r.cells.length);
		return rows.length ? { rows, note: str(b.note, 200) } : null;
	},
	range: (b) => {
		const rows = list(b.rows, 6)
			.map((r) => ({ label: str(r?.label, 40), lo: pct(r?.lo), hi: pct(r?.hi), marks: list(r?.marks, 6).map((m) => ({ label: str(m?.label, 60), v: pct(m?.v), tone: m?.tone === 'now' ? 'now' : 'was' })).filter((m) => m.label && m.v !== null) }))
			.filter((r) => r.label && r.lo !== null && r.hi !== null && r.lo <= r.hi);
		return rows.length ? { rows, note: str(b.note, 200) } : null;
	},
	shots: (b) => {
		const p = pics(b.pics, 8);
		return p.length ? { pics: p } : null;
	},
	table: (b) => {
		const head = list(b.head, 8).map((h) => str(h, 40) ?? '');
		const rows = list(b.rows, 12).map((r) => list(r, 8).map((c) => (typeof c === 'number' && Number.isFinite(c) ? String(c) : str(c, 80) ?? ''))).filter((r) => r.some(Boolean));
		return rows.length ? { head, rows } : null;
	}
};
function blockOf(b) {
	const make = b && typeof b === 'object' && Object.hasOwn(BLOCKS, b.kind) ? BLOCKS[b.kind] : null;
	const out = make?.(b);
	return out ? { kind: b.kind, ...out } : null;
}

function groupOf(g) {
	const out = { title: str(g?.title, 40), items: list(g?.items, 40).map((i) => str(i, 600)).filter(Boolean) };
	const lede = str(g?.lede, 240);
	const blocks = list(g?.blocks, 12).map(blockOf).filter(Boolean);
	if (lede) out.lede = lede;
	if (blocks.length) out.blocks = blocks;
	return out;
}

/** The store's file as the page may read it: valid days, newest first, each group cut to its allowed shape. */
export function daysOf(doc) {
	return (Array.isArray(doc?.days) ? doc.days : [])
		.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d?.date) && Array.isArray(d.groups))
		.map((d) => ({ date: d.date, groups: d.groups.map(groupOf).filter((g) => g.items.length) }))
		.filter((d) => d.groups.length)
		.sort((a, b) => b.date.localeCompare(a.date));
}

const CARD_STATES = ['live', 'done'];
const GOAL_PARTS = ['reliable', 'quality', 'open'];
const CARD_SIZES = ['s', 'm', 'l', 'full'];
function personOf(p) {
	const name = str(p?.name, 40);
	if (!name) return null;
	const pic = picOf(p.pic);
	return pic ? { name, pic } : { name };
}
function cardOf(c) {
	const title = str(c?.title, 60);
	if (!title) return null;
	const part = GOAL_PARTS.includes(c.goal?.part) ? c.goal.part : null, why = str(c.goal?.line, 140);
	const out = { title, line: str(c.line, 140), state: CARD_STATES.includes(c.state) ? c.state : null, goal: part && why ? { part, line: why } : null };
	const p = pics(c.pics, 3), people = list(c.people, 6).map(personOf).filter(Boolean);
	if (p.length) out.pics = p;
	if (people.length) out.people = people;
	const points = list(c.points, 12).map((x) => str(x, 160)).filter(Boolean).slice(0, 5);
	const more = list(c.more, 8).map((x) => str(x, 300)).filter(Boolean);
	const table = c.table && typeof c.table === 'object' ? BLOCKS.table(c.table) : null;
	const note = str(c.note, 200);
	if (points.length) out.points = points;
	if (table) out.table = table;
	if (note) out.note = note;
	if (more.length) out.more = more;
	if (CARD_SIZES.includes(c.size)) out.size = c.size;
	return out;
}

/** The day cards as the page may read them, by date: a malformed date, list or card is dropped alone. */
export function cardsOf(doc) {
	const c = doc?.cards;
	const out = {};
	if (!c || typeof c !== 'object' || Array.isArray(c)) return out;
	for (const [date, xs] of Object.entries(c).slice(0, 31)) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(xs)) continue;
		const cards = list(xs, 12).map(cardOf).filter(Boolean);
		if (cards.length) out[date] = cards;
	}
	return out;
}

/** The sprint as the homepage may read it: its goal and its days, oldest first, each date once. */
export function sprintOf(doc) {
	const s = doc?.sprint;
	if (!s || typeof s !== 'object') return null;
	const seen = new Set();
	const days = list(s.days, 21)
		.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d?.date) && !seen.has(d.date) && seen.add(d.date))
		.map((d) => ({ date: d.date, holiday: str(d.holiday, 40) }))
		.sort((a, b) => a.date.localeCompare(b.date));
	const goal = str(s.goal, 120);
	return goal || days.length ? { goal, days } : null;
}
