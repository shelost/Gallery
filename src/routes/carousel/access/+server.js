import { redirect } from '@sveltejs/kit';

/* Creator access moved to /slides/internal/access. A Limit form left open on the old address still saves here. */
export const prerender = false;

export { POST } from '../../slides/internal/access/+server.js';

export function GET({ url }) {
	redirect(307, `/slides/internal/access${url.search}`);
}
