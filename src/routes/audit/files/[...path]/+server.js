import { allowed, file } from '$lib/server/audit.js';

export function GET({ params, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return file(params.path);
}
