/*
 * Creators whose profile isn't built yet, read from the private store (audit/_creators.json) for /audit/creators.
 * No names, handles or pictures live in this repo; this only says which shapes may leave the store. The page lists
 * them under Creators, marked "Profile in progress", each with a page that says so, and no carousel can be asked
 * for them from the site: the server refuses (audit.js `inProgress`) and the page leaves them out of every creator
 * picker. (Operator scripts that write the queue directly, such as scripts/audit-queue.mjs, are outside this.)
 *
 *   { inProgress: [{ handle, name?, posts?, avatar? }] }
 *     handle: their Instagram handle; name: how the page names them; posts: how many of their posts are saved so
 *     far (a whole number); avatar: true when their profile photo is saved as <handle>/examples/avatar.png. Without
 *     it they are drawn as their initials.
 *
 * A creator leaves the list once their profile is built, and joins the creators as everyone else does.
 */
const HANDLE = /^[\w.]{1,40}$/;
const MAX = 50;

/** The creators in progress as the page may read them: a malformed entry is dropped alone, a handle kept once. */
export function inProgressOf(doc) {
	const list = Array.isArray(doc?.inProgress) ? doc.inProgress : [];
	const seen = new Set();
	const out = [];
	for (const c of list) {
		const handle = c?.handle;
		if (typeof handle !== 'string' || !HANDLE.test(handle) || seen.has(handle)) continue;
		seen.add(handle);
		const name = typeof c.name === 'string' && c.name.trim() ? c.name.trim().slice(0, 60) : null;
		const posts = Number.isInteger(c.posts) && c.posts >= 0 && c.posts < 1e6 ? c.posts : null;
		out.push({ handle, name, posts, avatar: c.avatar === true });
		if (out.length === MAX) break;
	}
	return out;
}

/** Whether `handle` is one of them: what the server refuses to start a carousel for. */
export const isInProgress = (doc, handle) => typeof handle === 'string' && inProgressOf(doc).some((c) => c.handle === handle);
