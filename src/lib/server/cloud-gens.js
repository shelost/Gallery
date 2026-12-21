/*
 * The cloud's finished carousels, for the page's _gens/state.json, even while its job board is down.
 *
 * The cloud lists them from its job board (GET /gens, a Durable Object). On Dec 20 the Cloudflare account spent
 * its Durable Object reads for the day, /gens and /jobs answered 500 (error 1101) until 00:00 UTC, and the list
 * came back empty: the Remix page said no carousel had ever been remade, with all of them still in storage.
 * So the list never depends on the board alone:
 *   1. The board answered: its list, and a copy of it kept beside the data (SAVED) whenever it changes.
 *   2. It didn't: that copy. It answered with under half the copy's carousels (a partial answer: finished
 *      carousels aren't taken away in bulk): that copy with the board's list on top, so a new run still shows,
 *      and the short list never replaces it. It answered with no remixes at all (Dec 21: 43 carousels, none of
 *      the ~200 remixes in storage): its list with the remixes rebuilt from storage (step 3), kept as the copy,
 *      so the next answer like it is the short case above and storage isn't listed again.
 *   3. There is no copy yet: the remixes rebuilt from the cloud's storage itself (GET /list and each run's
 *      run.json, which the board doesn't touch), kept as the copy for next time.
 * Whichever it is, `cloud` says so ({ ok: false, from } when the board is down), so the page can say new runs
 * are paused instead of reading an empty list as "nothing here". `from: null` with no jobs means none of the
 * three could be read, which is not the same as there being none.
 *
 * Only remixes are rebuilt in step 3: they are the runs with a source.json, a few hundred of the bucket's
 * thousands of files, and a run.json each to read. The rest of the runs wait for the board, or the copy.
 */
export const SAVED = '_gens/cloud.json';

/* The run's files, as the bucket lists them. */
const RUN_FILE = /^([\w.]+)\/gens\/([\w-]+)\/(run|source|carousel)\.json$/;

/** When a run was made, from its id: the cloud's ids start with the time in base 36. Null for any other id. */
export function madeAtOf(id) {
	const ms = parseInt(String(id).split('-')[0], 36);
	return ms > 1.6e12 && ms < Date.now() + 864e5 ? ms : null;
}

/** One run's run.json as a /gens entry (the shape the board gives: gens.ts genOf), or null if it isn't a finished remix. */
export function genFromRun(handle, id, run) {
	const s = run?.source;
	if (!run || typeof run !== 'object' || s?.kind !== 'reel' || typeof s.url !== 'string') return null;
	const at = madeAtOf(id);
	const seconds = Number.isFinite(run.seconds) ? run.seconds : null;
	const series = run.series && typeof run.series.id === 'string' && typeof run.series.name === 'string' ? { id: run.series.id, name: run.series.name } : null;
	return {
		id,
		handle,
		prompt: typeof run.prompt === 'string' ? run.prompt : '',
		status: 'done',
		seconds,
		createdAt: at,
		endedAt: at && seconds ? at + seconds * 1000 : null,
		from: 'cloud',
		carousel: true,
		slides: [],
		...(series ? { series } : {}),
		remix: { kind: 'reel', url: s.url, plays: Number.isFinite(s.plays) ? s.plays : null }
	};
}

const json = async (res) => (res?.ok ? res.json().catch(() => null) : null);

