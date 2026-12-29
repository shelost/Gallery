/*
 * Stanley's engine: a second way to write a carousel, beside the Ovid cloud (audit.js addCloudJob). Off unless both of
 * these are set, and even then only where the setting names it:
 *
 *   STANLEY_ENGINE_URL   where Stanley's carousel route is (https; http only for localhost).
 *   STANLEY_ENGINE_KEY   the key that route gave this site alone (32+ characters), sent as x-service-key to that
 *                        address and nowhere else.
 *
 *   _stanley/settings.json (private store)  { engine: "ovid" | "stanley", creators: { "<handle>": "ovid" | "stanley" } }.
 *                        Unset, unreadable or anything else: Ovid, for everyone. A creator's own entry wins over
 *                        `engine`; a creator's page also takes `engine: "stanley"` from their access.json entry, and
 *                        an engine picked by hand on the Create page ('mac', 'next', 'ovid', 'stanley') wins over both.
 *
 * The route this calls (on Stanley's side, not in this repo):
 *   POST <url>/v1/internal/carousel-build   { instagram_handle, prompt, request_id } → 202 { job_id }, or 4xx { reason }
 *   GET  <url>/v1/internal/carousel-build/<job_id>?instagram_handle=<handle>
 *        → { status: "running" } | { status: "failed", reason }
 *        | { status: "done", aspect_ratio, slides: [{ image_url, texts: [..], layout }] }
 * Stanley writes the carousel in the creator's own Stanley account (their posts, voice and photos there), so a
 * creator without one is refused by that route, and the refusal is passed on.
 *
 * Its carousels are kept where the others' are: the job in _stanley/jobs.json, its slide pictures and a draft
 * (<handle>/gens/<id>/slide-N.png, photo-N.jpg and carousel.json) in the private store, so the Create page, the
 * creator pages and the editor list and open them as they do any run. In the draft, a slide that is one photo with
 * words on it opens as that photo with the words as editable text (stanley-layout.js); any other slide is its
 * finished picture. A finished job is listed only once every picture is copied.
 */

import { editablePlan } from './stanley-layout.js';

export const SETTINGS = '_stanley/settings.json';
export const JOBS = '_stanley/jobs.json';
/* Stanley is asked about unfinished jobs at most this often per server instance. */
export const SYNC_MS = 15e3;
/* A job not finished by then is given up on (a carousel takes a few minutes). */
export const GIVE_UP_MS = 45 * 60e3;
/* Unfinished and failed jobs stay on the queue this long. */
const QUEUE_MS = 24 * 3600e3;
const KEEP_JOBS = 500;
const MAX_SLIDES = 20;
const MAX_PICTURE_BYTES = 20e6;
const PER_SYNC = 4;
const TIMEOUT_MS = 15e3;
const HANDLE_RE = /^[\w.]{1,40}$/;
const PICTURE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

function base(env) {
	try {
		const u = new URL(String(env?.STANLEY_ENGINE_URL ?? '').trim());
		const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
		return u.protocol === 'https:' || (u.protocol === 'http:' && local) ? u : null;
	} catch {
		return null;
	}
}
const key = (env) => {
	const k = String(env?.STANLEY_ENGINE_KEY ?? '').trim();
	return k.length >= 32 ? k : '';
};

/** Whether Stanley's engine can be asked at all: an address and a key. */
export const stanleyConfigured = (env) => !!(base(env) && key(env));

/**
 * Which engine writes a carousel for `handle`: 'stanley' or 'ovid'. `asked` is an engine picked by hand (or a
 * creator's own access entry); `settings` is _stanley/settings.json. Anything unclear is Ovid.
 */
export function engineFor(settings, handle, asked, env) {
	const pick = (v) => (v === 'stanley' ? 'stanley' : v === 'ovid' ? 'ovid' : null);
	let chosen;
	if (asked) chosen = pick(asked) ?? 'ovid';
	else {
		const s = settings && typeof settings === 'object' && !Array.isArray(settings) ? settings : {};
		const creators = s.creators && typeof s.creators === 'object' ? s.creators : null;
		chosen = (own(creators, handle) && pick(creators[handle])) || pick(s.engine) || 'ovid';
	}
	return chosen === 'stanley' && stanleyConfigured(env) ? 'stanley' : 'ovid';
}

/* A slide's words as one line of text: the route's `texts`, or an older `text`. */
const wordsOf = (s) =>
	Array.isArray(s?.texts) ? s.texts.filter((t) => typeof t === 'string').join('\n') : typeof s?.text === 'string' ? s.text : '';

/* A PNG's or JPEG's size, from its first bytes; null when it can't be read. */
function sizeOf(bytes) {
	const b = Buffer.from(bytes);
	if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47 && b.toString('ascii', 12, 16) === 'IHDR') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
	if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
		for (let i = 2; i + 9 < b.length; ) {
			if (b[i] !== 0xff) return null;
			const m = b[i + 1];
			if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
			i += 2 + b.readUInt16BE(i + 2);
		}
	}
	return null;
}
/* The draft's aspect from the first picture: the nearest of the ones the editor draws, 4:5 when unknown. */
function aspectOf(size) {
	if (!size?.w || !size?.h) return '4:5';
	const r = size.w / size.h;
	return [['1:1', 1], ['4:5', 0.8], ['9:16', 9 / 16]].reduce((a, b) => (Math.abs(b[1] - r) < Math.abs(a[1] - r) ? b : a))[0];
}

