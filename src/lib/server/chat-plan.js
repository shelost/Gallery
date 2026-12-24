import { env } from '$env/dynamic/private';

/*
 * The editor chat's planner: an ask the editor can't read exactly ("make it pop", "rearrange the text") comes
 * here with the carousel as the editor sees it (every slide's captions and boxes in 1080-wide pixels, where the
 * faces are, the creator's photo ids) and goes back as a short reply plus editor actions, which the editor
 * checks before it runs them. The editor's own rules (words off faces, nothing tiny unless asked, photos only
 * from the creator's library) hold whatever comes back.
 *
 * Which model: CHAT_EDIT_MODEL. Unset or "off": no planner (the chat says what it can do instead). "mock":
 * a stand-in that asks back, for trying the wiring with no cost. Anything else: an OpenRouter model id, which
 * needs OPENROUTER_API_KEY; without the key the planner stays off.
 */
export function planConfig() {
	const model = String(env.CHAT_EDIT_MODEL || '').trim();
	if (!model || model === 'off') return { on: false };
	if (model === 'mock') return { on: true, model };
	return env.OPENROUTER_API_KEY ? { on: true, model } : { on: false };
}

const ACTIONS = `Actions (JSON objects with "type"). Slides are 0-based; lengths are slide pixels (1080 wide).
text.add {slide,text,place?:"top"|"middle"|"bottom",at?:{x,y}} · text.delete {slide,item} · text.reword {slide,item,text}
text.move {slide,item,dx,dy} · text.position {slide,item,x?,y?} · text.place {slide,item,to:"top"|"middle"|"bottom"|"left"|"right"|"center"}
text.align {slide,item,to:"left"|"center"|"right"} · text.resize {slide,item,scale?,size?,width?}
text.style {slide,item,look:{bold?,italic?,caps?,color?,boxColor?,backdrop?:"box"|"outline"|"none",font?}}
text.order {slide,items:[ids top to bottom]} · text.layer {slide,item,to:"front"|"back"}
photo.set {slide,photo:"p<n>"} · photo.frame {slide,zoom?,dx?,dy?,reset?}
slide.add {at?,text?,photo?} · slide.delete {slide} · slide.duplicate {slide} · slide.move {from,to} · slide.show {slide}
Add "exact": true only when the person named that very move.`;

const SYSTEM = `You edit an Instagram carousel for its creator through editor actions. Answer with JSON only:
{"reply": one short plain sentence saying what you changed, "actions": [...]}, or {"reply": a short question, "question": true} when the ask is unclear.
Keep the creator's words and voice; change words only when asked. Never put words over a face unless asked. Use only the photo ids given.
Never mention how you work. ${ACTIONS}`;

const MAX_REQUEST = 60_000;

/** One plan for one ask, or { error } with a status. The request is what the editor sent (`PlanRequest`). */
export async function planEdit(request, signal) {
	const cfg = planConfig();
	if (!cfg.on) return { status: 503, error: 'off' };
	if (!request || typeof request.ask !== 'string' || !Array.isArray(request.slides)) return { status: 400, error: 'bad-request' };
	const body = JSON.stringify(request);
	if (body.length > MAX_REQUEST) return { status: 413, error: 'too-long' };
	if (cfg.model === 'mock') return { plan: { reply: 'What would you like changed: the words, where they sit, the photo, or the slides?', question: true } };
	const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
		method: 'POST',
		signal,
		headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' },
		body: JSON.stringify({
			model: cfg.model,
			temperature: 0.2,
			max_tokens: 1200,
			response_format: { type: 'json_object' },
			messages: [
				{ role: 'system', content: SYSTEM },
				{ role: 'user', content: body },
			],
		}),
	}).catch(() => null);
	if (!res?.ok) return { status: 502, error: 'upstream' };
	const data = await res.json().catch(() => null);
	const text = data?.choices?.[0]?.message?.content || '';
	try {
		const plan = JSON.parse(String(text).replace(/^```(?:json)?\s*|\s*```$/g, ''));
		if (typeof plan?.reply !== 'string') return { status: 502, error: 'shape' };
		return { plan: { reply: plan.reply.slice(0, 280), actions: Array.isArray(plan.actions) ? plan.actions.slice(0, 40) : [], question: !!plan.question } };
	} catch {
		return { status: 502, error: 'shape' };
	}
}
