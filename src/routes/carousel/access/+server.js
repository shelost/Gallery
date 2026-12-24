import { allowed } from '$lib/server/audit.js';
import { creatorAccessList, creatorsOn } from '$lib/server/creator-pages.js';

/*
 * /carousel/access: each creator's own password, to copy and send them, and whether their page is open. The main
 * password only: anyone else (a creator included) gets the same 404 as an address that isn't there. Passwords are
 * made with scripts/creator-access.mjs and kept in the private store; nothing here is in the site's source.
 */
export const prerender = false;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HEADERS = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'private, no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' };

export async function GET({ cookies, url }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const list = await creatorAccessList();
	const on = creatorsOn();
	const rows = list
		.map((c) => `<tr><td><b>${esc(c.name)}</b><span>@${esc(c.handle)}</span></td>
			<td>${c.password ? `<code data-pw="${esc(c.password)}">••••••••••••</code><button type="button" data-show>Show</button><button type="button" data-copy>Copy</button>` : '<em>No password kept</em>'}</td>
			<td>${c.newCarousels ? 'Can start new carousels' : 'Existing carousels only'}</td></tr>`)
		.join('');
	const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Creator access</title>
<style>
  body { margin: 0; padding: 48px max(20px, 5vw); background: #fff; color: #16161a; font: 14px/1.5 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
  h1 { font-size: 22px; font-weight: 650; letter-spacing: -.02em; margin: 0 0 6px; }
  p { margin: 0 0 24px; color: #55555d; max-width: 640px; }
  .state { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 550; background: ${on ? '#e7f6ec' : '#f2f2f4'}; color: ${on ? '#17663a' : '#55555d'}; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; min-width: 560px; }
  td { padding: 12px 18px 12px 0; border-top: 1px solid #eee; vertical-align: middle; }
  td span { display: block; color: #77777f; font-size: 12.5px; }
  code { font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; margin-right: 10px; }
  button { font: inherit; font-size: 12.5px; padding: 4px 10px; margin-right: 4px; border-radius: 8px; border: 1px solid #e4e4e8; background: #fff; cursor: pointer; }
  button:hover { background: #f5f5f7; }
  a { color: inherit; }
</style></head><body>
<h1>Creator access</h1>
<p><span class="state">${on ? 'Creator sign-in is on' : 'Creator sign-in is off on this site'}</span></p>
<p>Each creator signs in at <a href="${esc(url.origin)}/carousel/create">${esc(url.origin)}/carousel/create</a> with their own password and sees only their own carousels and what's new. Signing out of this page is the sidebar's Log out.</p>
${list.length ? `<div class="scroll"><table>${rows}</table></div>` : '<p><em>No creator has a password yet.</em></p>'}
<script>
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const code = b.parentElement.querySelector('code');
  if (b.hasAttribute('data-show')) { const shown = code.textContent !== '••••••••••••'; code.textContent = shown ? '••••••••••••' : code.dataset.pw; b.textContent = shown ? 'Show' : 'Hide'; }
  if (b.hasAttribute('data-copy')) { try { await navigator.clipboard.writeText(code.dataset.pw); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1500); } catch { b.textContent = 'Copy failed'; } }
});
</script></body></html>`;
	return new Response(body, { headers: HEADERS });
}
