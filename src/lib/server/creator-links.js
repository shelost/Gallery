import { createHash } from 'node:crypto';

/*
 * Creator links (creator-pages.js): each creator's page opens from /slides/<name>-<random>. Only a hash of that last
 * part is kept (access.json `link`), made by scripts/creator-access.mjs with this same function.
 */

/* A link's last part: their first name, a dash, then 22 or more random characters. */
export const LINK_RE = /^[a-z0-9]{1,24}-[\w-]{22,64}$/;
export const LINK_HASH = /^sha256\$[0-9a-f]{64}$/;
export const linkHash = (part) => `sha256$${createHash('sha256').update(`creator-link:${part}`).digest('hex')}`;

/**
 * What a session (the cookie's { k }) must still match to stay open, for creator `c` ({ hash, link }): a link's session
 * its link, a password's session the password, and nothing once passwords are off. Null: the session is over.
 */
export function sessionCredential(session, c, passwordsOn) {
	if (session?.k === 'link') return c?.link ?? null;
	return passwordsOn ? (c?.hash ?? null) : null;
}
