import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { env } from '$env/dynamic/private';
import { addCarouselJob, allowed, allGenJobs, cloudReady, editedCopyAt, engineOf, file, freshJson, hasCloudProfile, readCloudQueue, readStore, readStoreStrict, updateStore, visitorOf } from './audit.js';
import { keepPassing, recordFor } from './creator-checks.js';
import { LINK_HASH, LINK_RE, linkHash, sessionCredential } from './creator-links.js';
import { idList, ownRunIds, pickShown } from './creator-show.js';

export { LINK_RE };

/*
 * Creator pages: each creator opens a link of their own (or, until passwords are switched off, signs in with a password
 * of their own) and sees one small page, their own carousels and a short list of what's new, and nothing else of the
 * site. Off unless the environment turns it on:
 *
 *   CAROUSEL_CREATORS=on          creator passwords are recognised at the password form. Unset: only the main one.
 *   CAROUSEL_SESSION_SECRET       signs creator sessions (32+ characters). Without it creator sign-in stays off.
 *
 * Everything about who the creators are lives in the private store (audit-data/ locally), never in this repo:
 *
 *   _creator-pages/access.json     { "<handle>": { name, hash, limit, checks, show, hide } }: hash is
 *                                  scrypt$<salt>$<key>, the only form of a password the sign-in reads. limit: how many
 *                                  new (paid) carousels they may start from their page, DEFAULT_LIMIT unless set (0
 *                                  stops them); Heewon changes it on /slides/internal/access. checks: "pass" shows them
 *                                  only the carousels that pass today's quality checks (creator-checks.js); unset, all
 *                                  of them. show / hide: lists of run ids, the ones picked for their page and the ones
 *                                  never shown on it (creator-show.js); unset, all of them. link: sha256$<hex> of their
 *                                  link's last part (/slides/<name>-<random>), the only form of the link kept: opening
 *                                  it signs them in. Made again, the old link and every session it began stop at once.
 *                                  engine: "next" sends the carousels they start to the cloud's current engine
 *                                  (x-ovid-engine: next) whatever its own list of creators says; "stanley" to
 *                                  Stanley's engine once it is configured (audit.js engineOf; Ovid until then);
 *                                  unset, _stanley/settings.json decides, and without it the cloud picks.
 *   _creator-pages/settings.json   { passwords: "off" }: creator passwords stop opening anything, and the sessions they
 *                                  began end; links only. Unset, passwords work as before. Unreadable: off.
 *   _creator-pages/changelog.json  { entries: [{ at: "YYYY-MM-DD", text }] }: the plain list of what's new.
 *   _creator-pages/fails.json      recent wrong passwords, by address and by creator (the slow-down).
 *   _creator-pages/ended.json      sessions logged out before they ran out.
 *   _creator-pages/runs/<handle>.json  the new carousels they started, and whether each still counts.
 *
 * scripts/creator-access.mjs makes a creator's password or link: its hash goes to access.json, the password or link
 * itself only to a file on the Mac that ran it.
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
const SETTINGS = `${DIR}/settings.json`;
const SESSION_DAYS = 30;
const COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * SESSION_DAYS };
const HANDLE_RE = /^[\w.]{1,40}$/;
/* A handle as a key: Instagram's characters, never one of an object's own built-in names (__proto__ and the like). */
const BUILTIN = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'toLocaleString', '__defineGetter__', '__defineSetter__', '__lookupGetter__', '__lookupSetter__']);
const HANDLE = { test: (h) => typeof h === 'string' && HANDLE_RE.test(h) && !BUILTIN.has(h) };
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
	const [raw, ended, settings] = await Promise.all([
		readStore(`${DIR}/access.json`).catch(() => ({})),
		readStoreStrict(ENDED).catch(() => null),
		readStoreStrict(SETTINGS).catch(() => ({ passwords: 'off' }))
	]);
	/* The Studio's house profile takes visitors' carousels, so it never has a creator page (they'd show on it). */
	const house = env.CAROUSEL_HOUSE_HANDLE ?? '';
	const value = Object.create(null);
	for (const [h, c] of Object.entries(raw ?? {})) {
		const hash = typeof c?.hash === 'string' && c.hash.startsWith('scrypt$') ? c.hash : null;
		const link = typeof c?.link === 'string' && LINK_HASH.test(c.link) ? c.link : null;
		if (!HANDLE.test(h) || h === house || !(hash || link)) continue;
		value[h] = {
			handle: h,
			name: typeof c.name === 'string' && c.name.trim() ? c.name.trim().slice(0, 80) : h,
			hash,
			link,
			limit: limitOf(c),
			onlyPassing: c.checks === 'pass',
			show: idList(c.show),
			hide: idList(c.hide),
			engine: c.engine === 'next' || c.engine === 'stanley' ? c.engine : null
		};
	}
	/*
	 * The sessions ended early: each by its id, and `@<handle>` for "every session of theirs begun before then". When
	 * the list can't be read, no session is trusted until it can (a logged-out cookie must not come back).
	 */
	const ids = new Set(), after = Object.create(null);
	for (const [k, v] of Object.entries(ended ?? {})) {
		if (k.startsWith('@')) after[k.slice(1)] = Number(v) || 0;
		else ids.add(k);
	}
	kept = { at: ended ? Date.now() : 0, value, ended: ids, after, unknown: !ended, passwords: settings?.passwords !== 'off' };
	return kept;
}
const access = async () => (await loadKept()).value;
/** Whether creators come in by their links only (passwords off in settings.json): the signed-out page then asks for it. */
export const creatorLinksOnly = async () => creatorsOn() && !(await loadKept()).passwords;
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
 *   - per creator and address (a wrong password that starts with their handle): 10 in an hour, then that address's
 *     passwords for them aren't checked for the rest of the hour (answered as wrong, so nothing shows it is held).
 *     Only that address: nobody can lock a creator out by typing their handle.
 * Kept in the store so every instance counts the same. When the count can't be written (the store is down, or a
 * flood keeps the file busy), the try is counted in this instance's memory instead, so a flood slows itself but
 * never locks the team out. An IPv6 address counts by its /64, the block one connection is given. Each wrong
 * password also takes the same time to answer, whoever it names.
 */
