import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import page from '$lib/audit/page.html?raw';
import { COOKIE, allowed, tokenFor } from '$lib/server/audit.js';
import { pinAssets } from '$lib/server/audit-assets.js';

const PAGE = pinAssets(page);

const HTML = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'private, no-store' };

export function GET({ cookies }) {
	if (allowed(cookies)) return new Response(PAGE, { headers: HTML });
	return new Response(login(env.AUDIT_PASSWORD ? '' : 'This page isn’t set up yet.'), { status: 401, headers: HTML });
}

export async function POST({ request, cookies }) {
	const form = await request.formData();
	const token = tokenFor(form.get('password'));
	if (!token) return new Response(login('That password isn’t right.'), { status: 401, headers: HTML });
	cookies.set(COOKIE, token, { path: '/audit', httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
	redirect(303, '/audit');
}

const login = (error) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Audit</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #fff; color: #111; font: 14px/1.5 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
  form { display: grid; gap: 10px; width: min(300px, calc(100vw - 48px)); }
  h1 { font-size: 17px; font-weight: 600; margin: 0 0 4px; }
  input, button { font: inherit; border-radius: 10px; padding: 10px 14px; }
  input { border: 1px solid #e4e4e4; outline: none; transition: border-color .2s, box-shadow .2s; }
  input:focus { border-color: #111; box-shadow: 0 0 0 3px rgba(17,17,17,.06); }
  button { border: 0; background: #111; color: #fff; font-weight: 500; cursor: pointer; }
  p { margin: 0; color: #c4352b; font-size: 13px; }
</style></head>
<body><form method="post"><h1>Audit</h1><input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required><button>Open</button>${error ? `<p>${error}</p>` : ''}</form></body></html>`;
