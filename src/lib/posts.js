/**
 * The posts' modules, loaded one at a time when a page needs a post's body. A post's module
 * pulls in everything the post draws (maps, data, components), so the shared layout only
 * lists the posts' frontmatter (from /api/posts) and pages load the bodies they show.
 */
const modules = import.meta.glob('/src/posts/*.md');

/**
 * A post's rendered component and frontmatter, or null if there is no such post.
 * @param {string} slug
 * @returns {Promise<{ content: import('svelte').Component, meta: Record<string, any>, slug: string } | null>}
 */
export async function loadPost(slug) {
	const load = modules[`/src/posts/${slug}.md`];
	if (!load) return null;
	const post = /** @type {{ default: import('svelte').Component, metadata: Record<string, any> }} */ (await load());
	return { content: post.default, meta: post.metadata, slug };
}

/**
 * The posts, with bodies attached to those that `shown` picks, for list pages that show some
 * posts in full. The rest keep `content: null`.
 * @template {{ slug: string }} P
 * @param {P[]} posts
 * @param {(post: P) => boolean} shown
 */
export function withContent(posts, shown) {
	return Promise.all(
		posts.map(async (post) => ({
			...post,
			content: shown(post) ? ((await loadPost(post.slug).catch(() => null))?.content ?? null) : null
		}))
	);
}