const LIMITS = { address: { n: 5, ms: 15 * 60e3 }, pair: { n: 10, ms: 60 * 60e3 } };
const FAILS = `${DIR}/fails.json`;
function waitFor(times, { n, ms }, now) {
	const recent = (times ?? []).filter((t) => now - t < ms);
	return recent.length >= n ? Math.min(...recent) + ms - now : 0;
}
const readFails = () => readStore(FAILS).catch(() => ({}));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The form's gate: { addr } the address as the counts know it, { wait } ms while it is held, and { tried } the try it
 * booked. Every try is written down before its password is checked, in one guarded write, so a burst sent at once
 * counts as many tries as it holds: the sixth waits even when all six arrive together. A right password takes its
 * try back (rightTry). A count that can't be written holds the try rather than letting it through.
 */
export async function passwordGate(address, now = Date.now()) {
	const addr = visitorOf(`creator-signin:${addressKey(address)}`);
	if (!creatorsOn()) return { addr, wait: 0 };
	let wait;
	try {
		wait = await updateStore(FAILS, (f) => {
			f.address ??= {};
			const recent = (f.address[addr] ?? []).filter((t) => now - t < LIMITS.address.ms);
			const w = waitFor(recent, LIMITS.address, now);
			if (w > 0) throw new Held(w);
			f.address[addr] = [...recent, now].slice(-60);
			for (const kind of Object.keys(LIMITS))
				for (const [k, ts] of Object.entries(f[kind] ?? {})) if (!ts.some((t) => now - t < LIMITS[kind].ms)) delete f[kind][k];
			delete f.creator; // an older count, no longer kept
			trim(f.address);
			return 0;
		});
	} catch (e) {
		wait = e instanceof Held ? e.wait : countHere(addr, now);
	}
	if (wait > 0) await pause(400);
	return { addr, wait, tried: now };
}
const MAX_KEYS = 2000;
/* Never more than MAX_KEYS entries in a count: the quietest go first. */
function trim(counts) {
	const keys = Object.keys(counts ?? {});
	if (keys.length <= MAX_KEYS) return;
	for (const k of keys.sort((a, b) => Math.max(...counts[a]) - Math.max(...counts[b])).slice(0, keys.length - MAX_KEYS)) delete counts[k];
}
/* The address as the counts know it: IPv4 whole, IPv6 by its first four groups (its /64). */
function addressKey(address) {
	const a = String(address ?? '').replace(/^::ffff:(?=\d+\.)/i, '');
	if (!a.includes(':')) return a;
	const [head, tail = ''] = a.split('::');
	const h = head ? head.split(':') : [];
	const t = tail ? tail.split(':') : [];
	const full = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
	return `${full.slice(0, 4).map((g) => g.toLowerCase().replace(/^0+(?=.)/, '')).join(':')}::/64`;
}
/* The fallback count, this instance only: the same limit, kept in memory. */
const here = new Map();
function countHere(addr, now) {
	const recent = (here.get(addr) ?? []).filter((t) => now - t < LIMITS.address.ms);
	const w = waitFor(recent, LIMITS.address, now);
	if (!w) recent.push(now);
	here.set(addr, recent);
	if (here.size > MAX_KEYS) here.delete(here.keys().next().value);
	return w;
}
class Held extends Error {
	constructor(wait) {
		super('held');
		this.wait = wait;
	}
}

