/* The server side of the editor chat's model (src/lib/server/editor-chat.js), with a stand-in for OpenRouter: no
   network, nothing paid. Written before it, one test per way it could fail:
   - the switch reads as on when it is off, unset, or set with no key (a paid call nobody approved);
   - the model setting is ignored, or an empty one sends no model at all;
   - the key reaches anything but the model's own address, or is missing from it;
   - a reply wrapped in a code fence or a sentence is lost, and the editor asks again for no reason;
   - a reply that isn't JSON at all is passed on as if it were (the editor must get nothing to apply);
   - what a message cost is lost, so the price per message can't be checked;
   - an oversized or malformed request reaches the model;
   - the page's own answers, with the model off, still say "I can't do that one here yet" to "helo". */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { askModel, chatSettings, checkRequest, DEFAULT_MODEL, parseReply, systemPrompt } from '../src/lib/server/editor-chat.js';

const KEY = 'sk-or-test-not-a-real-key';
const request = { ask: 'move the top text left', history: [], slides: [{ index: 0, captions: [] }], photos: [], fonts: [] };

/** A stand-in OpenRouter: answers with `content`, and keeps what it was sent. */
function standIn(content, usage = { prompt_tokens: 3000, completion_tokens: 120, prompt_tokens_details: { cached_tokens: 1400 }, cost: 0.00702 }) {
	const sent = [];
	const fetch = async (url, init) => {
		sent.push({ url, init, body: JSON.parse(init.body) });
		return new Response(JSON.stringify({ model: 'anthropic/claude-sonnet-5.5', choices: [{ message: { content } }], usage }), { status: 200 });
	};
	return { sent, fetch };
}

test('the switch is on only when set to on and there is a key', () => {
	assert.equal(chatSettings({}).on, false);
	assert.equal(chatSettings({ EDITOR_CHAT_AI: 'on' }).on, false);
	assert.equal(chatSettings({ EDITOR_CHAT_AI: 'off', OPENROUTER_API_KEY: KEY }).on, false);
	assert.equal(chatSettings({ EDITOR_CHAT_AI: 'true', OPENROUTER_API_KEY: KEY }).on, false);
	assert.equal(chatSettings({ EDITOR_CHAT_AI: ' On ', OPENROUTER_API_KEY: KEY }).on, true);
});

test('the model is a setting, Claude Sonnet 5.5 by default', async () => {
	assert.equal(DEFAULT_MODEL, 'anthropic/claude-sonnet-5.5');
	assert.equal(chatSettings({ EDITOR_CHAT_MODEL: '  ' }).model, DEFAULT_MODEL);
	const a = standIn('{"reply":"Done.","question":false,"actions":[]}');
	await askModel({ request, env: { OPENROUTER_API_KEY: KEY }, system: 'prompt', fetch: a.fetch });
	assert.equal(a.sent[0].body.model, DEFAULT_MODEL);
	const b = standIn('{"reply":"Done.","question":false,"actions":[]}');
	await askModel({ request, env: { OPENROUTER_API_KEY: KEY, EDITOR_CHAT_MODEL: 'anthropic/claude-haiku-5.5' }, system: 'prompt', fetch: b.fetch });
	assert.equal(b.sent[0].body.model, 'anthropic/claude-haiku-5.5');
});

test('the key goes only to the model, in its header, and the request goes as the editor sent it', async () => {
	const m = standIn('{"reply":"Done.","question":false,"actions":[]}');
	await askModel({ request, env: { OPENROUTER_API_KEY: KEY }, system: 'the prompt', fetch: m.fetch });
	assert.equal(m.sent[0].url, 'https://openrouter.ai/api/v1/chat/completions');
	assert.equal(m.sent[0].init.headers.authorization, `Bearer ${KEY}`);
	assert.ok(!m.sent[0].init.body.includes(KEY));
	assert.equal(m.sent[0].body.messages[0].content[0].text, 'the prompt');
	assert.deepEqual(JSON.parse(m.sent[0].body.messages[1].content), request);
	assert.equal(m.sent[0].body.usage.include, true);
	const local = standIn('{"reply":"Done.","question":false,"actions":[]}');
	await askModel({ request, env: { OPENROUTER_API_KEY: KEY, EDITOR_CHAT_ENDPOINT: 'http://127.0.0.1:5999/v1/chat/completions' }, system: 'p', fetch: local.fetch });
	assert.equal(local.sent[0].url, 'http://127.0.0.1:5999/v1/chat/completions');
});