const ASPECTS = ['16:9', '4:3', '1:1', '4:5', '3:4', '9:16'];

/**
 * The draft the editor and the creator pages draw. Each slide is { name } (its finished picture, no text layers) or
 * { name, photo, textItems, photoTransform? } (the photo, copied in, under editable words). `aspect` is Stanley's,
 * or else read from the first picture's size.
 */
export function draftOf(handle, id, slides, size, now, aspect = null) {
	const file = (name) => `/audit/files/${handle}/gens/${id}/${name}`;
	return {
		draftKey: 'stanley-carousel',
		step: 'ready',
		template: 'default',
		slides: slides.map((s, i) => ({
			slideIndex: i,
			photoUri: file(s.photo ?? s.name),
			sourceS3Key: null,
			originalPhotoUri: null,
			mediaDisclosure: null,
			mediaTransform: null,
			...(s.photo && s.photoTransform ? { photoTransform: s.photoTransform } : {}),
			textItems: s.photo ? s.textItems : [],
			selectedTextItemId: s.photo ? (s.textItems[0]?.id ?? null) : null,
			photoIsPlaceholder: false,
			photoIsBackdrop: false,
			fromStanley: true
		})),
		selectedSlideIndex: 0,
		aspectRatio: ASPECTS.includes(aspect) ? aspect : aspectOf(size),
		updatedAt: now
	};
}

/**
 * The engine, given what it reaches: env (the two settings above), fetch, the private store's read and guarded
 * update (audit.js readStore / updateStore), putFile(path, bytes, type) for the pictures and draft, and a clock.
 */