/** A right password: its try no longer counts against the address. */
export async function rightTry(gate) {
	if (!creatorsOn() || !gate?.tried) return;
	const mine = here.get(gate.addr);
	if (mine?.includes(gate.tried)) mine.splice(mine.lastIndexOf(gate.tried), 1);
	await updateStore(FAILS, (f) => {
		const ts = f.address?.[gate.addr];
		const i = ts ? ts.lastIndexOf(gate.tried) : -1;
		if (i >= 0) ts.splice(i, 1);
	}).catch(() => {});
}

/** Counts one wrong password against the creator it named, if any (the address counted it at the gate). */
export async function noteWrong(addr, password, now = Date.now()) {
	if (!creatorsOn()) return;
	const who = typeof password === 'string' ? namedBy(password, await access()) : null;
	if (who)
		await updateStore(FAILS, (f) => {
			const key = `${who}|${addr}`;
			f.pair ??= {};
			f.pair[key] = [...(f.pair[key] ?? []).filter((t) => now - t < LIMITS.pair.ms), now].slice(-60);
			trim(f.pair);
		}).catch(() => {});
	await pause(400);
}

/* ---------- Sessions ---------- */

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (payload) => createHmac('sha256', secret()).update(`creator-session:${payload}`).digest('base64url');

/* A session begun by a link (k: 'link') lasts while that link does; one begun by a password, while it does. */
function sessionToken(c, now, kind = 'password') {
	const v = versionOf(kind === 'link' ? c.link : c.hash);
	const payload = b64(JSON.stringify({ h: c.handle, v, s: randomBytes(9).toString('base64url'), exp: now + SESSION_DAYS * 864e5, ...(kind === 'link' ? { k: 'link' } : {}) }));
	return `${payload}.${sign(payload)}`;
}

/** This request's creator: { handle, name, limit }, or null (no session, a bad one, or creator pages off). */
export async function creatorSession(cookies, now = Date.now()) {
	const s = verified(cookies, now);
	if (!s) return null;
	const { value, ended, after, unknown, passwords } = await loadKept();
	const c = value[s.h];
	if (unknown || !c || ended.has(s.s) || s.exp - SESSION_DAYS * 864e5 < (after[s.h] ?? 0)) return null;
	const by = sessionCredential(s, c, passwords);
	if (!by || versionOf(by) !== s.v) return null;
	return { handle: c.handle, name: c.name, limit: c.limit, engine: c.engine };
}

/* The cookie's contents when its signature and expiry hold: { h, v, s, exp }; null otherwise. */
function verified(cookies, now) {
	if (!creatorsOn()) return null;
	const parts = (cookies.get(CREATOR_COOKIE) ?? '').split('.');
	if (parts.length !== 2) return null;
	const [payload, sig] = parts;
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
	if (!(await loadKept()).passwords) return null;
	const all = await access();
	const who = namedBy(password, all);
	if (who) {
		/* Held for this creator from this address: not checked, and answered like any wrong password. */
		const f = await readFails();
		if (waitFor(f.pair?.[`${who}|${addr}`], LIMITS.pair, now) > 0) return null;
	}
	const ok = await matches(password, (who && all[who].hash) || DUMMY).catch(() => false);
	if (!ok || !who) return null;
	/* A creator already signed in here (another one, or a stale session) is ended first. */
	await endCreatorSession(cookies, now);
	cookies.set(CREATOR_COOKIE, sessionToken(all[who], now), COOKIE_OPTIONS);
	return { handle: who };
}

/**
 * A creator's own link opened (/slides/<name>-<random>; `part` is that last part): { handle } after setting their
 * session, or null when it is nobody's link. The link is long and random, so a guess can't find one.
 */
export async function creatorLinkSignIn({ part, cookies, now = Date.now() }) {
	if (!creatorsOn() || typeof part !== 'string' || !LINK_RE.test(part)) return null;
	const want = Buffer.from(linkHash(part));
	const c = Object.values(await access()).find((x) => x.link && x.link.length === want.length && timingSafeEqual(Buffer.from(x.link), want));
	if (!c) return null;
	/* Already signed in by this same link: nothing to change. Anyone else (another creator, a password session) is ended. */
	const s = verified(cookies, now);
	if (s && s.h === c.handle && s.k === 'link' && (await creatorSession(cookies, now))) return { handle: c.handle };
	await endCreatorSession(cookies, now);
	cookies.set(CREATOR_COOKIE, sessionToken(c, now, 'link'), COOKIE_OPTIONS);
	return { handle: c.handle };
}

