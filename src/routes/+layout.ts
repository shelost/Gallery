export const prerender = true

import type { Post } from '$lib/types'
import { Posts } from '$lib/store'
import { get, type Writable } from 'svelte/store'

/** A post as the list pages see it: its frontmatter only. Pages that show a body load it (`$lib/posts.js`). */
type Listed = { meta: Record<string, any>; slug: string }

const posts = Posts as unknown as Writable<Listed[]>

// Pages that never read the posts list skip even the frontmatter request (and its copy inlined
// in the prerendered HTML); the load re-runs on the next navigation, so other pages still get it.
const NO_POSTS = ['/arc']

const TYPE_ORDER = ['tool', 'design', 'game', 'comic', 'gallery', 'blog']

/** Tools first, blog last; within a type, highest rating first (unrated last). */
function byTypeThenRating(a: Listed, b: Listed) {
	let typeA = TYPE_ORDER.indexOf(a.meta.type)
	let typeB = TYPE_ORDER.indexOf(b.meta.type)
	if (typeA === -1) typeA = Infinity
	if (typeB === -1) typeB = Infinity
	if (typeA !== typeB) return typeA - typeB
	return (b.meta.rating ?? -Infinity) - (a.meta.rating ?? -Infinity)
}

export async function load({ url, fetch }) {
	if (NO_POSTS.some((p) => url.pathname === p || url.pathname.startsWith(p + '/') || url.pathname.startsWith(p + '-'))) {
		return { url: url.pathname, posts: get(posts) ?? [] }
	}

	// Load the list once; later navigations reuse the store.
	const current = get(posts)
	if (current && current.length > 0) return { url: url.pathname, posts: current }

	try {
		// Frontmatter only. Each post's module (its body, and the maps and data it imports) is
		// loaded by the page that shows it, not here on every page.
		const response = await fetch('/api/posts')
		const list: Post[] = await response.json()
		const p: Listed[] = list.map(({ slug, ...meta }) => ({ meta, slug }))
		p.sort(byTypeThenRating)
		posts.set(p)
		return { url: url.pathname, posts: p }
	} catch (e) {
		console.error('Error loading posts:', e)
		// Return empty posts rather than failing the whole app
		return { url: url.pathname, posts: [] as Listed[] }
	}
}
