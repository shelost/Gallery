/*
 * Creators listed in the private store's audit/_creators.json as not built yet, and where each really stands. No
 * names, handles or pictures live in this repo; this only says which shapes may leave the store. The page lists the
 * ones still in progress under Creators, marked "Profile in progress", each with a page that says so, and no
 * carousel can be asked for them from the site: the server refuses (audit.js `inProgress`) and the page leaves them
 * out of every creator picker. (Operator scripts that write the queue directly, such as scripts/audit-queue.mjs, are
 * outside this.)
 *
 *   { inProgress: [{ handle, name?, posts?, slides?, avatar? }] }
 *     handle: their Instagram handle; name: how the page names them; posts and slides: how many of their posts, and
 *     slides in them, are collected so far when that isn't in the store yet (still on a Mac; whole numbers); avatar:
 *     true when their profile photo is saved as <handle>/examples/avatar.png. Without it they are drawn as initials.
 *
 * The list is only where a creator starts. Whether they are still in progress comes from their data (`standing`):
 * once what their page is drawn from and what their carousels are made from are both kept, they are ready, listed
 * or not, and the counts shown are the data's own. On Dec 28 the list alone still said two finished profiles were
 * in progress.
 */
const HANDLE = /^[\w.]{1,40}$/;
const MAX = 50;
const count = (n) => (Number.isInteger(n) && n >= 0 && n < 1e6 ? n : null);
const nameOf = (s) => (typeof s === 'string' && s.trim() ? s.trim().slice(0, 60) : null);

/** The creators listed as in progress as the page may read them: a malformed entry is dropped alone, a handle kept once. */
export function inProgressOf(doc) {
	const list = Array.isArray(doc?.inProgress) ? doc.inProgress : [];
	const seen = new Set();
	const out = [];
	for (const c of list) {
		const handle = c?.handle;
		if (typeof handle !== 'string' || !HANDLE.test(handle) || seen.has(handle)) continue;
		seen.add(handle);
		out.push({ handle, name: nameOf(c.name), posts: count(c.posts), slides: count(c.slides), avatar: c.avatar === true });
		if (out.length === MAX) break;
	}
	return out;
}

/**
 * Where one listed creator (an inProgressOf entry) stands, from `facts`: what the store holds on them (audit.js
 * creatorFacts), or null when it couldn't be read, and then the list decides.
 *   facts: { analysis, profile, avatar: booleans, posts, slides: whole numbers or null, name: string or null }
 * Ready once both their analysis.json (what their page is drawn from) and profile.json (what their carousels are made
 * from) are kept. A count is the data's own where it has one, else the list's.
 */
export function standing(entry, facts) {
	const f = facts && typeof facts === 'object' ? facts : null;
	return {
		handle: entry.handle,
		name: nameOf(entry.name) ?? nameOf(f?.name),
		posts: count(f?.posts) ?? count(entry.posts),
		slides: count(f?.slides) ?? count(entry.slides),
		avatar: f ? f.avatar === true : entry.avatar === true,
		ready: !!(f && f.analysis === true && f.profile === true)
	};
}

/** The listed creators split by where they stand: { inProgress, ready }, each in the list's order. */
export function splitCreators(doc, factsByHandle = {}) {
	const all = inProgressOf(doc).map((c) => standing(c, factsByHandle?.[c.handle]));
	const shape = ({ ready, ...c }) => c;
	return { inProgress: all.filter((c) => !c.ready).map(shape), ready: all.filter((c) => c.ready).map(({ handle, name }) => ({ handle, name })) };
}

/** Whether `handle` is still in progress: what the server refuses to start a carousel for. Without facts, the list decides. */
export const isInProgress = (doc, handle, factsByHandle = {}) => {
	if (typeof handle !== 'string') return false;
	const c = inProgressOf(doc).find((x) => x.handle === handle);
	return !!c && !standing(c, factsByHandle?.[handle]).ready;
};
