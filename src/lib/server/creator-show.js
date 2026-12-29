/*
 * Which carousels a creator's page lists, for a creator whose access.json entry picks them (creator-pages.js):
 *
 *   show: [ids]   only these of the carousels made for them, in this order. The ones they start from their own page
 *                 show too, above these (where the page showed them being made). A `show` that isn't a list shows none
 *                 of the old ones, rather than all of them.
 *   hide: [ids]   never these, whatever else would list them.
 *
 * Neither set: every finished carousel, newest first, as before. Nothing is deleted either way.
 */

const RUN_ID = /^[\w-]{1,40}$/;
const MAX_IDS = 200;

/** An access entry's list of run ids: null when unset, [] when it isn't a list. */
export function idList(v) {
	if (v === undefined || v === null) return null;
	if (!Array.isArray(v)) return [];
	return [...new Set(v.filter((x) => typeof x === 'string' && RUN_ID.test(x)))].slice(0, MAX_IDS);
}

/** The runs a creator started from their own page (their runs/<handle>.json), as ids: never a slot still being booked. */
export function ownRunIds(rec) {
	const runs = Array.isArray(rec?.runs) ? rec.runs : [];
	return new Set(runs.filter((r) => typeof r?.id === 'string' && RUN_ID.test(r.id) && !r.id.startsWith('held-')).map((r) => r.id));
}

/** Of `runs` (finished, newest first), the ones the page lists, in its order. */
export function pickShown(runs, { show = null, hide = null, own = new Set() } = {}) {
	const hidden = new Set(hide ?? []);
	const open = runs.filter((r) => !hidden.has(r.id));
	if (!show) return open;
	const picked = new Set(show);
	const byId = new Map(open.map((r) => [r.id, r]));
	return [...open.filter((r) => own.has(r.id) && !picked.has(r.id)), ...show.map((id) => byId.get(id)).filter(Boolean)];
}
