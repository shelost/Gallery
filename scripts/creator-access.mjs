// Creator pages' links and passwords (src/lib/server/creator-pages.js). Only each one's hash goes to the private store;
// the link or password itself is written to one file on this Mac (readable by its owner only) and printed nowhere.
//
//   bun --env-file=.env.development.local scripts/creator-access.mjs link <handle> --slug <name> [--out <file>]
//       Gives <handle> a new link, https://ahnheewon.com/slides/<name>-<24 random characters> (--slug: their first name,
//       a-z and 0-9). The old link, and every session it began, stop at once. Its line in --out (default
//       ~/Documents/creator-slides-links.txt) is replaced.
//   bun --env-file=… scripts/creator-access.mjs engine <handle> next|cloud   (next: the carousels they start go to the
//       cloud's current engine, x-ovid-engine: next; cloud: the cloud's own list decides, as before.)
//   bun --env-file=… scripts/creator-access.mjs passwords on|off   (off: creator passwords stop opening anything and the
//       sessions they began end, so each creator comes in by their link. The main password is never touched.)
//
//   bun --env-file=.env.development.local scripts/creator-access.mjs set <handle> --name "<their name>" [--out <file>]
//       Gives <handle> a new password (their handle, then 14 random characters), which also ends every session
//       signed in with their old one. Keeps their limit. Its line in the file is replaced.
//   bun --env-file=… scripts/creator-access.mjs limit <handle> <n>   (new carousels they may start; 0 stops them.
//       Unset, it is 50. /slides/internal/access changes it too.)
//   bun --env-file=… scripts/creator-access.mjs remove <handle>
//   bun --env-file=… scripts/creator-access.mjs list        (handles, names and settings; never passwords)
//
// Needs BLOB_READ_WRITE_TOKEN. Each file is copied to _creator-pages/backup/<file>-<time>.json before it is
// written, and written only if nobody wrote it meanwhile (its ETag).
import { randomBytes, scrypt } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import { LINK_RE, linkHash } from '../src/lib/server/creator-links.js';

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
	console.error('Set BLOB_READ_WRITE_TOKEN (run with --env-file).');
	process.exit(2);
}
const DIR = 'audit/_creator-pages';
const HANDLE = /^[\w.]{1,40}$/;
/* No look-alikes (0/O, 1/l/I), so a password can be read aloud or retyped. */
const ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomPart(n) {
	let out = '';
	while (out.length < n) {
		for (const b of randomBytes(32)) {
			if (b < 256 - (256 % ALPHABET.length)) out += ALPHABET[b % ALPHABET.length];
			if (out.length === n) break;
		}
	}
	return out;
}
async function hashPassword(password) {
	const salt = randomBytes(16);
	const key = await promisify(scrypt)(password, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
	return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

/* Read a store file, change it, back it up and write it back if no one else wrote it meanwhile. */
async function update(name, edit) {
	for (let attempt = 0; attempt < 5; attempt++) {
		const got = await get(`${DIR}/${name}`, { access: 'private', token, useCache: false }).catch(() => null);
		const exists = got?.statusCode === 200;
		const text = exists ? await new Response(got.stream).text() : '{}';
		const value = JSON.parse(text);
		edit(value);
		if (exists) await put(`${DIR}/backup/${name.replace(/\.json$/, '')}-${Date.now()}.json`, text, { access: 'private', token, addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' });
		try {
			await put(`${DIR}/${name}`, JSON.stringify(value, null, 1), { access: 'private', token, addRandomSuffix: false, contentType: 'application/json', ...(exists ? { ifMatch: got.blob.etag.replace(/^W\//, '') } : { allowOverwrite: false }) });
			return value;
		} catch (e) {
			if (exists && !(e instanceof BlobPreconditionFailedError)) throw e;
		}
	}
	throw new Error(`${name} kept changing; try again`);
}

/* The passwords file: one line per creator (handle, name, password), owner-only; a creator's old line is replaced. */
function keepLine(file, handle, line) {
	const lines = existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter((l) => l && !l.startsWith(`${handle}\t`)) : [];
	writeFileSync(file, `${[...lines, line].join('\n')}\n`, { mode: 0o600 });
	chmodSync(file, 0o600);
}

const ORIGIN = 'https://ahnheewon.com';
const SLUG = /^[a-z0-9]{1,24}$/;

const [cmd, handle, ...rest] = process.argv.slice(2);
const flag = (name) => {
	const i = rest.indexOf(`--${name}`);
	return i >= 0 ? rest[i + 1] : undefined;
};
if (cmd !== 'list' && cmd !== 'passwords' && !HANDLE.test(handle ?? '')) {
	console.error('Usage: creator-access.mjs set|link|engine|limit|remove <handle> … | passwords on|off | list');
	process.exit(2);
}

if (cmd === 'set') {
	const password = `${handle}.${randomPart(14)}`;
	const hash = await hashPassword(password);
	const name = flag('name');
	const saved = await update('access.json', (all) => {
		all[handle] = { ...(all[handle] ?? {}), ...(name ? { name } : {}), hash };
	});
	const out = flag('out') ?? join(homedir(), 'Documents', 'slides-creator-passwords.txt');
	keepLine(out, handle, `${handle}\t${saved[handle].name ?? ''}\t${password}`);
	console.log(`${handle}: new password written to ${out}.`);
} else if (cmd === 'link') {
	const slug = flag('slug');
	if (!SLUG.test(slug ?? '')) throw new Error('link takes --slug <their first name, a-z and 0-9>');
	const part = `${slug}-${randomBytes(18).toString('base64url')}`;
	if (!LINK_RE.test(part)) throw new Error('made a link the site would not read');
	const saved = await update('access.json', (all) => {
		if (!all[handle]) throw new Error(`${handle} has no page`);
		all[handle].link = linkHash(part);
	});
	const out = flag('out') ?? join(homedir(), 'Documents', 'creator-slides-links.txt');
	keepLine(out, handle, `${handle}\t${saved[handle].name ?? ''}\t${ORIGIN}/slides/${part}`);
	console.log(`${handle}: new link written to ${out}.`);
} else if (cmd === 'engine') {
	const engine = rest[0];
	if (engine !== 'next' && engine !== 'cloud') throw new Error('engine takes next or cloud');
	await update('access.json', (all) => {
		if (!all[handle]) throw new Error(`${handle} has no page`);
		if (engine === 'next') all[handle].engine = 'next';
		else delete all[handle].engine;
	});
	console.log(`${handle}: ${engine === 'next' ? "carousels they start go to the cloud's current engine" : "the cloud's own list picks the engine"}.`);
} else if (cmd === 'passwords') {
	const to = handle;
	if (to !== 'on' && to !== 'off') throw new Error('passwords takes on or off');
	await update('settings.json', (s) => {
		if (to === 'off') s.passwords = 'off';
		else delete s.passwords;
	});
	console.log(`Creator passwords ${to}.`);
} else if (cmd === 'limit') {
	const n = Number(rest[0]);
	if (!Number.isInteger(n) || n < 0 || n > 1000) throw new Error('limit takes a whole number from 0 to 1000');
	await update('access.json', (all) => {
		if (!all[handle]) throw new Error(`${handle} has no page`);
		all[handle].limit = n;
	});
	console.log(`${handle}: may start ${n} new carousels.`);
} else if (cmd === 'remove') {
	await update('access.json', (all) => void delete all[handle]);
	console.log(`${handle}: page closed. Its line in the passwords file no longer opens anything.`);
} else if (cmd === 'list') {
	const got = await get(`${DIR}/access.json`, { access: 'private', token, useCache: false }).catch(() => null);
	const all = got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : {};
	for (const [h, c] of Object.entries(all))
		console.log(`${h}\t${c.name ?? ''}\tlimit ${Number.isInteger(c.limit) ? c.limit : '50 (default)'}\t${c.link ? 'link' : 'no link'}\t${c.hash ? 'password' : 'no password'}${c.engine ? `\tengine ${c.engine}` : ''}`);
} else {
	console.error(`Unknown command ${cmd}`);
	process.exit(2);
}
