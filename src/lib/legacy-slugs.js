/**
 * The slugs of the old static articles in `static/legacy/blog/<slug>/`, for the
 * route matcher. The matcher runs in the browser on every navigation, so it
 * must not pull the pages themselves in: a lazy glob gives the paths without
 * loading the files.
 */
const pages = import.meta.glob('/static/legacy/blog/*/index.html', { query: '?raw', import: 'default' });

/**
 * Originals since rebuilt as posts in `src/posts/<slug>.md`: their address shows the post,
 * and the original page stays in `static/legacy`. (A draft that shares a slug with an original
 * does not take the address; only a slug listed here does.)
 */
export const REBUILT = new Set(['europe', 'xi']);

export const LEGACY_SLUGS = new Set(
	Object.keys(pages)
		.map((path) => path.split('/').at(-2) ?? '')
		.filter((slug) => !REBUILT.has(slug))
);