export function stanleyEngine({ env, fetch: send = fetch, read, update, putFile, now = () => Date.now() }) {
	let lastSync = -Infinity;
	let syncing = null;

	const call = (path, init = {}) => {
		const u = base(env);
		return send(new URL(path, u).href, {
			...init,
			headers: { 'x-service-key': key(env), ...(init.body ? { 'content-type': 'application/json' } : {}), ...(init.headers ?? {}) },
			signal: AbortSignal.timeout(TIMEOUT_MS)
		});
	};
	const editJobs = (edit) =>
		update(JOBS, (f) => {
			f.jobs = Array.isArray(f.jobs) ? f.jobs : [];
			const out = edit(f.jobs);
			f.jobs = f.jobs.slice(0, KEEP_JOBS);
			return out;
		});
	const changeJob = (id, change) => editJobs((jobs) => {
		const i = jobs.findIndex((j) => j.id === id);
		if (i >= 0) jobs[i] = { ...jobs[i], ...change };
	});
	const allJobs = async () => {
		const f = await read(JOBS).catch(() => ({}));
		return Array.isArray(f?.jobs) ? f.jobs.filter((j) => j && typeof j.id === 'string' && HANDLE_RE.test(j.handle ?? '')) : [];
	};

	/** Ask Stanley for a carousel: { item } (the queued job as the queue lists it) or { reason }. */
	async function start(handle, prompt) {
		if (!stanleyConfigured(env)) return { reason: 'offline' };
		if (!HANDLE_RE.test(handle ?? '')) return { reason: 'bad-handle' };
		const at = now();
		const id = `${at.toString(36)}-st${Math.random().toString(36).slice(2, 8)}`;
		const res = await call('/v1/internal/carousel-build', { method: 'POST', body: JSON.stringify({ instagram_handle: handle, prompt, request_id: id }) }).catch(() => null);
		const body = res ? await res.json().catch(() => ({})) : {};
		if (!res || res.status >= 500) return { reason: 'offline' };
		if (!res.ok || typeof body?.job_id !== 'string' || !body.job_id) return { reason: typeof body?.reason === 'string' ? body.reason.slice(0, 60) : 'refused' };
		const job = { id, handle, prompt, status: 'queued', engine: 'stanley', at: new Date(at).toISOString(), createdAt: at, stanleyId: body.job_id };
		await editJobs((jobs) => void jobs.unshift(job));
		return { item: queueItem(job) };
	}

	/* One picture, copied in: { name, bytes, type } or null. The key goes with it only to Stanley's own address. */
	async function copyPicture(url, n, stem = 'slide') {
		let u;
		try {
			u = new URL(url);
		} catch {
			return null;
		}
		if (u.protocol !== 'https:' && !(u.protocol === 'http:' && u.origin === base(env)?.origin)) return null;
		const mine = u.origin === base(env)?.origin;
		const res = await send(u.href, { headers: mine ? { 'x-service-key': key(env) } : {}, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null);
		const type = String(res?.headers.get('content-type') ?? '').split(';')[0].trim();
		if (!res?.ok || !PICTURE_TYPES[type]) return null;
		const bytes = Buffer.from(await res.arrayBuffer().catch(() => new ArrayBuffer(0)));
		if (!bytes.length || bytes.length > MAX_PICTURE_BYTES) return null;
		return { name: `${stem}-${n}.${PICTURE_TYPES[type]}`, bytes, type };
	}

	async function finishJob(job, body) {
		const list = Array.isArray(body?.slides) ? body.slides.slice(0, MAX_SLIDES) : [];
		if (!list.length) return changeJob(job.id, { status: 'failed', error: 'no-slides', endedAt: now() });
		const aspect = ASPECTS.includes(body.aspect_ratio) ? body.aspect_ratio : null;
		const files = [];
		const slides = [];
		for (const [i, s] of list.entries()) {
			const p = await copyPicture(s?.image_url, i + 1);
			if (!p) return changeJob(job.id, { status: 'running' });
			files.push(p);
			// The photo under editable words, when the slide is one; a photo that won't copy leaves the picture.
			const plan = editablePlan(s?.layout, aspect ?? '4:5');
			const photo = plan && (await copyPicture(plan.photoUrl, i + 1, 'photo'));
			if (photo) files.push(photo);
			slides.push(photo ? { name: p.name, photo: photo.name, textItems: plan.textItems, photoTransform: plan.photoTransform } : { name: p.name });
		}
		const dir = `${job.handle}/gens/${job.id}`;
		for (const f of files) await putFile(`${dir}/${f.name}`, f.bytes, f.type);
		const draft = draftOf(job.handle, job.id, slides, sizeOf(files[0].bytes), now(), aspect);
		await putFile(`${dir}/carousel.json`, Buffer.from(JSON.stringify(draft, null, 1)), 'application/json');
		const endedAt = now();
		return changeJob(job.id, {
			status: 'done',
			slides: slides.map((s) => s.name),
			texts: list.map(wordsOf),
			editable: slides.filter((s) => s.photo).length,
			endedAt,
			seconds: Math.round((endedAt - job.createdAt) / 1000)
		});
	}

	async function syncOne(job) {
		if (now() - job.createdAt > GIVE_UP_MS) return changeJob(job.id, { status: 'failed', error: 'timeout', endedAt: now() });
		const res = await call(`/v1/internal/carousel-build/${encodeURIComponent(job.stanleyId)}?instagram_handle=${encodeURIComponent(job.handle)}`).catch(() => null);
		if (!res) return;
		const body = await res.json().catch(() => null);
		if (res.status === 404) return changeJob(job.id, { status: 'failed', error: 'lost', endedAt: now() });
		if (!res.ok || !body) return;
		if (body.status === 'done') return finishJob(job, body);
		if (body.status === 'failed') return changeJob(job.id, { status: 'failed', error: typeof body.reason === 'string' ? body.reason.slice(0, 60) : 'failed', endedAt: now() });
		if (body.status === 'running' && job.status !== 'running') return changeJob(job.id, { status: 'running' });
	}

	/** Bring unfinished jobs up to date, at most once per SYNC_MS; requests meanwhile share the one under way. */
	function sync() {
		if (!stanleyConfigured(env)) return Promise.resolve();
		if (syncing) return syncing;
		if (now() - lastSync < SYNC_MS) return Promise.resolve();
		lastSync = now();
		syncing = (async () => {
			const open = (await allJobs()).filter((j) => j.status === 'queued' || j.status === 'running').slice(0, PER_SYNC);
			for (const j of open) await syncOne(j).catch(() => {});
		})().finally(() => (syncing = null));
		return syncing;
	}

	const queueItem = (j) => ({
		id: j.id,
		handle: j.handle,
		prompt: j.prompt,
		status: j.status,
		at: j.at,
		engine: 'stanley',
		source: 'manual',
		...(j.error ? { error: j.error } : {}),
		...(j.endedAt ? { endedAt: new Date(j.endedAt).toISOString() } : {})
	});

	/** The queue's Stanley items of the last day that aren't finished: queued, running, or failed. */
	async function queueItems() {
		await sync().catch(() => {});
		return (await allJobs()).filter((j) => j.status !== 'done' && now() - j.createdAt < QUEUE_MS).map(queueItem);
	}

	/** The finished carousels, as the other engines' runs are listed (_gens/state.json, the cloud's /gens). */
	async function gens() {
		await sync().catch(() => {});
		return (await allJobs())
			.filter((j) => j.status === 'done' && Array.isArray(j.slides) && j.slides.length)
			.map((j) => ({
				id: j.id,
				handle: j.handle,
				prompt: j.prompt,
				status: 'done',
				from: 'stanley',
				engine: 'stanley',
				carousel: true,
				slides: j.slides,
				texts: j.texts ?? [],
				seconds: j.seconds ?? null,
				createdAt: j.createdAt,
				endedAt: j.endedAt ?? null
			}));
	}

	return { start, sync, queueItems, gens };
}
