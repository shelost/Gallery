import { withContent } from '$lib/posts.js';
import { dev } from '$app/environment';

// we don't need any JS on this page, though we'll load
// it in dev so that we get hot module replacement
export const csr = dev;

// since there's no dynamic data here, we can prerender
// it so that it gets served as a static asset in production
export const prerender = true;

// The layout lists posts without their bodies; this page shows its posts in full, so it
// loads the bodies of the ones it shows.
export async function load({ parent }) {
    const { posts } = await parent();
    return { posts: await withContent(posts, (post) => post.meta?.type == 'comic') };
}
