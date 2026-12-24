/*
 * The fix report: every problem raised in one review, what was wrong, what changed, and whether it is live. Read from
 * the private store (audit/fix-report/report.json) for /audit/fixes. No words, names or pictures live in this repo;
 * this only says which shapes may leave the store.
 *
 *   { updated: ISO time, title?, intro?, items: [item] }
 *   item {
 *     id, title,
 *     said: [text]            the words the problem was raised in, as said
 *     status: live | built | not-fixed
 *     why?                    for built or not-fixed: what it waits on
 *     wrong?, changed: [text] what was wrong; what changed
 *     checked?                how a live fix was checked (a live item says it, or the page says it isn't checked)
 *     parts: [{ name, status, note? }]   the pieces of one problem, each with its own status
 *     pics: [{ src, cap?, kind, w?, h? }] w/h: the picture's size in px, so it holds its place before it loads; kind: before (the problem marked) | after | theirs (the creator's own slide) | ref
 *     table?: { head: [text], rows: [[text]] }   measured numbers
 *     left: [text]            what still differs
 *     links: [{ label, href }]           pull requests and branches on github.com
 *   }
 * A picture names a file under audit/fix-report/ (served by /audit/files, behind the password). Anything else is
 * dropped: a bad field never takes its item with it.
 */
const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);
const list = (x, max) => (Array.isArray(x) ? x.slice(0, max) : []);
const texts = (x, max, each) => list(x, max).map((t) => str(t, each)).filter(Boolean);

export const STATUSES = ['live', 'built', 'not-fixed'];
const status = (x) => (STATUSES.includes(x) ? x : null);
const KINDS = ['before', 'after', 'theirs', 'ref'];
const PIC = /^fix-report\/[\w-]+(?:\/[\w-]+)*\.(?:jpe?g|webp|png)$/;
const LINK = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:pull\/\d+|tree\/[\w./-]+|commit\/[0-9a-f]{7,40})$/;
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** A picture path the page may ask for: only under fix-report/, never climbing out of it. */
export const picPath = (x) => (typeof x === 'string' && PIC.test(x) && !x.includes('..') ? x : null);

function picOf(p) {
	const src = picPath(p?.src);
	const px = (n) => (Number.isInteger(n) && n > 0 && n <= 10000 ? n : null);
	const w = px(p?.w), h = px(p?.h);
	return src ? { src, cap: str(p.cap, 200), kind: KINDS.includes(p.kind) ? p.kind : 'ref', ...(w && h ? { w, h } : {}) } : null;
}
function partOf(p) {
	const name = str(p?.name, 80), st = status(p?.status);
	return name && st ? { name, status: st, note: str(p.note, 300) } : null;
}
function linkOf(l) {
	const label = str(l?.label, 60), href = typeof l?.href === 'string' && LINK.test(l.href) ? l.href : null;
	return label && href ? { label, href } : null;
}
function tableOf(t) {
	if (!t || typeof t !== 'object') return null;
	const head = list(t.head, 6).map((h) => str(h, 40) ?? '');
	const rows = list(t.rows, 16).map((r) => list(r, 6).map((c) => str(c, 120) ?? '')).filter((r) => r.some(Boolean));
	return rows.length ? { head, rows } : null;
}

function itemOf(i) {
	const id = typeof i?.id === 'string' && ID.test(i.id) ? i.id : null;
	const title = str(i?.title, 80), st = status(i?.status);
	if (!id || !title || !st) return null;
	return {
		id,
		title,
		status: st,
		said: texts(i.said, 6, 600),
		why: st === 'live' ? null : str(i.why, 400),
		wrong: str(i.wrong, 800),
		changed: texts(i.changed, 8, 400),
		checked: st === 'live' ? str(i.checked, 400) : null,
		parts: list(i.parts, 10).map(partOf).filter(Boolean),
		pics: list(i.pics, 8).map(picOf).filter(Boolean),
		table: tableOf(i.table),
		left: texts(i.left, 10, 300),
		links: list(i.links, 8).map(linkOf).filter(Boolean)
	};
}

/** The store's file as the page may read it. */
export function reportOf(doc) {
	const seen = new Set();
	const items = list(doc?.items, 40)
		.map(itemOf)
		.filter((i) => i && !seen.has(i.id) && seen.add(i.id));
	const updated = typeof doc?.updated === 'string' && !Number.isNaN(Date.parse(doc.updated)) ? doc.updated : null;
	return { updated, title: str(doc?.title, 80), intro: str(doc?.intro, 600), items };
}