/** Logs a creator out: their session is written down as ended, so a copy of its cookie stops working too. */
export async function endCreatorSession(cookies, now = Date.now()) {
	const s = verified(cookies, now);
	if (s)
		await persist(ENDED, (e) => {
			for (const [k, v] of Object.entries(e)) if (!k.startsWith('@') && !((v?.exp ?? v) > now)) delete e[k];
			/* A creator who has logged out many times this month: one line ends all their older sessions instead. */
			const theirs = Object.entries(e).filter(([k, v]) => v?.h === s.h);
			if (theirs.length >= 20) {
				for (const [k] of theirs) delete e[k];
				e[`@${s.h}`] = now;
			} else e[s.s] = { exp: s.exp, h: s.h };
		}).catch((err) => console.error('creator log out not written', err?.message));
	kept = null;
	clearCreator(cookies);
}

/** Ends a creator session in this browser (signing out, or signing in with the main password). */
export function clearCreator(cookies) {
	if (cookies.get(CREATOR_COOKIE) !== undefined) cookies.delete(CREATOR_COOKIE, { path: '/', httpOnly: true, secure: true, sameSite: 'lax' });
}

/* ---------- What a creator may see ---------- */

/* The page's scripts and styles a creator's page loads; every other file under /audit/js stays the main password's. */
export const CREATOR_ASSETS = new Set(['audit-mine.js', 'audit-mine.css', 'audit-tokens.css', 'audit-brand.css', 'audit-viewer.css', 'audit-studio.css', 'audit-render.js', 'fflate.min.js', 'audit-editor.js', 'audit-editor.css']);

/* Each creator's carousels, kept a minute per instance: every photo on their page asks. */
const runsKept = new Map();
/**
 * The carousels made for `handle` so far, newest first: [{ id, at }]. Finished ones only; removed or do-not-ship ones
 * never; for a creator with a `show` or `hide` list, only the ones it picks (creator-show.js), in its order; for one set
 * to `checks: "pass"`, only the ones that pass today's checks. Nothing is deleted: a hidden
 * carousel stays where it is for the team's pages, and its draft (with the photo links it hands out) stays closed
 * to the creator (ownsRun).
 */
export function creatorRuns(handle) {
	const have = runsKept.get(handle);
	if (have && Date.now() - have.at < have.ttl) return have.runs;
	/* One look at a time per creator: the page, its photos and its drafts all ask at once, and share it. */
	const runs = listRuns(handle).then(
		({ runs, complete }) => {
			/* A look cut short (a slow cloud) is kept only briefly, so the hidden-for-now come back soon. */
			if (complete) runsKept.set(handle, { at: Date.now(), ttl: 60e3, runs: Promise.resolve(runs) });
			else runsKept.set(handle, { at: Date.now(), ttl: 10e3, runs: Promise.resolve(runs) });
			return runs;
		},
		(e) => {
			runsKept.delete(handle);
			throw e;
		}
	);
	runsKept.set(handle, { at: Date.now(), ttl: Infinity, runs });
	return runs;
}
async function listRuns(handle) {
	/* The cloud's do-not-ship list (_purge/do-not-ship.json): carousels taken out of every list, never shown to anyone. */
	const [jobs, purge] = await Promise.all([allGenJobs(), freshJson('_purge/do-not-ship.json').catch(() => null)]);
	const never = new Set(Array.isArray(purge?.gens) ? purge.gens : []);
	const seen = new Set();
	let runs = [];
	for (const j of jobs) {
		if (j?.handle !== handle || !j.carousel || !RUN_ID.test(String(j.id ?? '')) || j.doNotShip || never.has(`${handle}/${j.id}`)) continue;
		if (j.status && j.status !== 'done') continue;
		if (seen.has(j.id)) continue;
		seen.add(j.id);
		const at = Number(j.endedAt ?? j.createdAt) || Date.parse(j.createdAt) || null;
		runs.push({ id: j.id, at: at ? new Date(at).toISOString() : null });
	}
	runs.sort((a, b) => (Date.parse(b.at ?? 0) || 0) - (Date.parse(a.at ?? 0) || 0));
	const c = (await access())[handle];
	let complete = true;
	if (c?.show || c?.hide) {
		/* The runs they started from their own page show beside the picked ones. Unreadable now: left out, briefly. */
		const own = c.show ? await readStoreStrict(runsFile(handle)).then(ownRunIds, () => ((complete = false), new Set())) : new Set();
		runs = pickShown(runs, { show: c.show, hide: c.hide, own });
	}
	if (!c?.onlyPassing) return { runs, complete };
	const checked = await keepPassing(runs, (id) => recordOf(handle, id));
	return { runs: checked.kept, complete: complete && checked.complete };
}
/* The quality record a run is judged by (`recordFor`): its edited copy's when the editor saved one, else its own.
   Kept five minutes per instance (a run can be edited or graded again, so not longer); none, half a minute. A store
   that can't say whether there is a copy throws (`editedCopyAt`): that run is hidden, and the list kept only briefly. */
