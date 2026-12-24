import { json } from '@sveltejs/kit';
import { allowed } from '$lib/server/audit.js';
import { planConfig, planEdit } from '$lib/server/chat-plan.js';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const signedOut = () => json({ reason: 'signed-out' }, { status: 401, headers: NO_STORE });

/* The editor chat's planner, behind the site password only: creators' own sessions never reach it. */
/** { on }: whether the planner is set up, so the page gives the editor a `plan` only then. */
export function GET({ cookies }) {
	if (!allowed(cookies)) return signedOut();
	return json({ on: planConfig().on }, { headers: NO_STORE });
}

/** A `PlanRequest` from the editor → a `PlanReply` ({ reply, actions?, question? }), or { reason } with 4xx/5xx. */
export async function POST({ request, cookies, url }) {
	if (!allowed(cookies)) return signedOut();
	if (request.headers.get('origin') && request.headers.get('origin') !== url.origin) return json({ reason: 'cross-site' }, { status: 403, headers: NO_STORE });
	const body = await request.json().catch(() => null);
	const got = await planEdit(body, request.signal);
	if (got.plan) return json(got.plan, { headers: NO_STORE });
	return json({ reason: got.error }, { status: got.status, headers: NO_STORE });
}
