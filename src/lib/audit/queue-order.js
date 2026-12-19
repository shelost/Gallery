/*
 * The order the carousel queue is taken in, shared by the Mac runner (scripts/audit-runner.mjs) and the
 * page that shows each request's place in line (audit-sandbox.js keeps a copy of the same rule).
 *
 * A request someone typed on the page (`source: 'manual'`) goes before everything a script queued
 * (batches, re-runs, ship batches: `source: 'script'`, or no source at all), oldest first among them.
 * The rest keep their order: a batch re-run (`redo`) after the others, then oldest first.
 * Requests already running are never touched.
 */
export const isManual = (item) => item?.source === 'manual';
export const takeOrder = (a, b) => Number(isManual(b)) - Number(isManual(a)) || Number(!!a.redo) - Number(!!b.redo) || (a.at || '').localeCompare(b.at || '');
