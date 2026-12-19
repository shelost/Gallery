import { allowed, editorBundle } from '$lib/server/audit.js';
import gsap from 'gsap/dist/gsap.min.js?raw';
import Flip from 'gsap/dist/Flip.min.js?raw';
import ScrollTrigger from 'gsap/dist/ScrollTrigger.min.js?raw';
import ScrollToPlugin from 'gsap/dist/ScrollToPlugin.min.js?raw';

const files = import.meta.glob('/src/lib/audit/js/*.{js,css}', { query: '?raw', import: 'default', eager: true });
/* GSAP comes from the site's own dependency, not a CDN, so the page moves the same way the version in package.json does. */
const VENDOR = { 'gsap.min.js': gsap, 'Flip.min.js': Flip, 'ScrollTrigger.min.js': ScrollTrigger, 'ScrollToPlugin.min.js': ScrollToPlugin };
const TYPES = { js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };

/* The action box's bundle is Stan's code, so it comes from the private store, not from this repo. */
const EDITOR = /^audit-editor\.(js|css)$/;

export async function GET({ params, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const vendor = VENDOR[params.name];
	const body = vendor ?? (EDITOR.test(params.name) ? await editorBundle(params.name) : files[`/src/lib/audit/js/${params.name}`]);
	if (!body) return new Response('Not found', { status: 404 });
	return new Response(body, { headers: { 'content-type': TYPES[params.name.split('.').pop()], 'cache-control': vendor ? 'private, max-age=86400' : 'private, no-cache' } });
}
