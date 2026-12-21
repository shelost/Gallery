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

/**
 * `load()` once per `ttl` ms, however many ask. An answer `good` rejects (or a throw) is a failure: the last good
 * answer is served through `stale(kept, failed, keptAt)` if there is one, else the failed answer itself (null for a
 * throw), and that is kept for `failedTtl` ms. `clear()` makes the next ask load again.
 */
export function sharedCache(load, { ttl, failedTtl = ttl, good = (v) => v != null, stale = (kept) => kept, now = () => Date.now() }) {
	let served = null; // { value, at, ttl }: what is answered until at + ttl
	let kept = null; // { value, at }: the last good answer
	let pending = null;
	const ask = async () => {
		const value = await load().catch(() => null);
		const at = now();
		if (good(value)) {
			kept = { value, at };
			served = { value, at, ttl };
		} else {
			served = { value: kept ? stale(kept.value, value, kept.at) : value, at, ttl: failedTtl };
		}
		return served.value;
	};
	return {
		get() {
			if (served && now() - served.at < served.ttl) return Promise.resolve(served.value);
			return (pending ??= ask().finally(() => (pending = null)));
		},
		clear() {
			served = null;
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
	const jobs = sharedCache(
		async () => {
			const res = await ask('/jobs');
			return res?.ok ? res.json() : null;
		},
		{ ttl: JOBS_TTL, failedTtl: FAILED_TTL, stale: (kept) => ({ ...kept, stale: true }), now }
	);
	const gens = sharedCache(() => cloudGens({ ask, read, write, now }), {
		ttl: GENS_TTL,
		good: (g) => g?.cloud?.ok === true,
		/* The board's last list, held here, is at least as new as the copy kept beside the data. */
		stale: (kept, failed, at) => ({ jobs: kept.jobs, cloud: { ok: false, from: 'memory', at: new Date(at).toISOString() } }),
		now
	});
	return { jobs: jobs.get, gens: gens.get, jobsChanged: jobs.clear };
}
