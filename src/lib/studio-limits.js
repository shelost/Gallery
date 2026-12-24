/*
 * What keeps the public Studio (/slides/internal/studio) from spending without end, and each visitor inside their own
 * carousels. Pure: the server (src/lib/server/studio.js) keeps one day's usage in the private store and changes it
 * only through these, inside one read-change-write (so two asks at once can't both take the last slot).
 *
 * A visitor is two things: the id in their Studio cookie, and their address (hashed). The cookie can be cleared, so
 * the address has its own limit; an office behind one address can share it, so the address limit is the larger.
 * Every limit comes from the environment (`limitsFrom`): a whole number, or `none` for no limit. Unset, 0, or any
 * other word means closed: no visitor is admitted until all three are chosen, so a forgotten or mistyped variable
 * holds the page rather than opening it. Under `none` only the cooldown (and the cloud's own limits) stand between
 * asks; the day's counts are still kept, as a tally. Signed-in people (the audit password) don't pass through here.
 */

/** The setting for "no limit". */
export const NONE = 'none';

/** One limit from its environment value: a positive whole number, NONE, or 0 (unset or unreadable: closed). */
export function limitOf(raw) {
	const t = String(raw ?? '').trim();
	if (t.toLowerCase() === NONE) return NONE;
	if (!/^\d+$/.test(t)) return 0;
	return Number(t) > 0 ? Number(t) : 0;
}

/**
 * The limits as the environment sets them. CAROUSEL_PER_ADDRESS_DAY, when unset, is 3x the visitor's (a cleared
 * cookie still counts), or `none` when the visitor's is.
 */
export function limitsFrom(env = {}) {
	const perVisitorDay = limitOf(env.CAROUSEL_PER_VISITOR_DAY);
	const address = String(env.CAROUSEL_PER_ADDRESS_DAY ?? '').trim();
	const cooldownS = limitOf(env.CAROUSEL_COOLDOWN_S);
	return {
		perVisitorDay,
		perAddressDay: address ? limitOf(address) : perVisitorDay === NONE ? NONE : perVisitorDay * 3,
		totalDay: limitOf(env.CAROUSEL_PUBLIC_DAY_TOTAL),
		cooldownMs: (typeof cooldownS === 'number' && cooldownS ? cooldownS : 30) * 1000
	};
}

/** The UTC day a moment falls on, as the usage record names it. */
export const todayOf = (now) => new Date(now).toISOString().slice(0, 10);

/** The usage as of `now`: a record from another day counts for nothing. Changes `usage` in place. */
function current(usage, now) {
	const day = todayOf(now);
	if (usage.day !== day) {
		usage.day = day;
		usage.total = 0;
		usage.visitors = {};
		usage.addresses = {};
		usage.last = {};
	}
	usage.total ??= 0;
	usage.visitors ??= {};
	usage.addresses ??= {};
	usage.last ??= {};
	return usage;
}

const set = (n) => n === NONE || (Number.isInteger(n) && n > 0);
/** Whether every day limit is chosen (a number or `none`), so visitors may be admitted at all. */
export const limitsSet = (limits) => [limits?.perVisitorDay, limits?.perAddressDay, limits?.totalDay].every(set);
/** Whether `used` has reached `limit` (never, under `none`). */
const reached = (used, limit) => limit !== NONE && used >= limit;

/**
 * Whether `who` ({ visitor, address }) may ask for a carousel at `now`. `{ ok: true }`, or `{ ok: false, reason }`
 * with reason one of: closed (limits not set), cooldown, visitor-day, address-day, day-total.
 * Only reads: `book` takes the slot.
 */
export function admit(usage, limits, who, now) {
	const { perVisitorDay, perAddressDay, totalDay, cooldownMs = 0 } = limits ?? {};
	if (!limitsSet(limits)) return { ok: false, reason: 'closed' };
	const u = current(structuredClone(usage ?? {}), now);
	const since = Math.min(now - (u.last[`v:${who.visitor}`] ?? -Infinity), now - (u.last[`a:${who.address}`] ?? -Infinity));
	if (since < cooldownMs) return { ok: false, reason: 'cooldown', retryMs: cooldownMs - since };
	if (reached(u.visitors[who.visitor] ?? 0, perVisitorDay)) return { ok: false, reason: 'visitor-day' };
	if (reached(u.addresses[who.address] ?? 0, perAddressDay)) return { ok: false, reason: 'address-day' };
	if (reached(u.total, totalDay)) return { ok: false, reason: 'day-total' };
	return { ok: true };
}

/** Takes one slot for `who` at `now`. Changes `usage` in place. */
export function book(usage, who, now) {
	const u = current(usage, now);
	u.total += 1;
	u.visitors[who.visitor] = (u.visitors[who.visitor] ?? 0) + 1;
	u.addresses[who.address] = (u.addresses[who.address] ?? 0) + 1;
	u.last[`v:${who.visitor}`] = now;
	u.last[`a:${who.address}`] = now;
	return u;
}

/** Gives back a slot `book` took (the cloud said no). Only on the day it was booked; never below zero. */
export function release(usage, who, now) {
	if (usage.day !== todayOf(now)) return usage;
	const down = (obj, key) => {
		if (!obj) return;
		obj[key] = Math.max(0, (obj[key] ?? 0) - 1);
		if (!obj[key]) delete obj[key];
	};
	usage.total = Math.max(0, (usage.total ?? 0) - 1);
	down(usage.visitors, who.visitor);
	down(usage.addresses, who.address);
	return usage;
}

/**
 * How many carousels `who` may still ask for today, as the tightest of their limits says. Null when none of them
 * limits (all `none`): there is no count to show.
 */
export function leftToday(usage, limits, who, now) {
	if (!limitsSet(limits)) return 0;
	const { perVisitorDay, perAddressDay, totalDay } = limits;
	const u = current(structuredClone(usage ?? {}), now);
	const left = [
		[perVisitorDay, u.visitors[who.visitor] ?? 0],
		[perAddressDay, u.addresses[who.address] ?? 0],
		[totalDay, u.total]
	]
		.filter(([limit]) => limit !== NONE)
		.map(([limit, used]) => limit - used);
	return left.length ? Math.max(0, Math.min(...left)) : null;
}

/* A run id as the cloud makes them (time in base 36, a dash, a few letters), and a file inside its folder. */
const RUN_ID = /^[\w-]{1,40}$/;
const PART = /^[\w][\w.-]{0,119}$/;

/**
 * Whether a file path under the audit's files is one of this visitor's own runs: `<house>/gens/<id>/<file…>`, with
 * `id` in `mine`. Nothing else under the house (its profile, its library) and nothing of anyone else's.
 */
export function studioPath(path, house, mine) {
	if (!house || typeof path !== 'string') return false;
	const parts = path.split('/');
	if (parts.length < 4 || parts[0] !== house || parts[1] !== 'gens') return false;
	const [, , id, ...rest] = parts;
	if (!RUN_ID.test(id) || !mine.has(id)) return false;
	return rest.every((p) => PART.test(p) && !p.includes('..'));
}