/** The finished remixes, read from the cloud's storage alone: newest first. Throws if the bucket can't be listed. */
export async function remixesFromStorage(ask, { concurrency = 12 } = {}) {
	const runs = new Map();
	let cursor = null;
	do {
		const page = await json(await ask(`/list${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`).catch(() => null));
		if (!page || !Array.isArray(page.files)) throw new Error('the bucket could not be listed');
		for (const f of page.files) {
			const m = RUN_FILE.exec(f?.key ?? '');
			if (!m) continue;
			const k = `${m[1]}/${m[2]}`;
			(runs.get(k) ?? runs.set(k, new Set()).get(k)).add(m[3]);
		}
		cursor = page.cursor || null;
	} while (cursor);
	/* A run is finished once it has its run.json and its carousel; a reel's source.json is written before it runs. */
	const todo = [...runs].filter(([, f]) => f.has('run') && f.has('source') && f.has('carousel')).map(([k]) => k.split('/'));
	const never = new Set((await json(await ask('/files/_purge/do-not-ship.json').catch(() => null)))?.gens ?? []);
	const jobs = [];
	const one = async () => {
		for (let x; (x = todo.shift()); ) {
			const [handle, id] = x;
			const gen = genFromRun(handle, id, await json(await ask(`/files/${handle}/gens/${id}/run.json`).catch(() => null)));
			if (gen) jobs.push(never.has(`${handle}/${id}`) ? { ...gen, doNotShip: true } : gen);
		}
	};
	await Promise.all(Array.from({ length: concurrency }, one));
	return jobs.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

/* What the copy holds, in short, so it is written only when the list changed. */
const sigOf = (jobs) => {
	let h = 0;
	const s = JSON.stringify(jobs);
	for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
	return `${jobs.length}:${h >>> 0}`;
};
let savedSig;
/* Below this many carousels in the copy, a shrink is taken as it comes: a short list then can't hide much. */
const SHORT_FLOOR = 20;
/* The board's carousels, then the ones only the other list has; one per run, the board's copy first. */
const joined = (board, more) => {
	const seen = new Set(board.map((j) => `${j?.handle}/${j?.id}`));
	return [...board, ...more.filter((j) => !seen.has(`${j?.handle}/${j?.id}`))];
};

/**
 * The cloud's finished carousels: { jobs, cloud }. `ask(path)` calls the cloud (a Response, or null when it
 * couldn't be reached); `read(name)` and `write(name, value)` are the data's store.
 */
export async function cloudGens({ ask, read, write, now = () => Date.now() }) {
	const live = await json(await ask('/gens').catch(() => null));
	if (Array.isArray(live?.jobs)) {
		const sig = sigOf(live.jobs);
		savedSig ??= (await read(SAVED).catch(() => null))?.sig ?? null;
		const had = Number(String(savedSig ?? '').split(':')[0]) || 0;
		if (had >= SHORT_FLOOR && live.jobs.length < had / 2) {
			const saved = await read(SAVED).catch(() => null);
			if (Array.isArray(saved?.jobs) && saved.jobs.length) return { jobs: joined(live.jobs, saved.jobs), cloud: { ok: true, from: 'saved', at: saved.at ?? null, short: live.jobs.length } };
		}
		if (!live.jobs.some((j) => j?.remix)) {
			const built = await remixesFromStorage(ask).catch(() => null);
			if (built?.length) {
				const jobs = joined(live.jobs, built), at = new Date(now()).toISOString(), s = sigOf(jobs);
				await write(SAVED, { at, from: 'board+storage', sig: s, jobs }).then(() => (savedSig = s), () => {});
				return { jobs, cloud: { ok: true, from: 'storage', at } };
			}
		}
		if (sig !== savedSig) {
			await write(SAVED, { at: new Date(now()).toISOString(), from: 'board', sig, jobs: live.jobs }).then(() => (savedSig = sig), () => {});
		}
		return { jobs: live.jobs, cloud: { ok: true } };
	}
	const saved = await read(SAVED).catch(() => null);
	if (Array.isArray(saved?.jobs) && saved.jobs.length) return { jobs: saved.jobs, cloud: { ok: false, from: 'saved', at: saved.at ?? null } };
	const built = await remixesFromStorage(ask).catch(() => null);
	if (built?.length) {
		const at = new Date(now()).toISOString();
		/* Kept as the copy, so the next page load doesn't list the bucket again; the board's list replaces it once it's back. */
		await write(SAVED, { at, from: 'storage', sig: sigOf(built), jobs: built }).catch(() => {});
		return { jobs: built, cloud: { ok: false, from: 'storage', at } };
	}
	return { jobs: [], cloud: { ok: false, from: null } };
}

/** For tests: forget what this instance last wrote. */
export const _reset = () => (savedSig = undefined);
