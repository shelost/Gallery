import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { addCloudJob, cloudReady, hasCloudProfile, readCloudQueue, readStore, updateStore, visitorOf } from './audit.js';
import { admit, book, leftToday, release, studioPath } from '../studio-limits.js';

/*
 * The Studio (/carousel/studio): anyone types a prompt and gets a carousel, written by the cloud from one house
 * profile, never from a creator's. What it reads and keeps, all in the private store (audit-data/ locally):
 *
 *   _studio/visitors/<id>.json   one visitor's carousels: { jobs: [{ id, prompt, at, status? }] }
 *   _studio/days/<YYYY-MM-DD>.json  that day's usage, for the limits (studio-limits.js)
 *
 * A visitor is the random id in their `studio` cookie (signed, so it can't be made up to read someone else's), and
 * every read of a carousel checks it is theirs. Signed-in people (the audit password) have a Studio id too, so
 * their Studio shows their own carousels; the visitor limits don't apply to them.
 *
 * Set in the environment (Vercel), none of it in this repo:
 *   CAROUSEL_PUBLIC=on              lets visitors without the password open the Studio. Off by default.
 *   CAROUSEL_HOUSE_HANDLE           the house profile the cloud writes visitors' carousels from.
 *   CAROUSEL_PER_VISITOR_DAY        carousels one visitor may ask for in a UTC day.
 *   CAROUSEL_PER_ADDRESS_DAY        the same for one address (default 3x the visitor's: a cleared cookie still counts).
 *   CAROUSEL_PUBLIC_DAY_TOTAL       every visitor's together, in a day.
 *   CAROUSEL_COOLDOWN_S             seconds between two asks from one visitor or address (default 30).
 * With any of the day limits unset, the Studio opens but no visitor can ask for a carousel.
 */

export const STUDIO_COOKIE = 'studio';
const COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: !dev, sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 };
export const PROMPT_MAX = 280;
const PROMPT_MIN = 3;
const KEEP = 200;