test('a reply in a code fence or a sentence is still read', () => {
	const plan = { reply: 'Moved it.', question: false, actions: [{ type: 'text.move', slide: 0, item: 'a', dx: -20, dy: 0 }] };
	assert.deepEqual(parseReply('```json\n' + JSON.stringify(plan) + '\n```'), plan);
	assert.deepEqual(parseReply('Here you go: ' + JSON.stringify(plan) + ' Anything else?'), plan);
});

test('a reply that is not JSON reaches the editor as nothing to apply', async () => {
	const m = standIn('Sure! I moved the text left for you.');
	const out = await askModel({ request, env: { OPENROUTER_API_KEY: KEY }, system: 'p', fetch: m.fetch });
	assert.equal(out.reply, undefined);
	assert.equal(out.actions, undefined);
	assert.equal(parseReply('[1,2]'), null);
	assert.equal(parseReply(null), null);
});

test('what a message cost comes back with it', async () => {
	const m = standIn('{"reply":"Hi!","question":false,"actions":[]}');
	const out = await askModel({ request, env: { OPENROUTER_API_KEY: KEY }, system: 'p', fetch: m.fetch });
	assert.deepEqual(out.usage, { model: 'anthropic/claude-sonnet-5.5', input: 3000, cached: 1400, output: 120, cost: 0.00702 });
});

test('a model that fails is an error, not an empty answer', async () => {
	const fetch = async () => new Response('rate limited', { status: 429 });
	await assert.rejects(askModel({ request, env: { OPENROUTER_API_KEY: KEY }, system: 'p', fetch }), /429/);
});

test('only a real plan request is sent on', () => {
	assert.equal(checkRequest({ request }), null);
	assert.ok(checkRequest(null));
	assert.ok(checkRequest({ request: { ...request, ask: '' } }));
	assert.ok(checkRequest({ request: { ...request, ask: 'x'.repeat(2001) } }));
	assert.ok(checkRequest({ request: { ...request, slides: [] } }));
	assert.ok(checkRequest({ request: { ...request, history: Array(21).fill({ role: 'user', text: 'x' }) } }));
});

test('without its prompt in the store, there is no prompt', async () => {
	assert.equal(await systemPrompt(async () => null), null);
});

/* The page's own answers, with the model off (audit-chat.js). */
const ctx = { fetch: async () => new Response('{}') };
vm.runInNewContext(readFileSync(new URL('../src/lib/audit/js/audit-chat.js', import.meta.url), 'utf8'), ctx);
const { cxRewrite } = ctx;
const draft = { selectedSlideIndex: 0, slides: [{ textItems: [{ id: 'a', text: 'Most people quit.', transform: { x: 0, y: 0, scale: 1, rotation: 0 } }] }] };
const ask = (text) => cxRewrite({ deck: [{ slide: 0, items: [{ id: 'a', text: 'Most people quit.' }] }], slide: 0, itemId: null, selection: null, ask: text, history: [] }, draft);

test('with the model off, a greeting with a typo is friendly and says smarter edits are coming', async () => {
	for (const text of ['helo', 'hii', 'heyy', 'hello', 'hey there']) {
		const { reply, edits } = await ask(text);
		assert.match(reply, /^Hi!/, text);
		assert.match(reply, /coming soon/, text);
		assert.deepEqual([...edits], [], text);
	}
	assert.match((await ask('how are you')).reply, /^Doing well/);
});

test('with the model off, a slip of the keys is "didn\'t catch that", not "can\'t do that"', async () => {
	for (const text of ['thiet3t', 'sdfgh', 'qq']) {
		const { reply, edits } = await ask(text);
		assert.match(reply, /didn't catch that/, text);
		assert.doesNotMatch(reply, /can't do that/, text);
		assert.deepEqual([...edits], [], text);
	}
});
