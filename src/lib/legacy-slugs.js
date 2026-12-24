/**
 * The slugs of the old static articles in `static/legacy/blog/<slug>/`, for the
 * route matcher. The matcher runs in the browser on every navigation, so it
 * must not pull the pages themselves in: a lazy glob gives the paths without
 * loading the files.
 */
const pages = import.meta.glob('/static/legacy/blog/*/index.html', { query: '?raw', import: 'default' });

export const LEGACY_SLUGS = new Set(Object.keys(pages).map((path) => path.split('/').at(-2) ?? ''));