const recordsKept = new Map();
async function recordOf(handle, id) {
	const key = `${handle}/${id}`;
	const have = recordsKept.get(key);
	if (have && Date.now() - have.at < (have.q ? 5 * 60e3 : 30e3)) return have.q;
	const dir = `${handle}/gens/${id}`;
	const copyAt = await editedCopyAt(handle, id);
	/* A record the cloud can't give (missing, or an error) is none: the run stays hidden, half a minute at most. */
	const read = (name) => freshJson(`${dir}/${name}`).catch(() => null);
	const q = recordFor(copyAt == null ? { copyAt, run: await read('quality.json') } : { copyAt, edited: await read('quality.edited.json') });
	recordsKept.set(key, { at: Date.now(), q });
	return q;
}
const ownsRun = async (handle, id) => RUN_ID.test(id) && (await creatorRuns(handle)).some((r) => r.id === id);

/*
 * The photos on their carousels. A draft's photos can sit in the run's own folder, in the creator's converted posts,
 * their library, or their portfolio's examples. Rather than open any of those folders, each photo a draft draws gets
 * its own sealed address (/audit/mine/photo/<token>.<ext>): the file's place, encrypted and bound to the creator it was
 * made for. A creator reads exactly the photos on their own carousels, can't reach any other file by changing the
 * address, and never sees where a photo is kept or what it was called.
 */
const PHOTO_PATH = /^\/audit\/files\/((?:[\w.-]{1,160}\/){1,6}[\w.-]{1,160}\.(jpe?g|png|webp))(?:\?.*)?$/i;
/* Only the creator's own folders, never a hidden file or a profile screenshot. */
const ownPhotoPath = (handle, path) =>
	PHOTO_PATH.test(`/audit/files/${path}`) &&
	(path.startsWith(`${handle}/`) || path.startsWith(`_portfolio/${handle}/`)) &&
	!path.split('/').some((p) => p.startsWith('.') || p === '..') &&
	!/(^|\/)profile-grid/i.test(path);
const photoKey = () => createHash('sha256').update(`creator-photo:${secret()}`).digest();
function sealPhoto(handle, path) {
	/* The same photo always gets the same address (so the browser keeps it), and only its creator's opens it. */
	const iv = createHmac('sha256', photoKey()).update(`${handle}:${path}`).digest().subarray(0, 12);
	const c = createCipheriv('aes-256-gcm', photoKey(), iv);
	c.setAAD(Buffer.from(handle));
	const body = Buffer.concat([c.update(path, 'utf8'), c.final()]);
	return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}
