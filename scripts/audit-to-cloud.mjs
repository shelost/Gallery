// node --env-file=.env.blob scripts/audit-to-cloud.mjs : copy the page's notes from Blob to the cloud engine.
// Grades, job removals and feedback, and the Mac's finished-run list; after this the server keeps
// _jobs.json and _grades.json in step on every change (mirrorToCloud in src/lib/server/audit.js).
import { get } from '@vercel/blob';
const { BLOB_READ_WRITE_TOKEN: token, AUDIT_WORKER_URL: url, AUDIT_WORKER_TOKEN: key } = process.env;
if (!token || !url || !key) throw new Error('needs BLOB_READ_WRITE_TOKEN, AUDIT_WORKER_URL and AUDIT_WORKER_TOKEN');
for (const name of ['_jobs.json', '_grades.json', '_gens/state.json']) {
	const got = await get(`audit/${name}`, { access: 'private', token, useCache: false }).catch(() => null);
	if (got?.statusCode !== 200) {
		console.log(name, 'not in Blob');
		continue;
	}
	const body = await new Response(got.stream).text();
	const res = await fetch(`${url.replace(/\/$/, '')}/files/${name}`, { method: 'PUT', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body });
	console.log(name, res.ok ? `copied (${body.length} bytes)` : `failed ${res.status}`);
}
