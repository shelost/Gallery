import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { env } from '$env/dynamic/private';
import { addCloudJob, allGenJobs, cloudReady, file, freshJson, readStore, updateStore, visitorOf } from './audit.js';

/*
 * Creator pages: each creator signs in with a password of their own and sees one small page, their own carousels
 * and a short list of what's new, and nothing else of the site. Off unless the environment turns it on:
 *
 *   CAROUSEL_CREATORS=on          creator passwords are recognised at the password form. Unset: only the main one.
 *   CAROUSEL_SESSION_SECRET       signs creator sessions (32+ characters). Without it creator sign-in stays off.
 *
 * Everything about who the creators are lives in the private store (audit-data/ locally), never in this repo:
 *
 *   _creator-pages/access.json     { "<handle>": { name, hash, newCarousels } }: hash is scrypt$<salt>$<key>, the only
 *                                  form of a password the sign-in reads. newCarousels lets them start new (paid)
 *                                  carousels; off unless set to true.
 *   _creator-pages/passwords.json  { "<handle>": "<password>" }: for the main password's /carousel/access only.
 *   _creator-pages/changelog.json  { entries: [{ at: "YYYY-MM-DD", text }] }: the plain list of what's new.
 *   _creator-pages/fails.json      recent wrong passwords, by address and by creator (the slow-down).
 *   _creator-pages/ended.json      sessions logged out before they ran out.
 *   _creator-pages/asks/<handle>.json  the carousels they asked for, while newCarousels is on.
 *
 * scripts/creator-access.mjs makes a creator's password and writes the two files about it.
 *
 * A creator session is not the main session: allowed() in audit.js stays false for it, so every page, call and file
 * of the site refuses it as before. What it may reach is listed here and nowhere else: its own page, its own
 * carousels (their drafts with only what drawing them needs: /audit/mine/carousel/<id>), the photos those drafts
 * draw (each at its own signed address, /audit/mine/photo/…), its own picture, and the scripts its page loads
 * (CREATOR_ASSETS).
 */

export const CREATOR_COOKIE = 'carousel_creator';
const DIR = '_creator-pages';
/* Sessions logged out before they ran out: { <session id>: <its expiry> }. */
const ENDED = `${DIR}/ended.json`;
const SESSION_DAYS = 30;
const COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * SESSION_DAYS };
const HANDLE = /^[\w.]{1,40}$/;
const RUN_ID = /^[\w-]{1,40}$/;

const secret = () => {
	const s = env.CAROUSEL_SESSION_SECRET ?? '';
	return s.length >= 32 ? s : '';
};
/** Whether creator sign-in is on: the switch, and a secret to sign sessions with. */
export const creatorsOn = () => env.CAROUSEL_CREATORS === 'on' && !!secret();

/* ---------- The creators' settings, and the sessions ended early, kept a few seconds per instance ---------- */

let kept = null;
async function loadKept() {
	if (kept && Date.now() - kept.at < 15e3) return kept;
	const [raw, ended] = await Promise.all([readStore(`${DIR}/access.json`).catch(() => ({})), readStore(ENDED).catch(() => ({}))]);
	const value = {};
	for (const [h, c] of Object.entries(raw ?? {})) {
		if (!HANDLE.test(h) || typeof c?.hash !== 'string' || !c.hash.startsWith('scrypt$')) continue;
		value[h] = { handle: h, name: typeof c.name === 'string' && c.name.trim() ? c.name.trim().slice(0, 80) : h, hash: c.hash, newCarousels: c.newCarousels === true };
	}
	kept = { at: Date.now(), value, ended: new Set(Object.keys(ended ?? {})) };
	return kept;
}
const access = async () => (await loadKept()).value;
/* A password's version: changes whenever it is made again, which ends every session signed in with the old one. */
const versionOf = (hash) => createHash('sha256').update(hash).digest('hex').slice(0, 16);

/* ---------- Passwords ---------- */

