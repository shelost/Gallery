import { allowed, editorBundle } from '$lib/server/audit.js';
import { ASSETS, assetTag } from '$lib/server/audit-assets.js';
import { studioConfig } from '$lib/server/studio.js';
import { CREATOR_ASSETS, creatorSession } from '$lib/server/creator-pages.js';

const TYPES = { js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };

/* The action box's bundle (and its renderer alone, -draw) is Stan's code, so it comes from the private store, not from this repo. */
const EDITOR = /^audit-editor(\.css|(-draw)?\.js)$/;
/*
 * A file's notes taken out: every block comment in a style sheet; in a script only the blocks at its very top and those
 * that start a line, which in these bundles are notes, never code. Line comments are left: they can't be told apart
 * from a "//" inside a string without parsing.
 */
const stripNotes = (text, css) => (css ? text.replace(/\/\*[\s\S]*?\*\//g, '') : text.replace(/^\s*\/\*[\s\S]*?\*\/[ \t]*\n?/gm, ''));

/* What the Studio alone loads (studio.html): served without the password only while the Studio is open to everyone. */
const STUDIO_ASSETS = new Set(['audit-studio.js', 'audit-studio.css', 'audit-viewer.css', 'audit-render.js', 'fflate.min.js', 'audit-editor.js', 'audit-editor.css', 'audit-editor-draw.js']);

/*
 * The page asks for each file under its content hash (?v=), so the browser keeps it for good and a new
 * deploy is a new address. Asked for without one (the renderer and editor, imported on demand), a file
 * carries an ETag, so an unchanged one answers 304 instead of coming down again.
 */
export async function GET({ params, cookies, url, request }) {
	const main = allowed(cookies);
	const open = main || (STUDIO_ASSETS.has(params.name) && studioConfig().open) || (CREATOR_ASSETS.has(params.name) && !!(await creatorSession(cookies)));
	if (!open) return new Response('Not found', { status: 404 });
	const type = TYPES[params.name.split('.').pop()];
	if (EDITOR.test(params.name)) {
		/* The copy without notes carries the bundle's tag with -b on the end: asked again, it is the bundle's tag. */
		const asked = request.headers.get('if-none-match');
		const got = await editorBundle(params.name, main || !asked ? asked : asked.replace(/-b"$/, '"'));
		if (!got) return new Response('Not found', { status: 404 });
		const headers = { 'content-type': type, 'cache-control': 'private, no-cache', ...(got.etag ? { etag: main ? got.etag : got.etag.replace(/"?$/, '-b"') } : {}) };
		if (main || got.status === 304) return new Response(got.status === 304 ? null : got.body, { status: got.status, headers });
		/* Anyone else gets it without its build notes (its header and other block comments, which say where it came from). */
		const text = await new Response(got.body).text();
		return new Response(stripNotes(text, type === TYPES.css), { status: got.status, headers });
	}
	let body = ASSETS[params.name];
	if (!body) return new Response('Not found', { status: 404 });
	/* Anyone without the main password gets a style sheet without its notes, which are written for the team. */
	const bare = !main && type === TYPES.css;
	if (bare) body = body.replace(/\/\*[\s\S]*?\*\//g, '');
	const etag = `"${assetTag(params.name)}${bare ? '-b' : ''}"`;
	const pinned = url.searchParams.get('v') === assetTag(params.name);
	const headers = { 'content-type': type, etag, 'cache-control': pinned ? 'private, max-age=31536000, immutable' : 'private, no-cache' };
	if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
	return new Response(body, { headers });
}
