import { json } from '@sveltejs/kit';
import { allowed } from '$lib/server/audit.js';
import { DEFAULT_LIMIT, creatorAccessList, creatorPassword, creatorsOn, sameOrigin, setCreatorLimit } from '$lib/server/creator-pages.js';

/*
 * /carousel/access: each creator's own password, to copy and send them, how many new carousels each has started of
 * their limit, and the limit itself to change. The main password only: anyone else (a creator included) gets the
 * same 404 as an address that isn't there. Passwords are made with scripts/creator-access.mjs and kept in the
 * private store; the page holds none of them until Show or Copy asks for one (?password=<handle>).
 */
export const prerender = false;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HEADERS = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'private, no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' };
const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const MASK = '••••••••••••';

export async function GET({ cookies, url }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const one = url.searchParams.get('password');
	if (one !== null) {
		const password = await creatorPassword(one);
		return password ? json({ password }, { headers: NO_STORE }) : new Response('Not found', { status: 404, headers: NO_STORE });
	}
	const list = await creatorAccessList();
	const on = creatorsOn();
	const rows = list
		.map((c) => `<tr><td><b>${esc(c.name)}</b><span>@${esc(c.handle)}</span></td>
			<td>${c.hasPassword ? `<code data-h="${esc(c.handle)}">${MASK}</code><button type="button" data-show>Show</button><button type="button" data-copy>Copy</button>` : '<em>No password kept</em>'}</td>
			<td><b>${c.used}</b> of ${c.limit} new carousels used</td>
			<td><form method="post" class="lim"><input type="hidden" name="handle" value="${esc(c.handle)}"><label>Limit <input name="limit" type="number" min="0" max="1000" step="1" value="${c.limit}" inputmode="numeric"></label><button>Save</button></form></td></tr>`)
		.join('');
	const saved = url.searchParams.get('saved');
	const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Creator access</title>
<style>
  body { margin: 0; padding: 48px max(20px, 5vw); background: #fff; color: #16161a; font: 14px/1.5 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
  h1 { font-size: 22px; font-weight: 650; letter-spacing: -.02em; margin: 0 0 6px; }
  p { margin: 0 0 24px; color: #55555d; max-width: 640px; }
  .state { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 550; background: ${on ? '#e7f6ec' : '#f2f2f4'}; color: ${on ? '#17663a' : '#55555d'}; }
  .note { color: #17663a; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; min-width: 760px; }
  td { padding: 12px 18px 12px 0; border-top: 1px solid #eee; vertical-align: middle; white-space: nowrap; }
  td span { display: block; color: #77777f; font-size: 12.5px; }
  code { display: inline-block; min-width: 22ch; font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; margin-right: 10px; }
  button { font: inherit; font-size: 12.5px; padding: 4px 10px; margin-right: 4px; border-radius: 8px; border: 1px solid #e4e4e8; background: #fff; cursor: pointer; }
  button:hover { background: #f5f5f7; }
  .lim { display: flex; gap: 8px; align-items: center; margin: 0; }
  .lim label { font-size: 12.5px; color: #55555d; }
  .lim input { width: 64px; margin-left: 6px; font: inherit; font-size: 13px; padding: 3px 6px; border: 1px solid #e4e4e8; border-radius: 8px; }
  a { color: inherit; }
  @media (max-width: 760px) {
    body { padding: 32px 16px; }
    table, tbody, tr, td { display: block; min-width: 0; }
    tr { padding: 14px 0; border-top: 1px solid #eee; }
    td { border: 0; padding: 4px 0; white-space: normal; }
    code { min-width: 0; }
  }
</style></head><body>
<h1>Creator access</h1>
<p><span class="state">${on ? 'Creator sign-in is on' : 'Creator sign-in is off on this site'}</span></p>
<p>Each creator signs in at <a href="${esc(url.origin)}/carousel/create">${esc(url.origin)}/carousel/create</a> with their own password and sees only their own carousels and what's new. They may start new carousels from their page up to their limit (${DEFAULT_LIMIT} unless changed here; 0 stops them). Only those count: your own runs and the carousels made before don't, and one that fails gives its slot back. To sign out, use Log out at the foot of the site's sidebar.</p>
${saved ? `<p class="note">Saved. A creator's page picks up a new limit within a few seconds.</p>` : ''}
${list.length ? `<div class="scroll"><table>${rows}</table></div>` : '<p><em>No creator has a password yet.</em></p>'}
<script>
const pw = async (code) => {
  if (code.dataset.pw) return code.dataset.pw;
  const r = await fetch('?password=' + encodeURIComponent(code.dataset.h), { cache: 'no-store' });
  if (!r.ok) throw new Error();
  return (await r.json()).password;
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-show], button[data-copy]'); if (!b) return;
  const code = b.parentElement.querySelector('code');
  try {
    if (b.hasAttribute('data-show')) { const shown = code.textContent !== '${MASK}'; code.textContent = shown ? '${MASK}' : await pw(code); b.textContent = shown ? 'Show' : 'Hide'; }
    if (b.hasAttribute('data-copy')) { await navigator.clipboard.writeText(await pw(code)); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1500); }
  } catch { b.textContent = 'Try again'; }
});
</script></body></html>`;
	return new Response(body, { headers: HEADERS });
}

/* The Limit form: { handle, limit }. Same-site main-password sessions only. */
export async function POST({ request, cookies, url }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	if (!sameOrigin(request, url)) return new Response('Forbidden', { status: 403 });
	const form = await request.formData().catch(() => null);
	const handle = String(form?.get('handle') ?? '');
	const raw = String(form?.get('limit') ?? '').trim();
	const limit = /^\d{1,4}$/.test(raw) ? Number(raw) : NaN;
	if (!(await setCreatorLimit(handle, limit).catch(() => false))) return new Response('That limit wasn’t saved. Use a whole number from 0 to 1000.', { status: 400 });
	return new Response(null, { status: 303, headers: { location: '/carousel/access?saved=1' } });
}
