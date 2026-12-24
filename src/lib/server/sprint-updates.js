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
/* A story item may also be a decision, and Sprint 1's goal was sending carousels to creators. */
const ITEM_STATES = [...CARD_STATES, 'decided'];
const ITEM_PARTS = [...GOAL_PARTS, 'send'];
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

/*
 * The interactive day page (the store's `story`, by date), read in place of a day's cards and entry when a day has
 * one, so the older readers stay untouched. Finished, live work only. A day: { claim, line?, items, details? }.
 *   item { title, line?, state?, goal?, size? (l | m), frames?, slider?, compare?, points?, table?, note? }
 *     frames: a picture, or a few to step through (the states of one thing), each { src, alt, cap, box?, pins? }:
 *       box { x, y, w, h } outlines the part that matters, pins [{ x, y, n }] put point n's number on the picture,
 *       all in percent of the picture.
 *     slider { before: { src, alt, label }, after: {…} }: a real before and after of the same thing, dragged across.
 *     compare { rows: [{ who, left: side, right: side }] }: one row at a time, picked by name (a side as in `pair`).
 *     points [{ t, more?, frame?, row? }]: numbered; each opens to say more, and shows its frame or compare row.
 *   details [{ title, items }]: the day's longer text, finished work only, folded shut.
 * And the sprint's training, for the homepage's chart (`training`):
 *   { claim, line?, stages: [label], rows: [{ name, carousels: [n per stage], slides: [n per stage], note? }],
 *     notes: [text] }
 */
const boxOf = (b) => {
	const x = pct(b?.x), y = pct(b?.y), w = pct(b?.w), h = pct(b?.h);
	return x !== null && y !== null && w && h ? { x, y, w, h } : null;
};
function frameOf(f) {
	const p = picOf(f);
	if (!p) return null;
	const box = boxOf(f.box);
	const pins = list(f.pins, 9).map((q) => ({ x: pct(q?.x), y: pct(q?.y), n: num(q?.n) })).filter((q) => q.x !== null && q.y !== null && q.n >= 1 && q.n <= 9);
	return { ...p, ...(box ? { box } : {}), ...(pins.length ? { pins } : {}) };
}
function slideOf(s) {
	const p = picOf(s);
	return p ? { ...p, label: str(s.label, 40) } : null;
}
function itemOf(c) {
	const title = str(c?.title, 80);
	if (!title) return null;
	const part = ITEM_PARTS.includes(c.goal?.part) ? c.goal.part : null, why = str(c.goal?.line, 160);
	const out = { title, line: str(c.line, 200), state: ITEM_STATES.includes(c.state) ? c.state : null, goal: part && why ? { part, line: why } : null, size: c.size === 'l' ? 'l' : 'm' };
	const frames = list(c.frames, 6).map(frameOf).filter(Boolean);
	if (frames.length) out.frames = frames;
	const before = slideOf(c.slider?.before), after = slideOf(c.slider?.after);
	if (before && after) out.slider = { before, after };
	const rows = list(c.compare?.rows, 6).map((r) => ({ who: str(r?.who, 40), left: sideOf(r?.left), right: sideOf(r?.right) })).filter((r) => r.who && r.left && r.right && r.left.pics.length + r.right.pics.length);
	if (rows.length) out.compare = { rows };
	const points = list(c.points, 6).map((p) => ({ t: str(p?.t, 160), more: str(p?.more, 400), frame: num(p?.frame), row: num(p?.row) })).filter((p) => p.t);
	if (points.length) out.points = points.map((p) => ({ t: p.t, ...(p.more ? { more: p.more } : {}), ...(p.frame !== null && p.frame >= 0 && p.frame < (frames.length || 0) ? { frame: p.frame } : {}), ...(p.row !== null && p.row >= 0 && p.row < rows.length ? { row: p.row } : {}) }));
	const table = c.table && typeof c.table === 'object' ? BLOCKS.table(c.table) : null;
	if (table) out.table = table;
	const note = str(c.note, 240);
	if (note) out.note = note;
	return out;
}
function storyDayOf(s) {
	const claim = str(s?.claim, 140);
	const items = list(s?.items, 8).map(itemOf).filter(Boolean);
	if (!claim || !items.length) return null;
	const details = list(s.details, 12).map((g) => ({ title: str(g?.title, 60), items: list(g?.items, 12).map((i) => str(i, 600)).filter(Boolean) })).filter((g) => g.title && g.items.length);
	return { claim, line: str(s.line, 240), items, ...(details.length ? { details } : {}) };
}

/** The interactive day pages, by date: a malformed day is dropped alone. */
export function storyOf(doc) {
	const s = doc?.story;
	const out = {};
	if (!s || typeof s !== 'object' || Array.isArray(s)) return out;
	for (const [date, d] of Object.entries(s).slice(0, 31)) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
		const day = storyDayOf(d);
		if (day) out[date] = day;
	}
	return out;
}

/** The training chart: every row has a count for every stage, in both measures. */
export function trainingOf(doc) {
	const t = doc?.training;
	const claim = str(t?.claim, 140);
	const stages = list(t?.stages, 6).map((x) => str(x, 40)).filter(Boolean);
	if (!claim || stages.length < 2) return null;
	const counts = (xs) => (Array.isArray(xs) && xs.length === stages.length && xs.every((x) => num(x) !== null && x >= 0) ? xs : null);
	const rows = list(t.rows, 12).map((r) => ({ name: str(r?.name, 40), carousels: counts(r?.carousels), slides: counts(r?.slides), note: str(r?.note, 200) })).filter((r) => r.name && r.carousels && r.slides);
	if (!rows.length) return null;
	return { claim, line: str(t.line, 240), stages, rows, notes: list(t.notes, 4).map((x) => str(x, 300)).filter(Boolean) };
}

/** What the browser gets. A day told as a story sends only its story: its older lists and cards (which can hold
 * work that wasn't finished) stay in the store, and the day keeps an empty entry so its sidebar row and tab stay. */
export function publicDoc(doc) {
	const story = storyOf(doc);
	const cards = cardsOf(doc);
	for (const date of Object.keys(story)) delete cards[date];
	const days = daysOf(doc).map((d) => (story[d.date] ? { date: d.date, groups: [] } : d));
	return { days, sprint: sprintOf(doc), cards, story, training: trainingOf(doc), sprint1: sprintOneOf(doc) };
}

/** Last week's page (Sprint 1, Dec 14 to 20), from `sprint1`: its goal, the headline (who was sent carousels), and
 * its days told as stories, oldest first. Its days may not be written yet: the goal and headline stand alone. */
export function sprintOneOf(doc) {
	const s = doc?.sprint1;
	if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
	const goal = str(s.goal, 140), claim = str(s.claim, 140);
	if (!goal || !claim) return null;
	const days = list(s.days, 7)
		.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d?.date))
		.map((d) => { const day = storyDayOf(d); return day && { date: d.date, ...day }; })
		.filter(Boolean)
		.sort((a, b) => a.date.localeCompare(b.date));
	return { goal, claim, line: str(s.line, 240), span: str(s.span, 40), sent: list(s.sent, 8).map((n) => str(n, 40)).filter(Boolean), days };
}