function signedPhoto(handle, uri) {
	const m = typeof uri === 'string' ? PHOTO_PATH.exec(uri) : null;
	if (!m || !ownPhotoPath(handle, m[1])) return null;
	return `/audit/mine/photo/${sealPhoto(handle, m[1])}.${m[2].toLowerCase()}`;
}
/** The file a sealed photo address stands for, when it was made for this creator; null otherwise. */
export function creatorPhotoPath(session, token) {
	if (!session || typeof token !== 'string' || token.length > 800) return null;
	const m = /^([\w-]{40,})\.(jpe?g|png|webp)$/i.exec(token);
	if (!m) return null;
	try {
		const raw = Buffer.from(m[1], 'base64url');
		if (raw.length < 29) return null;
		const d = createDecipheriv('aes-256-gcm', photoKey(), raw.subarray(0, 12));
		d.setAAD(Buffer.from(session.handle));
		d.setAuthTag(raw.subarray(12, 28));
		const path = Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8');
		return ownPhotoPath(session.handle, path) ? path : null;
	} catch {
		return null;
	}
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
			if (y !== undefined && k.length <= 40 && !BUILTIN.has(k)) out[k] = y;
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
const SLIDE_KEYS = ['slideIndex', 'mediaTransform', 'photoTransform', 'photoIsPlaceholder', 'photoIsBackdrop', 'selectedTextItemId'];
export async function creatorDraft(handle, id) {
	if (!(await ownsRun(handle, id))) return null;
	const res = await file(`${handle}/gens/${id}/carousel.json`).catch(() => null);
	const d = res?.ok ? await res.json().catch(() => null) : null;
	if (!Array.isArray(d?.slides)) return null;
	const slides = d.slides.slice(0, 20).map((s) => {
		/* Word boxes keep their ids (the renderer lays some out by them); only plain short ids pass. */
		const items = (Array.isArray(s?.textItems) ? s.textItems : []).slice(0, 12);
		const idOf = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null);
		const out = {};
		for (const k of SLIDE_KEYS) if (s?.[k] !== undefined) out[k] = k === 'selectedTextItemId' ? idOf(s[k]) : (drawing(s[k]) ?? null);
		out.photoUri = signedPhoto(handle, s?.photoUri) ?? '';
		out.textItems = items.map((t, i) => ({
			id: idOf(t?.id) ?? `t${i + 1}`,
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

/* ---------- New carousels: each creator may start up to their limit (paid; counted on the server) ---------- */

/*
 * _creator-pages/runs/<handle>.json is the count: { runs: [{ id, at, state }] }, newest first.
 *   held    a slot booked while the cloud is being asked, or after an answer that never came. Still held after
 *           HOLD_MS, it is matched to the board by its prompt (p, a short hash): found, it becomes that run; not
 *           found (and the board answered), nothing was made and it stops counting;
 *   asked   the cloud took it; counts until it finishes;
 *   done    it finished and is on their page; counts for good;
 *   failed  the cloud gave up on it, or it never showed up: our fault, so it no longer counts.
 * The slot is booked in the same guarded write that reads the count (updateStore's ETag), so many asks at once can
 * never book more than the limit; an ask that can't get its write through is refused, not let in.
 * Only asks from a creator's own page are counted here: Heewon's own runs and the carousels made before never are.
 */
export const DEFAULT_LIMIT = 50;
const PROMPT_MIN = 3, PROMPT_MAX = 280;
const HOLD_MS = 10 * 60e3, LOST_MS = 26 * 3600e3, SHOW_FAILED_MS = 24 * 3600e3;
const runsFile = (handle) => `${DIR}/runs/${handle}.json`;
const promptKey = (t) => createHash('sha256').update(t.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12);
const counts = (r) => r.state === 'held' || r.state === 'asked' || r.state === 'done';
const limitOf = (c) => (Number.isInteger(c?.limit) && c.limit >= 0 && c.limit <= 1000 ? c.limit : DEFAULT_LIMIT);

/* Each run's state, brought up to date with the cloud's board and the carousels on their page. */
async function settleRuns(handle, now = Date.now()) {
	const [rec, board, made] = await Promise.all([readStore(runsFile(handle)).catch(() => ({})), readCloudQueue().catch(() => null), creatorRuns(handle)]);
	/* Without a fresh board, a hold can't be told apart from a run the cloud took: it waits for the board. */
	const boardUp = !!board && board.stale !== true && Array.isArray(board.items);
	const mine = (board?.items ?? []).filter((i) => i?.handle === handle);
	const live = new Map(mine.map((i) => [i.id, i.status]));
	const shown = new Set(made.map((r) => r.id));
	/* Every run brought up to date; a hold the cloud did take (same prompt, after it) becomes that run. */
	const settle = (runs) => {
		const known = new Set(runs.map((r) => r.id));
		return runs.map((r) => {
			if (r.state === 'held') {
				if (now - Date.parse(r.at) <= HOLD_MS || !boardUp) return r;
				const found = r.p && mine.find((i) => !known.has(i.id) && typeof i.prompt === 'string' && promptKey(i.prompt) === r.p && Date.parse(i.at) >= Date.parse(r.at) - 60e3);
				if (!found) return { ...r, state: 'failed' };
				known.add(found.id);
				return { ...r, id: found.id, state: 'asked' };
			}
			/* One given up on that finished after all counts again. */
			if (r.state === 'failed' && !String(r.id).startsWith('held-') && (shown.has(r.id) || live.get(r.id) === 'done')) return { ...r, state: 'done' };
			if (r.state !== 'asked') return r;
			if (shown.has(r.id) || live.get(r.id) === 'done') return { ...r, state: 'done' };
			if (live.get(r.id) === 'failed' || (boardUp && !live.has(r.id) && now - Date.parse(r.at) > LOST_MS)) return { ...r, state: 'failed' };
			return r;
		});
	};
	const runs = Array.isArray(rec.runs) ? rec.runs : [];
	if (JSON.stringify(settle(runs)) === JSON.stringify(runs)) return runs;
	return updateStore(runsFile(handle), (f) => (f.runs = settle(Array.isArray(f.runs) ? f.runs : []))).catch(() => runs);
}

/** Their page's state: who they are, how many new carousels they have left, what's being made, their carousels. */
export async function creatorState(session) {
	const [runs, made, changelog, engine] = await Promise.all([settleRuns(session.handle), creatorRuns(session.handle), creatorChangelog(), engineOf(session.handle, session.engine).catch(() => 'ovid')]);
	const used = runs.filter(counts).length;
	const shown = new Set(made.map((r) => r.id));
	const now = Date.now();
	return {
		creator: { name: session.name, handle: session.handle },
		canCreate: session.limit > 0 && (engine === 'stanley' || cloudReady()),
		limit: session.limit,
		left: Math.max(0, session.limit - used),
		pending: runs
			.filter((r) => (r.state === 'asked' && !shown.has(r.id)) || (r.state === 'failed' && r.id && !r.id.startsWith('held-') && now - Date.parse(r.at) < SHOW_FAILED_MS))
			.map((r) => ({ id: r.id, at: r.at, failed: r.state === 'failed' })),
		carousels: made,
		changelog
	};
}

/*
 * Asks for one creator wait their turn on this instance, so a burst of clicks doesn't fight over the count's file
 * (the guarded write still keeps instances apart). A write that keeps losing is tried again for a few seconds: the
 * second one records a carousel the cloud already took, and must not be dropped.
 */
const turns = new Map(); // handle -> { tail, waiting }
const MAX_WAITING = 3, TURN_MS = 25e3;
function inTurn(handle, work) {
	const t = turns.get(handle) ?? { tail: Promise.resolve(), waiting: 0 };
	if (t.waiting >= MAX_WAITING) return Promise.resolve({ status: 503, reason: 'busy' });
	t.waiting++;
	/* A turn waits for the one before it, but never longer than TURN_MS: a stuck call can't hold the line. */
	const before = Promise.race([t.tail, new Promise((r) => setTimeout(r, TURN_MS))]);
	const run = before.then(() => work());
	t.tail = run.catch(() => {}).finally(() => {
		if (--t.waiting === 0 && turns.get(handle) === t) turns.delete(handle);
	});
	turns.set(handle, t);
	return run;
}
/* Thrown from inside a count's edit when they have none left, so nothing is written. */
class UsedUp extends Error {}
/* Counted runs are all kept; of the ones that stopped counting, the newest 200. */
const trimRuns = (runs) => {
	let failed = 0;
	return runs.filter((r) => counts(r) || failed++ < 200);
};
async function persist(name, edit, tries = 4) {
	for (let i = 0; ; i++) {
		try {
			return await updateStore(name, edit);
		} catch (e) {
			if (e instanceof UsedUp || i + 1 >= tries) throw e;
			await new Promise((r) => setTimeout(r, 200 * (i + 1) + Math.random() * 200));
		}
	}
}

/**
 * Start one carousel for them, from their own profile (the session's handle; nothing the page sends picks it):
 * { id, left } or { status, reason }. The slot is booked before the cloud is asked and given back if it says no.
 */
export const creatorAsk = (session, text) => (session?.handle ? inTurn(session.handle, () => ask(session, text)) : Promise.resolve({ status: 403, reason: 'off' }));
async function ask(session, text) {
	if (!session) return { status: 403, reason: 'off' };
	if (!(session.limit > 0)) return { status: 403, reason: 'off' };
	/* Stanley's engine writes it when it is configured and set for them (audit.js engineOf); else the Ovid cloud. */
	const stanley = (await engineOf(session.handle, session.engine).catch(() => 'ovid')) === 'stanley';
	if (!stanley && !cloudReady()) return { status: 503, reason: 'offline' };
	const prompt = typeof text === 'string' ? text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
	if (prompt.length < PROMPT_MIN || prompt.length > PROMPT_MAX) return { status: 400, reason: 'prompt' };
	const handle = session.handle;
	if (!stanley && !(await hasCloudProfile(handle))) return { status: 503, reason: 'not-ready' };
	await settleRuns(handle);
	const hold = `held-${Date.now().toString(36)}-${randomBytes(4).toString('hex')}`;
	let booked;
	try {
		booked = await persist(runsFile(handle), (f) => {
			f.runs = Array.isArray(f.runs) ? f.runs : [];
			if (f.runs.filter(counts).length >= session.limit) throw new UsedUp();
			f.runs = trimRuns([{ id: hold, at: new Date().toISOString(), state: 'held', p: promptKey(prompt) }, ...f.runs]);
			return true;
		});
	} catch (e) {
		return e instanceof UsedUp ? { status: 429, reason: 'used-up' } : { status: 503, reason: 'busy' };
	}
	if (!booked) return { status: 429, reason: 'used-up' };
	const got = await addCarouselJob(handle, prompt, visitorOf(`creator:${handle}`), { engine: stanley ? 'stanley' : session.engine === 'next' ? 'next' : null }).catch(() => ({ reason: 'offline' }));
	/*
	 * 'offline' is an answer that never came (a timeout, a dropped connection, the cloud's own error): it may have
	 * started the carousel anyway, so the hold stays and settles against the board once HOLD_MS has passed. Any
	 * other refusal is the cloud saying no, and the slot comes back now.
	 */
	const unsure = !got.item && got.reason === 'offline';
	const left = await persist(runsFile(handle), (f) => {
		f.runs = (f.runs ?? []).flatMap((r) => (r.id !== hold ? [r] : got.item ? [{ ...r, id: got.item.id, state: 'asked' }] : unsure ? [r] : []));
		return Math.max(0, session.limit - f.runs.filter(counts).length);
	}, 8).catch(() => null);
	if (got.item) return { id: got.item.id, left };
	if (['queue-full', 'visitor-busy', 'visitor-hourly', 'daily-cap'].includes(got.reason)) return { status: 429, reason: 'busy' };
	/* Stanley's own refusals for an account it can't write for yet (not enrolled, no photos there, no access). */
	if (['in-progress', 'no-profile', 'not-enrolled', 'no-tenant', 'no_photos', 'billing', 'plan_allowance'].includes(got.reason)) return { status: 503, reason: 'not-ready' };
	return { status: 503, reason: 'offline' };
}

/* ---------- For the main password only ---------- */

/** How many new carousels each creator has used of their limit. */
async function usedOf(handle) {
	return (await settleRuns(handle).catch(() => [])).filter(counts).length;
}

/** Sets one creator's limit (0 stops new carousels). True when they have a page. */
export async function setCreatorLimit(handle, limit) {
	if (!HANDLE.test(handle ?? '') || !Number.isInteger(limit) || limit < 0 || limit > 1000) return false;
	const ok = await updateStore(`${DIR}/access.json`, (a) => {
		if (!Object.hasOwn(a, handle) || typeof a[handle] !== 'object' || !a[handle]) return false;
		a[handle].limit = limit;
		return true;
	});
	kept = null;
	return ok;
}

/* ---------- For the main password only ---------- */

/*
 * The main password's preview of a creator's page (/slides?as=<handle>, remembered for the visit in PREVIEW_COOKIE):
 * exactly what that creator sees, read-only (no new carousels start from a preview). A creator's own session always
 * wins: a creator never previews anyone, and the preview cookie means nothing without the main password.
 */
export const PREVIEW_COOKIE = 'slides_preview';
export const PREVIEW_COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: true, sameSite: 'lax' };
/** Whose page this request sees: a creator's own { handle, name, limit }, the main password's preview (with preview: true), or null. */
export async function creatorView(cookies) {
	const own = await creatorSession(cookies);
	if (own) return own;
	if (!allowed(cookies) || !secret()) return null;
	const all = await access();
	const asked = cookies.get(PREVIEW_COOKIE) ?? '';
	const c = (HANDLE.test(asked) && Object.hasOwn(all, asked) && all[asked]) || Object.values(all).sort((a, b) => a.name.localeCompare(b.name))[0];
	return c ? { handle: c.handle, name: c.name, limit: c.limit, preview: true } : null;
}
/** The creators the main password may preview: [{ handle, name }]. */
export async function previewChoices() {
	return Object.values(await access())
		.map((c) => ({ handle: c.handle, name: c.name }))
		.sort((a, b) => a.name.localeCompare(b.name));
}
/** Whether `handle` has a page (the preview's ?as= is kept only for one). */
export const hasPage = async (handle) => HANDLE.test(handle ?? '') && Object.hasOwn(await access(), handle);

/** Every creator with a page: { handle, name, limit, used }. */
export async function creatorAccessList() {
	const list = await Promise.all(Object.values(await access()).map(async (c) => ({ handle: c.handle, name: c.name, limit: c.limit, used: await usedOf(c.handle) })));
	return list.sort((a, b) => a.name.localeCompare(b.name));
}

/** Whether a POST came from this site's own page (the creator page's calls are JSON, which the form check skips). */
export function sameOrigin(request, url) {
	const origin = request.headers.get('origin');
	if (origin) return origin === url.origin;
	return request.headers.get('sec-fetch-site') === 'same-origin';
}
