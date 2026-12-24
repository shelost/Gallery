/* Create's feed of carousels being made, as on Midjourney: every request not back yet takes its own row at the top of
   the list, its slides landing in their places as they are written, and when it finishes that same row becomes the
   finished carousel where it stands. These are the rules over the queue the server returns (/audit/queue), kept
   apart from the drawing (pendingRows and jobsPoll in audit-sandbox.js) so they can be tested on their own
   (tests/jobs-feed.test.mjs). Everything comes from the server, so a page reloaded mid-run draws the same rows. */

/* How long a finished request keeps its row while its carousel isn't in the list yet (the list can come a poll
   later than the queue): long enough to cover that, short enough that a carousel that never lands doesn't stay. */
const FEED_HOLD_MS = 10 * 60e3;

/* A finished request still waiting for its carousel to reach the list: its row stays, so it never blinks out
   between the queue saying done and the list having it. `has(q)`: whether the list has q's carousel. */
function feedHolding(q, has, now = Date.now()) {
  return q?.status === "done" && !!q.jobId && !has(q) && now - (Date.parse(q.endedAt || q.at || "") || 0) < FEED_HOLD_MS;
}

/* The requests the feed shows as rows, newest first: queued, waiting, running and failed ones, and finished ones
   whose carousel hasn't reached the list yet. `keep(q)`: the page's own scope and filters. */
function feedRows(queue, { has = () => false, keep = () => true, now = Date.now() } = {}) {
  return (Array.isArray(queue) ? queue : [])
    .filter((q) => q && q.id && keep(q) && (q.status !== "done" || feedHolding(q, has, now)))
    .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
}

/* The rows to hand over: requests shown as rows (`shown`, their ids) that have finished and whose carousel is now
   in the list. Each row becomes that carousel in place. */
function feedHandoffs(queue, shown, has) {
  return (Array.isArray(queue) ? queue : []).filter((q) => q && q.status === "done" && q.jobId && shown.has(q.id) && has(q));
}

/* Whether a request belongs under the page's filters, as the carousel it will become would: the creator, the series
   it was asked in, the engine version of when it was asked, and a status a carousel just made can have (not graded,
   editable). `f`: { who, ver, ser, st }; `verOf(q)`: the engine version at the time it was asked. */
function feedMatch(q, f, verOf) {
  if (!f) return true;
  const ser = typeof q.series === "string" ? q.series : q.series?.id || "";
  return (!f.who || q.handle === f.who)
    && (!f.ser || (!!ser && `${q.handle}/${ser}` === f.ser))
    && (!f.ver || verOf(q) === f.ver)
    && (!f.st || f.st === "ungraded" || f.st === "live");
}
