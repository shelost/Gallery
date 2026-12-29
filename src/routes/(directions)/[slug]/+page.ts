import { error, redirect } from '@sveltejs/kit'
import { loadPost } from '$lib/posts.js'
import { ADDRESSES, fileOf } from '$lib/addresses.js'

export const prerender = false;

// The layout lists posts by their frontmatter only; this page loads the one post it shows.
// A post with a short address is served there, and its old long address redirects for good.
export async function load({ params }) {
	if (ADDRESSES[params.slug]) redirect(308, `/${ADDRESSES[params.slug]}`);
	const post = await loadPost(fileOf(params.slug)).catch(() => null);
	if (!post) throw error(404, `Could not find ${params.slug}`);
	return post;
}
