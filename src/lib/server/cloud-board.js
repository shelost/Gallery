import { cloudGens } from './cloud-gens.js';

/*
 * The cloud's job board, asked once for many requests.
 *
 * GET /jobs and GET /gens are read from a Durable Object, and the Cloudflare account's Durable Object reads are
 * budgeted per day. On Dec 21 the page's polling (every 2-5 s per open tab, each poll one /jobs) read 5.1M rows by
 * 03:49 UTC; on Dec 20 the budget ran out and the board answered 500 until midnight. So every request on this
 * server instance shares one answer: /jobs for JOBS_TTL, /gens for GENS_TTL, and a request that comes while one is
 * being asked waits for that one instead of asking again.
 *
 * When the board fails, the last answer it gave is served instead (marked stale), so the page never goes blank,
 * and the board isn't asked again for a while (FAILED_TTL) rather than on every request.
 */
export const JOBS_TTL = 10e3;
export const GENS_TTL = 60e3;
export const FAILED_TTL = 30e3;
/* A job /jobs says finished this recently, which the shared /gens answer doesn't list yet, makes the next /gens ask reach the board. */
export const JUST_FINISHED_MS = 10 * 60e3;
/* How long asking for the list waits on /jobs before answering from what it has. */
export const JOBS_WAIT_MS = 300;

/**
 * `load()` once per `ttl` ms, however many ask. An answer `good` rejects (or a throw) is a failure: the last good
 * answer is served through `stale(kept, failed, keptAt)` if there is one, else the failed answer itself (null for a
 * throw), and that is kept for `failedTtl` ms. `clear()` makes the next ask load again, and an answer already on its way
 * when it was called is passed on but not kept (it may have left before what the clear was for).
 */
export function sharedCache(load, { ttl, failedTtl = ttl, good = (v) => v != null, stale = (kept) => kept, now = () => Date.now() }) {
	let served = null; // { value, at, ttl }: what is answered until at + ttl
	let kept = null; // { value, at }: the last good answer
	let pending = null;
	let cleared = 0;
	const ask = async () => {
		const since = cleared;
		const value = await load().catch(() => null);
		const at = now();
		let answer;
		if (good(value)) {
			kept = { value, at };
			answer = { value, at, ttl };
		} else {
			answer = { value: kept ? stale(kept.value, value, kept.at) : value, at, ttl: failedTtl };
		}
		if (since === cleared) served = answer;
		return answer.value;
	};
	return {
		get() {
			if (served && now() - served.at < served.ttl) return Promise.resolve(served.value);
			return (pending ??= ask().finally(() => (pending = null)));
		},
		clear() {
			served = null;
			cleared++;
		}
	};
}

/**
 * The board's two lists, shared: `jobs()` (what it is doing and today's spend, or null when it is down and never
 * answered here) and `gens()` (the finished carousels, cloud-gens.js). `jobsChanged()` after a request is added,
 * so the next ask shows it. `ask(path)` calls the cloud (a Response, or null when it couldn't be reached);
 * `read` and `write` are the data's store.
 */
export function cloudBoard({ ask, read, write, now = () => Date.now() }) {
	/*
	 * A carousel that finishes shows as done in /jobs up to a minute before the shared /gens answer lists it, and its row
	 * on Create waits for the list to become the finished carousel. So a job /jobs says just finished, which the last list
	 * doesn't have, makes the next /gens ask reach the board: once per job (`refreshedFor`), so one the board never lists
	 * can't turn every /jobs refresh into a /gens read.
	 */
	let listed = null;
	const refreshedFor = new Set();
	const jobs = sharedCache(
		async () => {
			const res = await ask('/jobs');
			const value = res?.ok ? await res.json() : null;
			if (listed && Array.isArray(value?.items)) {
				const fresh = value.items.filter(
					(i) => i?.status === 'done' && i.jobId && !listed.has(i.jobId) && !refreshedFor.has(i.jobId) && now() - (Date.parse(i.endedAt || i.at || '') || 0) < JUST_FINISHED_MS
				);
				if (fresh.length) {
					if (refreshedFor.size > 500) refreshedFor.clear();
					for (const i of fresh) refreshedFor.add(i.jobId);
					gens.clear();
				}
			}
			return value;
		},
		{ ttl: JOBS_TTL, failedTtl: FAILED_TTL, stale: (kept) => ({ ...kept, stale: true }), now }
	);
	const listGens = async () => {
		const got = await cloudGens({ ask, read, write, now });
		if (Array.isArray(got?.jobs)) listed = new Set(got.jobs.map((j) => j?.id));
		return got;
	};
	const gens = sharedCache(listGens, {
		ttl: GENS_TTL,
		good: (g) => g?.cloud?.ok === true,
		/* The board's last list, held here, is at least as new as the copy kept beside the data. */
		stale: (kept, failed, at) => ({ jobs: kept.jobs, cloud: { ok: false, from: 'memory', at: new Date(at).toISOString() } }),
		now
	});
	/*
	 * The list is asked of whichever instance answers, so it looks at /jobs (shared, JOBS_TTL) first, but waits for it
	 * only JOBS_WAIT_MS: a slow or down board never holds up the list's own copy.
	 */
	const gensNow = async () => {
		await Promise.race([jobs.get().catch(() => null), new Promise((ok) => setTimeout(ok, JOBS_WAIT_MS))]);
		return gens.get();
	};
	return { jobs: jobs.get, gens: gensNow, jobsChanged: jobs.clear };
}
