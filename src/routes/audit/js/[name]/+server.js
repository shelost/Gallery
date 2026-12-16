import { allowed } from '$lib/server/audit.js';

const files = import.meta.glob('/src/lib/audit/js/*.{js,css}', { query: '?raw', import: 'default', eager: true });
const TYPES = { js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };

export function GET({ params, cookies }) {
	const body = files[`/src/lib/audit/js/${params.name}`];
	if (!allowed(cookies) || !body) return new Response('Not found', { status: 404 });
	return new Response(body, { headers: { 'content-type': TYPES[params.name.split('.').pop()], 'cache-control': 'private, no-cache' } });
}
