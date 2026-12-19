import { createHash } from 'node:crypto';
import gsap from 'gsap/dist/gsap.min.js?raw';
import Flip from 'gsap/dist/Flip.min.js?raw';
import ScrollTrigger from 'gsap/dist/ScrollTrigger.min.js?raw';
import ScrollToPlugin from 'gsap/dist/ScrollToPlugin.min.js?raw';

/* The audit page's scripts and styles (src/lib/audit/js), and GSAP from the site's own dependency, not a CDN. */
const own = import.meta.glob('/src/lib/audit/js/*.{js,css}', { query: '?raw', import: 'default', eager: true });
export const ASSETS = {
	'gsap.min.js': gsap,
	'Flip.min.js': Flip,
	'ScrollTrigger.min.js': ScrollTrigger,
	'ScrollToPlugin.min.js': ScrollToPlugin,
	...Object.fromEntries(Object.entries(own).map(([path, body]) => [path.split('/').pop(), body]))
};

const tags = {};
/** A short content hash of one asset, for its ?v= and its ETag. */
export const assetTag = (name) => (tags[name] ??= ASSETS[name] == null ? '' : createHash('sha256').update(ASSETS[name]).digest('hex').slice(0, 12));

/** The page with each of its own /audit/js/ files pinned to its hash, and each script deferred. */
export function pinAssets(html) {
	return html
		.replace(/(["'])\/audit\/js\/([\w.-]+\.(?:js|css))\1/g, (m, q, name) => (ASSETS[name] == null ? m : `${q}/audit/js/${name}?v=${assetTag(name)}${q}`))
		.replace(/<script src=/g, '<script defer src=');
}
