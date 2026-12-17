import { json } from '@sveltejs/kit';
import { allowed, readGrades, writeGrades } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

/** Every grade so far. */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	return json(await readGrades(), { headers: NO_STORE });
}

/** One carousel's grade (1 to 5, or null to clear it) and note. */
export async function POST({ request, cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { key, grade, note } = await request.json().catch(() => ({}));
	if (typeof key !== 'string' || !/^[\w.-]+\/[\w-]+$/.test(key)) return new Response('Bad key', { status: 400 });
	if (grade !== null && !(Number.isInteger(grade) && grade >= 1 && grade <= 5)) return new Response('Bad grade', { status: 400 });
	const grades = await readGrades();
	const text = typeof note === 'string' ? note.slice(0, 4000).trim() : '';
	if (grade === null && !text) delete grades[key];
	else grades[key] = { grade, note: text, at: new Date().toISOString() };
	await writeGrades(grades);
	return json(grades[key] ?? null, { headers: NO_STORE });
}
