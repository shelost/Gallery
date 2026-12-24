import { LEGACY_SLUGS } from '$lib/legacy-slugs.js';

/** @param {string} param */
export function match(param) {
	return LEGACY_SLUGS.has(param);
}
