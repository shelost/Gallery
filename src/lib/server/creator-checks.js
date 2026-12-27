/*
 * Which of a creator's carousels pass today's quality checks, for a creator page set to show only those
 * (creator-pages.js, `checks: "pass"` in their access.json entry). The rule is the Sprint 1 page's (audit-remix.js
 * rxOk): all five checks passed, on today's gate or newer. A carousel with no record (not graded yet, or a record
 * that can't be read) doesn't pass: nothing is shown that hasn't been checked.
 */

/* Today's gate: keep in step with RX_GATE in src/lib/audit/js/audit-remix.js. */
export const GATE = 17;
const CHECKS = ['voice', 'coherence', 'layout', 'look', 'photos'];

/** Whether a quality record passed all five checks on today's gate. */
export function passesToday(q) {
	if (!q || typeof q !== 'object' || q.passed !== true || !(Number(q.version) >= GATE)) return false;
	return CHECKS.every((k) => q.checks?.[k]?.passed === true);
}

/**
 * The record a carousel is judged by. A run the editor saved a copy of (copyAt: when, ms, to the second) is drawn
 * from that copy, so only the copy's own grade (quality.edited.json) judges it, and only a grade made since it was
 * saved; none, and it has no record. A run with no copy is judged by its own (quality.json).
 *
 * The two times come from two clocks (the store's, the cloud's), so a grade made right after the save can read a
 * moment earlier: SKEW allows for that. A save grades as it goes (saveCarousel), so a grade minutes older than the
 * copy is of other words.
 */
const SKEW = 60e3;
export function recordFor({ copyAt, edited, run }) {
	if (copyAt == null) return run ?? null;
	if (!Number.isFinite(copyAt)) return null;
	const gradedAt = Date.parse(edited?.at ?? '');
	return edited && gradedAt >= copyAt - SKEW ? edited : null;
}

/**
 * The runs (in their order) whose record (`read(id)`) passes, read a few at a time. A read that throws doesn't pass,
 * nor, past `deadline` ms, do the runs still unread; either way `complete` is false, so the answer is kept only
 * briefly. A hung or failing cloud can hide carousels for a moment but never hold the page.
 */
export async function keepPassing(runs, read, { atOnce = 12, deadline = 8000 } = {}) {
	const ok = new Array(runs.length).fill(false);
	let next = 0;
	let late = false;
	let failed = false;
	const one = async () => {
		for (let i; !late && (i = next++) < runs.length; ) {
			const q = await (async () => read(runs[i].id))().catch(() => ((failed = true), null));
			if (!late) ok[i] = passesToday(q);
		}
	};
	let timer;
	const out = new Promise((done) => (timer = setTimeout(() => done((late = true)), deadline)));
	await Promise.race([Promise.all(Array.from({ length: Math.min(atOnce, runs.length) }, one)), out]);
	clearTimeout(timer);
	return { kept: runs.filter((_, i) => ok[i]), complete: !late && !failed && next >= runs.length };
}
