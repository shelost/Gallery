// Creator pages' passwords (src/lib/server/creator-pages.js), in the private store. Prints no password: Heewon reads and
// copies them on /carousel/access, signed in with the main password.
//
//   bun --env-file=.env.development.local scripts/creator-access.mjs set <handle> --name "<their name>"
//       Gives <handle> a new password (their handle, then 14 random characters), which also ends every session
//       signed in with their old one. Keeps their newCarousels setting.
//   bun --env-file=… scripts/creator-access.mjs new-carousels <handle> on|off
//   bun --env-file=… scripts/creator-access.mjs remove <handle>
//   bun --env-file=… scripts/creator-access.mjs list        (handles, names and settings; never passwords)
//
// Needs BLOB_READ_WRITE_TOKEN. Each file is copied to _creator-pages/backup/<file>-<time>.json before it is
// written, and written only if nobody wrote it meanwhile (its ETag).
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';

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
			await put(`${DIR}/${name}`, JSON.stringify(value, null, 1), { access: 'private', token, addRandomSuffix: false, contentType: 'application/json', ...(exists ? { ifMatch: got.blob.etag } : { allowOverwrite: false }) });
			return value;
		} catch (e) {
			if (exists && !(e instanceof BlobPreconditionFailedError)) throw e;
		}
	}
	throw new Error(`${name} kept changing; try again`);
}

const [cmd, handle, ...rest] = process.argv.slice(2);
const flag = (name) => {
	const i = rest.indexOf(`--${name}`);
	return i >= 0 ? rest[i + 1] : undefined;
};
if (cmd !== 'list' && !HANDLE.test(handle ?? '')) {
	console.error('Usage: creator-access.mjs set|new-carousels|remove <handle> … | list');
	process.exit(2);
}

if (cmd === 'set') {
	const password = `${handle}.${randomPart(14)}`;
	const hash = await hashPassword(password);
	const name = flag('name');
	await update('access.json', (all) => {
		all[handle] = { ...(all[handle] ?? {}), ...(name ? { name } : {}), hash, newCarousels: all[handle]?.newCarousels === true };
	});
	await update('passwords.json', (all) => {
		all[handle] = password;
	});
	console.log(`${handle}: new password kept. Copy it from /carousel/access.`);
} else if (cmd === 'new-carousels') {
	const on = rest[0] === 'on';
	if (!['on', 'off'].includes(rest[0])) throw new Error('new-carousels takes on or off');
	await update('access.json', (all) => {
		if (!all[handle]) throw new Error(`${handle} has no page`);
		all[handle].newCarousels = on;
	});
	console.log(`${handle}: new carousels ${on ? 'on' : 'off'}.`);
} else if (cmd === 'remove') {
	await update('access.json', (all) => void delete all[handle]);
	await update('passwords.json', (all) => void delete all[handle]);
	console.log(`${handle}: page closed, password forgotten.`);
} else if (cmd === 'list') {
	const got = await get(`${DIR}/access.json`, { access: 'private', token, useCache: false }).catch(() => null);
	const all = got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : {};
	for (const [h, c] of Object.entries(all)) console.log(`${h}\t${c.name ?? ''}\tnew carousels ${c.newCarousels === true ? 'on' : 'off'}`);
} else {
	console.error(`Unknown command ${cmd}`);
	process.exit(2);
}
