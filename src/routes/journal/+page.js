import { withContent } from '$lib/posts.js';

// This page uses onMount/transitions, so enable client-side rendering
export const csr = true;

// since there's no dynamic data here, we can prerender
// it so that it gets served as a static asset in production
export const prerender = true;

// The layout lists posts without their bodies; this page shows its posts in full, so it
// loads the bodies of the ones it shows.
export async function load({ parent }) {
    const { posts } = await parent();
    return { posts: await withContent(posts, (post) => post.meta?.type == 'journal') };
}

