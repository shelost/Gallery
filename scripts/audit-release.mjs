// Records a release of the Ovid engine on the audit page's Changelog (audit/_changelog.json in the private store).
//
//   node --env-file=.env.blob scripts/audit-release.mjs --version 0.0.4 --title "Readable covers" --name "Master Plan" \
//     --summary "What changed, in plain words." --change "One change" --change "Another" \
//     --numbers "Logic 0.72 → 0.88" --before handle/jobId --after handle/jobId [--at ISO]
//     [--show handle/jobId[::note]]...                       a key creator's carousel on this version
//     [--show-files "handle|prompt|note|path,path,…"]...      one kept elsewhere in the store (the comparison page)
//
// A release with the same version is replaced, so a release can be rewritten (say, once its "after" run is in).
// Before and after are two runs of the same prompt; their slides are read from the store, so nothing is uploaded
// here but the JSON. The Jobs page tags each job with the newest release out before it started.
import { get, list, put } from '@vercel/blob';

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is not set');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const all = (name) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const version = opt('version');
if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error('--version must look like 0.0.4');

async function prompt(handle, id) {
	const got = await get(`audit/${handle}/gens/${id}/run.json`, { access: 'private', token }).catch(() => null);
	return got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()).prompt : undefined;
}
async function show(ref) {
	const [path, note] = ref.split('::');
	const s = await side(path, note);
	return { ...s, prompt: await prompt(s.handle, s.id) };
}
function showFiles(spec) {
	const [handle, promptText, note, files] = spec.split('|');
	return { handle, prompt: promptText || undefined, note: note || undefined, files: files.split(',').map((f) => f.trim()).filter(Boolean) };
}
async function side(ref, note) {
	if (!ref) return undefined;
	const [handle, id] = ref.split('/');
	const { blobs } = await list({ prefix: `audit/${handle}/gens/${id}/slide-`, token, limit: 100 });
	const slides = blobs.map((b) => b.pathname.split('/').pop()).filter((f) => /^slide-\d+\.\w+$/.test(f)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)));
	if (!slides.length) throw new Error(`no slides in the store for ${ref}`);
	return { handle, id, slides, ...(note ? { note } : {}) };
}

const KEY = 'audit/_changelog.json';
const got = await get(KEY, { access: 'private', token, useCache: false }).catch(() => null);
const doc = got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : { releases: [] };
const release = {
	version,
	at: opt('at') || new Date().toISOString(),
	title: opt('title') || `v${version}`,
	...(opt('name') ? { name: opt('name') } : {}), // its two-word name, shown beside the number
	...(args.includes('--major') ? { major: true } : {}),
	summary: opt('summary') || '',
	changes: all('change'),
	...(opt('numbers') ? { numbers: opt('numbers') } : {}),
	before: await side(opt('before'), opt('before-note')),
	after: await side(opt('after'), opt('after-note')),
	shows: [...(await Promise.all(all('show').map(show))), ...all('show-files').map(showFiles)],
};
doc.releases = [...(doc.releases || []).filter((r) => r.version !== version), release].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
await put(KEY, JSON.stringify(doc, null, 1), { access: 'private', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
console.log(`v${version} recorded (${doc.releases.length} releases)`);