const scryptAsync = promisify(scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
/** scrypt$<salt>$<key>, both base64url: what access.json keeps of a password. */
export async function hashPassword(password, salt = randomBytes(16)) {
	const key = await scryptAsync(password, salt, 32, SCRYPT);
	return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}
async function matches(password, hash) {
	const [, salt, key] = hash.split('$');
	if (!salt || !key) return false;
	const want = Buffer.from(key, 'base64url');
	const got = await scryptAsync(password, Buffer.from(salt, 'base64url'), want.length, SCRYPT);
	return want.length === got.length && timingSafeEqual(want, got);
}
/* What a wrong guess costs, when no creator's name starts it: the same work as checking one. */
const DUMMY = 'scrypt$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

/** The creator a password names: the longest handle it starts with (a creator's password is their handle and more). */
function namedBy(password, all) {
	let best = null;
	for (const h of Object.keys(all)) if (password.toLowerCase().startsWith(h.toLowerCase()) && (!best || h.length > best.length)) best = h;
	return best;
}

/* ---------- The slow-down on wrong passwords ---------- */

/*
 * While creator pages are on, every password typed at the form (the main one too) goes through this:
 *   - per address: 5 wrong passwords in 15 minutes, then no password is checked from it until the oldest of them is
 *     15 minutes old;
 *   - per creator and address (a wrong password that starts with their handle): 10 in an hour, then that address
 *     can't sign in as them for the rest of the hour;
 *   - per creator, from every address together: past 30 in an hour, each try at their password waits 3 seconds
 *     first. Slowed, never refused, so nobody can lock a creator out by typing their handle.
 * Kept in the store so every instance counts the same; a store that can't be read lets the attempt through rather
 * than locking everyone out. Each wrong password also waits a moment before it answers.
 */
const LIMITS = { address: { n: 5, ms: 15 * 60e3 }, pair: { n: 10, ms: 60 * 60e3 }, creator: { n: 30, ms: 60 * 60e3 } };
const FAILS = `${DIR}/fails.json`;
function waitFor(times, { n, ms }, now) {
	const recent = (times ?? []).filter((t) => now - t < ms);
	return recent.length >= n ? Math.min(...recent) + ms - now : 0;
}
const readFails = () => readStore(FAILS).catch(() => ({}));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** The form's gate: { addr } the address as the counts know it, and { wait } ms while it is held. */
export async function passwordGate(address, now = Date.now()) {
	const addr = visitorOf(`creator-signin:${address}`);
	if (!creatorsOn()) return { addr, wait: 0 };
	const wait = waitFor((await readFails()).address?.[addr], LIMITS.address, now);
	if (wait > 0) await pause(400);
	return { addr, wait };
}

/** Counts one wrong password: against the address, and against the creator it named, if any. */
export async function noteWrong(addr, password, now = Date.now()) {
	if (!creatorsOn()) return;
	const who = typeof password === 'string' ? namedBy(password, await access()) : null;
	await updateStore(FAILS, (f) => {
		for (const [kind, key] of [['address', addr], ['pair', who && `${who}|${addr}`], ['creator', who]]) {
			if (!key) continue;
			f[kind] ??= {};
			f[kind][key] = [...(f[kind][key] ?? []).filter((t) => now - t < LIMITS[kind].ms), now].slice(-60);
		}
		/* Old entries go, so the file stays small. */
		for (const kind of Object.keys(LIMITS))
			for (const [k, ts] of Object.entries(f[kind] ?? {})) if (!ts.some((t) => now - t < LIMITS[kind].ms)) delete f[kind][k];
	}).catch(() => {});
	await pause(400);
}

/* ---------- Sessions ---------- */

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (payload) => createHmac('sha256', secret()).update(`creator-session:${payload}`).digest('base64url');

function sessionToken(c, now) {
	const payload = b64(JSON.stringify({ h: c.handle, v: versionOf(c.hash), s: randomBytes(9).toString('base64url'), exp: now + SESSION_DAYS * 864e5 }));
	return `${payload}.${sign(payload)}`;
}

/** This request's creator: { handle, name, newCarousels }, or null (no session, a bad one, or creator pages off). */
export async function creatorSession(cookies, now = Date.now()) {
	const s = verified(cookies, now);
	if (!s) return null;
	const { value, ended } = await loadKept();
	const c = value[s.h];
	if (!c || versionOf(c.hash) !== s.v || ended.has(s.s)) return null;
	return { handle: c.handle, name: c.name, newCarousels: c.newCarousels };
}

/* The cookie's contents when its signature and expiry hold: { h, v, s, exp }; null otherwise. */
function verified(cookies, now) {
	if (!creatorsOn()) return null;
	const raw = cookies.get(CREATOR_COOKIE) ?? '';
	const [payload, sig] = raw.split('.');
	if (!payload || !sig || payload.length > 400) return null;
	const a = Buffer.from(sig), b = Buffer.from(sign(payload));
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
	let s;
	try {
		s = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
	} catch {
		return null;
	}
	if (!HANDLE.test(s?.h ?? '') || typeof s.s !== 'string' || !(s.exp > now)) return null;
	return s;
}

/**
 * A password typed at the form that isn't the main one (the gate, passwordGate, has been passed): a creator's?
 * { handle } after setting their session, { wait } (ms) while this address may not sign in as the creator it names,
 * or null when it is nobody's (the caller counts it: noteWrong).
 */
export async function creatorSignIn({ password, cookies, addr, now = Date.now() }) {
	if (!creatorsOn() || typeof password !== 'string' || !password || password.length > 200) return null;
	const all = await access();
	const who = namedBy(password, all);
	if (who) {
		const f = await readFails();
		const wait = waitFor(f.pair?.[`${who}|${addr}`], LIMITS.pair, now);
		if (wait > 0) return { wait };
		if (waitFor(f.creator?.[who], LIMITS.creator, now) > 0) await pause(3000);
	}
	const ok = await matches(password, who ? all[who].hash : DUMMY).catch(() => false);
	if (!ok || !who) return null;
	cookies.set(CREATOR_COOKIE, sessionToken(all[who], now), COOKIE_OPTIONS);
	return { handle: who };
}

/** Logs a creator out: their session is written down as ended, so a copy of its cookie stops working too. */
export async function endCreatorSession(cookies, now = Date.now()) {
	const s = verified(cookies, now);
	if (s)
		await updateStore(ENDED, (e) => {
			for (const [k, exp] of Object.entries(e)) if (!(exp > now)) delete e[k];
			e[s.s] = s.exp;
		}).catch(() => {});
	kept = null;
	clearCreator(cookies);
}

/** Ends a creator session in this browser (signing out, or signing in with the main password). */
export function clearCreator(cookies) {
	if (cookies.get(CREATOR_COOKIE) !== undefined) cookies.delete(CREATOR_COOKIE, { path: '/', httpOnly: true, secure: true, sameSite: 'lax' });
}

/* ---------- What a creator may see ---------- */

/* The page's scripts and styles a creator's page loads; every other file under /audit/js stays the main password's. */
export const CREATOR_ASSETS = new Set(['audit-mine.js', 'audit-mine.css', 'audit-viewer.css', 'audit-studio.css', 'audit-render.js', 'fflate.min.js', 'audit-editor.js', 'audit-editor.css']);

/* Each creator's carousels, kept a minute per instance: every photo on their page asks. */
const runsKept = new Map();
/** The carousels made for `handle` so far, newest first: [{ id, at }]. Finished ones only; removed or do-not-ship ones never. */
export async function creatorRuns(handle) {
	const have = runsKept.get(handle);
	if (have && Date.now() - have.at < 60e3) return have.runs;
	/* The cloud's do-not-ship list (_purge/do-not-ship.json): carousels taken out of every list, never shown to anyone. */
	const [jobs, purge] = await Promise.all([allGenJobs(), freshJson('_purge/do-not-ship.json').catch(() => null)]);
	const never = new Set(Array.isArray(purge?.gens) ? purge.gens : []);
	const seen = new Set();
	const runs = [];
	for (const j of jobs) {
		if (j?.handle !== handle || !j.carousel || !RUN_ID.test(String(j.id ?? '')) || j.doNotShip || never.has(`${handle}/${j.id}`)) continue;
		if (j.status && j.status !== 'done') continue;
		if (seen.has(j.id)) continue;
		seen.add(j.id);
		const at = Number(j.endedAt ?? j.createdAt) || Date.parse(j.createdAt) || null;
		runs.push({ id: j.id, at: at ? new Date(at).toISOString() : null });
	}
	runs.sort((a, b) => (Date.parse(b.at ?? 0) || 0) - (Date.parse(a.at ?? 0) || 0));
	runsKept.set(handle, { at: Date.now(), runs });
	return runs;
}
const ownsRun = async (handle, id) => RUN_ID.test(id) && (await creatorRuns(handle)).some((r) => r.id === id);

/*
 * The photos on their carousels. A draft's photos can sit in the run's own folder, in the creator's converted posts,
 * their library, or their portfolio's examples. Rather than open any of those folders, each photo a draft draws is
 * given its own signed address (/audit/mine/photo/<sig>/<path>), good only for the creator it was signed for, so a
 * creator reads exactly the photos on their own carousels and can't reach any other file by changing a path.
 */
const PHOTO_PATH = /^\/audit\/files\/((?:[\w.-]{1,160}\/){1,6}[\w.-]{1,160}\.(?:jpe?g|png|webp))(?:\?.*)?$/i;
const photoSig = (handle, path) => createHmac('sha256', secret()).update(`creator-photo:${handle}:${path}`).digest('base64url').slice(0, 24);
/* Only the creator's own folders, never a hidden file or a profile screenshot. */
const ownPhotoPath = (handle, path) =>
	(path.startsWith(`${handle}/`) || path.startsWith(`_portfolio/${handle}/`)) && !path.split('/').some((p) => p.startsWith('.') || p === '..') && !/(^|\/)profile-grid/i.test(path);
function signedPhoto(handle, uri) {
	const m = typeof uri === 'string' ? PHOTO_PATH.exec(uri) : null;
	if (!m || !ownPhotoPath(handle, m[1])) return null;
	return `/audit/mine/photo/${photoSig(handle, m[1])}/${m[1]}`;
}
/** Whether `sig` is the signature this creator's page was given for `path`. */
export function creatorPhotoOk(session, sig, path) {
	if (!session || typeof sig !== 'string' || typeof path !== 'string' || !ownPhotoPath(session.handle, path)) return false;
	if (!PHOTO_PATH.test(`/audit/files/${path}`)) return false;
	const a = Buffer.from(sig), b = Buffer.from(photoSig(session.handle, path));
	return a.length === b.length && timingSafeEqual(a, b);
}

/*
 * Drawing data only: numbers, true/false, short words (a font, a colour, an alignment) and short lists of numbers,
 * two levels deep at most. Anything longer, a note, a prompt, a score's explanation, never leaves the server, even
 * if a later engine writes one into a slide's style.
 */
function drawing(v, depth = 0) {
	if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
	if (typeof v === 'string') return v.length <= 40 ? v : undefined;
	if (Array.isArray(v)) return v.length <= 64 && v.every((x) => typeof x === 'number') ? v : undefined;
	if (v && typeof v === 'object' && depth < 2) {
		const out = {};
		for (const [k, x] of Object.entries(v)) {
			const y = drawing(x, depth + 1);
			if (y !== undefined && k.length <= 40) out[k] = y;
		}
		return out;
	}
	return undefined;
}

/*
 * One of their carousels as their page draws it: the slides and how they look, and where its words may sit
 * (cloud.place and the subjects' boxes, which the renderer places them by). Nothing else of the draft leaves the
 * server: no prompts, no engine, no checks, no source files.
 */
const SLIDE_KEYS = ['slideIndex', 'mediaTransform', 'photoIsPlaceholder', 'photoIsBackdrop', 'selectedTextItemId'];
export async function creatorDraft(handle, id) {
	if (!(await ownsRun(handle, id))) return null;
	const res = await file(`${handle}/gens/${id}/carousel.json`).catch(() => null);
	const d = res?.ok ? await res.json().catch(() => null) : null;
	if (!Array.isArray(d?.slides)) return null;
	const slides = d.slides.slice(0, 20).map((s) => {
		const out = {};
		for (const k of SLIDE_KEYS) if (s?.[k] !== undefined) out[k] = drawing(s[k]) ?? null;
		out.photoUri = signedPhoto(handle, s?.photoUri) ?? '';
		out.textItems = (Array.isArray(s?.textItems) ? s.textItems : []).slice(0, 12).map((t) => ({
			id: String(t?.id ?? '').slice(0, 40),
			text: String(t?.text ?? '').slice(0, 2000),
			textStyle: drawing(t?.textStyle && typeof t.textStyle === 'object' ? t.textStyle : {}) ?? {},
			transform: drawing(t?.transform ?? null) ?? null
		}));
		return out;
	});
	const out = { aspectRatio: drawing(d.aspectRatio) ?? null, selectedSlideIndex: 0, slides };
	if (d.cloud && typeof d.cloud === 'object') {
		out.cloud = {
			place: typeof d.cloud.place === 'string' && d.cloud.place.length <= 40 ? d.cloud.place : null,
			placed: d.cloud.placed === true,
			subjects: (Array.isArray(d.cloud.subjects) ? d.cloud.subjects : [])
				.map((x) => ({ url: signedPhoto(handle, x?.url), subject: drawing(x?.subject) ?? null, aspect: typeof x?.aspect === 'number' ? x.aspect : null }))
				.filter((x) => x.url)
		};
	}
	return out;
}

/** Their own picture (the one the site shows for them), as a Response; never anyone else's. */
export async function creatorAvatar(handle) {
	if (!HANDLE.test(handle)) return new Response('Not found', { status: 404 });
	const res = await file(`${handle}/examples/avatar.jpg`, { w: 96 }).catch(() => null);
	if (!res?.ok) return new Response('Not found', { status: 404 });
	const type = res.headers.get('content-type') ?? '';
	if (!type.startsWith('image/')) return new Response('Not found', { status: 404 });
	return new Response(res.body, { headers: { 'content-type': type, 'cache-control': 'private, max-age=300', 'x-robots-tag': 'noindex, nofollow' } });
}

/** The plain list of what's new: [{ at, text }], newest first, at most 20. */
export async function creatorChangelog() {
	const doc = await readStore(`${DIR}/changelog.json`).catch(() => ({}));
	return (Array.isArray(doc?.entries) ? doc.entries : [])
		.filter((e) => typeof e?.text === 'string' && e.text.trim() && /^\d{4}-\d{2}-\d{2}$/.test(e.at ?? ''))
		.map((e) => ({ at: e.at, text: e.text.trim().slice(0, 140) }))
		.sort((a, b) => b.at.localeCompare(a.at))
		.slice(0, 20);
}

/* ---------- New carousels (each one is paid for: off unless their setting says so) ---------- */

const PROMPT_MIN = 3, PROMPT_MAX = 280, PER_DAY = 3;
const asks = (handle) => `${DIR}/asks/${handle}.json`;

/** Their page's state: who they are, whether they may start a carousel, their carousels, and what's new. */
export async function creatorState(session) {
	const [runs, changelog, rec] = await Promise.all([creatorRuns(session.handle), creatorChangelog(), session.newCarousels ? readStore(asks(session.handle)).catch(() => ({})) : {}]);
	const done = new Set(runs.map((r) => r.id));
	const today = new Date().toISOString().slice(0, 10);
	const asked = (rec.asks ?? []).filter((a) => RUN_ID.test(a?.id ?? ''));
	return {
		creator: { name: session.name, handle: session.handle },
		canCreate: session.newCarousels && cloudReady(),
		left: session.newCarousels ? Math.max(0, PER_DAY - asked.filter((a) => a.at?.startsWith(today)).length) : 0,
		pending: session.newCarousels ? asked.filter((a) => !done.has(a.id) && Date.now() - Date.parse(a.at) < 6 * 3600e3).map((a) => ({ id: a.id, at: a.at })) : [],
		carousels: runs,
		changelog
	};
}

/** Start one carousel for them: { id } or { status, reason }. Refused unless their newCarousels setting is on. */
export async function creatorAsk(session, text, address) {
	if (!session?.newCarousels) return { status: 403, reason: 'off' };
	if (!cloudReady()) return { status: 503, reason: 'offline' };
	const prompt = typeof text === 'string' ? text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
	if (prompt.length < PROMPT_MIN || prompt.length > PROMPT_MAX) return { status: 400, reason: 'prompt' };
	const today = new Date().toISOString().slice(0, 10);
	const room = await updateStore(asks(session.handle), (r) => {
		const n = (r.asks ?? []).filter((a) => a.at?.startsWith(today)).length;
		if (n >= PER_DAY) return false;
		r.asks = [{ id: `held-${Date.now().toString(36)}`, at: new Date().toISOString() }, ...(r.asks ?? [])].slice(0, 200);
		return r.asks[0].id;
	});
	if (!room) return { status: 429, reason: 'day' };
	const got = await addCloudJob(session.handle, prompt, visitorOf(address));
	await updateStore(asks(session.handle), (r) => {
		r.asks = (r.asks ?? []).flatMap((a) => (a.id !== room ? [a] : got.item ? [{ ...a, id: got.item.id }] : []));
	}).catch(() => {});
	return got.item ? { id: got.item.id } : { status: got.reason === 'offline' ? 503 : 429, reason: got.reason };
}

/* ---------- For the main password only ---------- */

/** Every creator with a page: { handle, name, newCarousels, password } (the password as kept for Heewon to copy). */
export async function creatorAccessList() {
	const [all, plain] = await Promise.all([access(), readStore(`${DIR}/passwords.json`).catch(() => ({}))]);
	return Object.values(all)
		.map((c) => ({ handle: c.handle, name: c.name, newCarousels: c.newCarousels, password: typeof plain?.[c.handle] === 'string' ? plain[c.handle] : null }))
		.sort((a, b) => a.name.localeCompare(b.name));
}

/** Whether a POST came from this site's own page (the creator page's calls are JSON, which the form check skips). */
export function sameOrigin(request, url) {
	const origin = request.headers.get('origin');
	if (origin) return origin === url.origin;
	return request.headers.get('sec-fetch-site') === 'same-origin';
}
