import { json } from '@sveltejs/kit';
import { addCarouselJob, addToQueue, allowed, cloudReady, engineOf, inProgress, readCloudQueue, readQueue, readRunner, visitorOf } from '$lib/server/audit.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const DAY = 864e5;

/*
 * Every request of the last day: the cloud's (when it is set up) and the Mac sandbox's, newest
 * first. The runner is the cloud's while it answers, else the Mac's; `cloud` carries the day's spend.
 * `cloudDown` says the cloud's board didn't answer (its last answer, if any, is what's shown), so the
 * page asks less often until it does.
 */
export async function GET({ cookies }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const [items, runner, cloud] = await Promise.all([readQueue(), readRunner(), readCloudQueue()]);
	const mac = items.filter((i) => i.status !== 'done' || Date.now() - Date.parse(i.endedAt || i.at) < DAY);
	const all = [...(cloud?.items ?? []), ...mac].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
	return json(
		{
			items: all,
			runner: cloud?.runner ?? (runner?.at ? runner : null),
			mac: runner?.at ? runner : null,
			cloud: cloud ? { spentToday: cloud.spentToday, capUsd: cloud.capUsd } : null,
			cloudDown: cloudReady() && (!cloud || cloud.stale === true)
		},
		{ headers: NO_STORE }
	);
}

/*
 * Ask for a carousel: { handle, prompt, engine?, series? }. It goes to the cloud when that is set up, unless
 * `engine: 'mac'` asks for the Mac sandbox (its batches keep going through the Blob queue), or Stanley's engine
 * writes it: `engine: 'stanley'`, or no engine given and _stanley/settings.json names Stanley (audit.js engineOf;
 * off, and Ovid, unless Stanley is configured). A refusal comes back as 429 { reason }: the cloud's 'daily-cap',
 * 'visitor-busy', 'visitor-hourly', 'queue-full', or Stanley's own reason; a creator whose profile isn't built yet
 * as 409 { reason: 'in-progress' }.
 */
export async function POST({ request, cookies, getClientAddress }) {
	if (!allowed(cookies)) return new Response('Not found', { status: 404 });
	const { handle, prompt, engine, series } = await request.json().catch(() => ({}));
	if (typeof handle !== 'string' || !/^[\w.]{1,40}$/.test(handle)) return new Response('Bad handle', { status: 400 });
	/* A creator whose profile isn't built yet gets no carousel, from the cloud or the Mac. */
	if (await inProgress(handle)) return json({ reason: 'in-progress' }, { status: 409, headers: NO_STORE });
	const text = typeof prompt === 'string' ? prompt.trim().slice(0, 600) : '';
	if (!text) return new Response('Empty prompt', { status: 400 });
	const asked = typeof engine === 'string' ? engine : null;
	const stanley = asked !== 'mac' && (await engineOf(handle, asked)) === 'stanley';
	if (!stanley && (asked === 'mac' || !cloudReady())) return json(await addToQueue(handle, text), { headers: NO_STORE });
	/* The series picked beside the prompt (an id from their series.json); none lets the engine pick. */
	const picked = typeof series === 'string' && /^[a-z0-9-]{1,40}$/.test(series) ? series : null;
	const got = await addCarouselJob(handle, text, visitorOf(getClientAddress()), { series: picked, engine: stanley ? 'stanley' : null });
	if (got.item) return json(got.item, { headers: NO_STORE });
	return json({ reason: got.reason }, { status: 429, headers: NO_STORE });
}