const count = (name) => {
	const n = Number(env[name]);
	return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

export function studioConfig() {
	const perVisitorDay = count('CAROUSEL_PER_VISITOR_DAY');
	const house = env.CAROUSEL_HOUSE_HANDLE ?? '';
	return {
		open: env.CAROUSEL_PUBLIC === 'on',
		house: /^[\w.]{1,40}$/.test(house) ? house : '',
		limits: {
			perVisitorDay,
			perAddressDay: count('CAROUSEL_PER_ADDRESS_DAY') || perVisitorDay * 3,
			totalDay: count('CAROUSEL_PUBLIC_DAY_TOTAL'),
			cooldownMs: (count('CAROUSEL_COOLDOWN_S') || 30) * 1000
		}
	};
}

/* ---------- Who is asking ---------- */

const secret = () => env.CAROUSEL_STUDIO_SECRET || env.AUDIT_PASSWORD || (dev ? 'local' : '');
const sign = (id) => createHmac('sha256', secret()).update(`studio:${id}`).digest('hex').slice(0, 32);

/** This request's Studio id, from its cookie; null when it has none or it was tampered with. */
function idFrom(cookies) {
	const raw = cookies.get(STUDIO_COOKIE) ?? '';
	const [id, sig] = raw.split('.');
	if (!secret() || !/^[a-f0-9]{32}$/.test(id ?? '') || !sig) return null;
	const a = Buffer.from(sig), b = Buffer.from(sign(id));
	return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

/** This request's Studio id, giving it one (and its cookie) if it has none. Null only when no secret is set. */
export function visitorId(cookies) {
	const have = idFrom(cookies);
	if (have || !secret()) return have;
	const id = randomBytes(16).toString('hex');
	cookies.set(STUDIO_COOKIE, `${id}.${sign(id)}`, COOKIE_OPTIONS);
	return id;
}

const record = (id) => `_studio/visitors/${id}.json`;
const dayFile = (now) => `_studio/days/${new Date(now).toISOString().slice(0, 10)}.json`;

/* ---------- Reading ---------- */

/** The run ids this request's visitor owns (none without a cookie). */
export async function ownedIds(cookies) {
	const id = idFrom(cookies);
	if (!id) return new Set();
	const rec = await readStore(record(id)).catch(() => ({}));
	return new Set((rec.jobs ?? []).map((j) => j.id));
}

/** Whether a visitor without the password may read this file under the audit's files: one of their own runs. */
export async function visitorMayRead(path, cookies) {
	const { open, house } = studioConfig();
	if (!open || !house) return false;
	return studioPath(path, house, await ownedIds(cookies));
}

/** Whether the Studio can take a prompt now, and why not when it can't. */
async function readiness(signedIn) {
	const { open, house, limits } = studioConfig();
	if (!signedIn && !open) return { ok: false, why: 'closed' };
	if (!house || !cloudReady()) return { ok: false, why: 'not-set-up' };
	if (!signedIn && !limits.totalDay) return { ok: false, why: 'held' };
	if (!(await hasCloudProfile(house))) return { ok: false, why: 'not-set-up' };
	return { ok: true };
}

/**
 * What the Studio page shows: whether it can take a prompt, how many the visitor has left today, and their
 * carousels newest first, each with what the cloud says of it now.
 */
export async function studioState({ cookies, address, signedIn, now = Date.now() }) {
	const id = visitorId(cookies);
	const { house, limits } = studioConfig();
	const [ready, rec, board, usage] = await Promise.all([
		readiness(signedIn),
		id ? readStore(record(id)).catch(() => ({})) : {},
		readCloudQueue().catch(() => null),
		signedIn ? null : readStore(dayFile(now)).catch(() => ({}))
	]);
	const live = new Map((board?.items ?? []).map((i) => [i.id, i]));
	const changed = [];
	const items = (rec.jobs ?? []).map((j) => {
		const b = live.get(j.id);
		let status = b?.status ?? j.status ?? (now - Date.parse(j.at) > 26 * 3600e3 ? 'done' : 'unknown');
		if (b && ['done', 'failed'].includes(b.status) && j.status !== b.status) changed.push([j.id, b.status]);
		return { id: j.id, prompt: j.prompt, at: j.at, status, slides: b?.slides ?? null, live: !!b?.live, handle: house };
	});
	/* A run the cloud has finished (or given up on) is written down, so it is still known once the board forgets it. */
	if (id && changed.length)
		await updateStore(record(id), (r) => {
			for (const [jid, status] of changed) {
				const j = r.jobs?.find((x) => x.id === jid);
				if (j) j.status = status;
			}
		}).catch(() => {});
	const who = { visitor: id, address };
	return {
		signedIn,
		ready: ready.ok,
		why: ready.why ?? null,
		promptMax: PROMPT_MAX,
		left: signedIn ? null : leftToday(usage, limits, who, now),
		perDay: signedIn ? null : limits.perVisitorDay,
		items
	};
}

/* ---------- Asking for a carousel ---------- */

/** A prompt as it is sent on: one line, trimmed, at most PROMPT_MAX. Null when there is nothing to send. */
export function cleanPrompt(text) {
	if (typeof text !== 'string') return null;
	const t = text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
	if (t.length < PROMPT_MIN || t.length > PROMPT_MAX) return null;
	return t;
}

/**
 * Ask the cloud for one carousel from the house profile. `{ item, left }`, or `{ status, reason }` when it isn't
 * asked: the visitor's limits are checked and their slot booked before the cloud is called, and given back if the
 * cloud says no.
 */
export async function askStudio({ cookies, address, signedIn, prompt, now = Date.now() }) {
	const ready = await readiness(signedIn);
	if (!ready.ok) return { status: ready.why === 'closed' ? 404 : 503, reason: ready.why };
	const id = visitorId(cookies);
	if (!id) return { status: 503, reason: 'not-set-up' };
	const { house, limits } = studioConfig();
	const who = { visitor: id, address };
	if (!signedIn) {
		const verdict = await updateStore(dayFile(now), (usage) => {
			const v = admit(usage, limits, who, now);
			if (v.ok) book(usage, who, now);
			return v;
		});
		if (!verdict.ok) return { status: 429, reason: verdict.reason, retryMs: verdict.retryMs };
	}
	const got = await addCloudJob(house, prompt, visitorOf(address));
	if (!got.item) {
		if (!signedIn) await updateStore(dayFile(now), (usage) => release(usage, who, now)).catch(() => {});
		return { status: got.reason === 'offline' ? 503 : 429, reason: got.reason };
	}
	const entry = { id: got.item.id, prompt, at: new Date(now).toISOString() };
	await updateStore(record(id), (r) => {
		r.jobs = [entry, ...(r.jobs ?? []).filter((j) => j.id !== entry.id)].slice(0, KEEP);
	});
	const usage = signedIn ? null : await readStore(dayFile(now)).catch(() => ({}));
	return {
		item: { ...entry, status: got.item.status ?? 'queued', slides: null, live: false, handle: house },
		left: signedIn ? null : leftToday(usage, limits, who, now)
	};
}

/** Takes a carousel off this visitor's Studio (its files stay). True when it was theirs. */
export async function forget(cookies, runId) {
	const id = idFrom(cookies);
	if (!id) return false;
	return updateStore(record(id), (r) => {
		const before = r.jobs?.length ?? 0;
		r.jobs = (r.jobs ?? []).filter((j) => j.id !== runId);
		return r.jobs.length < before;
	});
}

/** The house handle, when this visitor owns run `runId` (so may save over it); else null. */
export async function ownedRun(cookies, runId, signedIn) {
	const { open, house } = studioConfig();
	if ((!open && !signedIn) || !house) return null;
	return (await ownedIds(cookies)).has(runId) ? house : null;
}

/**
 * Whether a POST came from the Studio's own page: browsers send Origin on every POST; it must be this site. Stops
 * another site's page from spending a visitor's carousels (or ours) by posting to the Studio from their browser.
 */
export function sameOrigin(request, url) {
	const origin = request.headers.get('origin');
	if (origin) return origin === url.origin;
	return request.headers.get('sec-fetch-site') === 'same-origin';
}
