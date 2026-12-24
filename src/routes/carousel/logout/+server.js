import { redirect } from '@sveltejs/kit';

/* Log out moved to /slides/internal/logout. A page left open on the old address still logs out here. */
export const prerender = false;

export { POST } from '../../slides/internal/logout/+server.js';

export function GET() {
	redirect(307, '/slides/internal/logout');
}
