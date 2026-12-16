import { allowed } from '$lib/server/audit.js';

const scripts = import.meta.glob('/src/lib/audit/js/*.js', { query: '?raw', import: 'default', eager: true });

export function GET({ params, cookies }) {
	const body = scripts[`/src/lib/audit/js/${params.name}`];
	if (!allowed(cookies) || !body) return new Response('Not found', { status: 404 });
	return new Response(body, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'private, no-cache' } });
}
