/*
 * Stanley's chat beside an open carousel, with a model behind it: the editor reads what it can itself and sends
 * the rest here as a plan request (the carousel, the recent turns, the creator's fonts and photos). This asks a
 * model through OpenRouter, on the server, and hands back its reply and editor actions, which the editor checks
 * and applies as one undoable change. The browser never sees the key.
 *
 * Settings, all in the server's environment:
 *   EDITOR_CHAT_AI=on       the switch. Anything else (or unset) is off, and the editor answers on its own.
 *   OPENROUTER_API_KEY      the key. Without it the switch stays off.
 *   EDITOR_CHAT_MODEL       an OpenRouter model id; DEFAULT_MODEL when unset.
 *   EDITOR_CHAT_ENDPOINT    an OpenAI-compatible chat completions URL in place of OpenRouter's (a local stand-in).
 *
 * The system prompt is the editor's own (it names the editor's actions), so it lives with the editor's bundle in
 * the private store (audit/_editor/chat-system.md), never in this public repo. Without it the switch stays off.
 * The model answers in plain JSON; the editor checks every action exactly before anything changes.
 */

export const DEFAULT_MODEL = 'anthropic/claude-sonnet-5.5';
const OPENROUTER = 'https://openrouter.ai/api/v1/chat/completions';
/* Most of a request the page may send, and of a reply a model may write. */
export const MAX_REQUEST_BYTES = 160_000;
const MAX_OUTPUT_TOKENS = 1200;
const TIMEOUT_MS = 45_000;

/** Whether the model is on, and which one, from the environment. */
export function chatSettings(env) {
	const model = String(env.EDITOR_CHAT_MODEL || '').trim() || DEFAULT_MODEL;
	return { on: String(env.EDITOR_CHAT_AI || '').trim().toLowerCase() === 'on' && !!env.OPENROUTER_API_KEY, model };
}

/** A plan request as the editor sends it, or a reason it isn't one. */
export function checkRequest(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) return 'not a request';
	const r = body.request;
	if (!r || typeof r !== 'object') return 'no request';
	if (typeof r.ask !== 'string' || !r.ask.trim() || r.ask.length > 2000) return 'no ask';
	if (!Array.isArray(r.slides) || !r.slides.length || r.slides.length > 30) return 'no slides';
	if (!Array.isArray(r.history) || r.history.length > 20) return 'bad history';
	return null;
}

/* The system prompt, read once every few minutes. */
let prompt = null;
let promptAt = 0;
export async function systemPrompt(read) {
	if (prompt && Date.now() - promptAt < 5 * 60_000) return prompt;
	const got = await read('chat-system.md').catch(() => null);
	prompt = got?.status === 200 ? (await new Response(got.body).text()).trim() || null : null;
	promptAt = Date.now();
	return prompt;
}

/** The model's JSON, read leniently: fenced or with words around it. Null when there is none. */
export function parseReply(content) {
	if (typeof content !== 'string') return null;
	const trimmed = content.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
	for (const text of [trimmed, trimmed.slice(trimmed.indexOf('{'), trimmed.lastIndexOf('}') + 1)]) {
		try {
			const v = JSON.parse(text);
			if (v && typeof v === 'object' && !Array.isArray(v)) return v;
		} catch {
			/* try the next */
		}
	}
	return null;
}

/**
 * Asks the model for one plan. `{ reply, question, actions, usage }`: the reply as the model wrote it (the
 * editor checks it whole before anything changes), and what it cost. Throws when the model can't be reached.
 */
export async function askModel({ request, env, system, fetch: send = fetch, signal }) {
	const { model } = chatSettings(env);
	const res = await send(env.EDITOR_CHAT_ENDPOINT || OPENROUTER, {
		method: 'POST',
		headers: {
			authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
			'content-type': 'application/json',
			'x-title': 'Carousel editor chat'
		},
		body: JSON.stringify({
			model,
			max_tokens: MAX_OUTPUT_TOKENS,
			temperature: 0.2,
			messages: [
				/* The prompt is the same on every message: cached, it costs a tenth. */
				{ role: 'system', content: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }] },
				{ role: 'user', content: JSON.stringify(request) }
			],
			usage: { include: true }
		}),
		signal: signal ?? AbortSignal.timeout(TIMEOUT_MS)
	});
	if (!res.ok) throw new Error(`model answered ${res.status}`);
	const data = await res.json();
	const content = data?.choices?.[0]?.message?.content;
	const reply = parseReply(Array.isArray(content) ? content.map((c) => c?.text ?? '').join('') : content);
	const u = data?.usage ?? {};
	const usage = {
		model: data?.model ?? model,
		input: u.prompt_tokens ?? null,
		cached: u.prompt_tokens_details?.cached_tokens ?? null,
		output: u.completion_tokens ?? null,
		cost: typeof u.cost === 'number' ? u.cost : null
	};
	/* An answer that isn't JSON goes back as nothing: the editor then changes nothing and asks again. */
	return { ...(reply ?? {}), usage };
}
