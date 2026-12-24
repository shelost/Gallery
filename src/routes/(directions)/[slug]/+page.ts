import { error } from '@sveltejs/kit'
import { loadPost } from '$lib/posts.js'

export const prerender = false;

// The layout lists posts by their frontmatter only; this page loads the one post it shows.
export async function load({ params }) {
	const post = await loadPost(params.slug).catch(() => null);
	if (!post) throw error(404, `Could not find ${params.slug}`);
	return post;
}
