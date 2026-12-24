/* The editor chat's page-side answers (cxRewrite, src/lib/audit/js/audit-chat.js), for the editor bundle now live,
   which hands it every ask it can't read as a style change. Written before it, one test per way it could fail:
   - a reply names the machinery behind it ("engine", "deployed", "model"), as "Hello" once got;
   - a greeting, a thank-you or a question changes the words on a slide;
   - "change the top text to …" rewrites the bottom caption, or a caption on another slide;
   - a rewording sends empty words, which would clear a caption;
   - an ask it can't do comes back with no reply at all, so the chat shows nothing;
   - a style ask the editor has already done ("change the colour to blue") is read as new words, and the caption
     ends up saying "blue" (the editor hands every ask on, style ones included);
   - an apostrophe inside quoted words cuts them short ("It's done" → "s done");
   - its replies send people to wording the editor reads as a move ("change the top text to …" stacks the
     captions at the top). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = {};
vm.runInNewContext(readFileSync(new URL('../src/lib/audit/js/audit-chat.js', import.meta.url), 'utf8'), ctx);
const { cxRewrite } = ctx;

const cap = (id, text, y) => ({ id, text, transform: { x: 0, y, scale: 1, rotation: 0 } });
const draft = {
	selectedSlideIndex: 2,
	slides: [
		{ textItems: [cap('a', 'Most people quit one post too early.', -170)] },
		{ textItems: [cap('b', 'I posted 200 times.', 170)] },
		{ textItems: [cap('c-low', 'It was just next.', 180), cap('c-top', 'The 201st was not better.', -180)] },
	],
};
const deck = draft.slides.map((s, slide) => ({ slide, items: s.textItems.map(({ id, text }) => ({ id, text })) }));
const ask = (text, extra = {}) => cxRewrite({ deck, slide: 2, itemId: null, selection: null, ask: text, history: [], ...extra }, draft);

const STYLE_ASKS = ["change the colour to 'red'", 'change the colour to blue', 'change the font to Inter', 'set the background to black', 'change the size to 120%', 'make the words bigger', 'change the box to white'];
const ASKS = [...STYLE_ASKS, 'Hello', 'hi there!', 'hey stanley', 'thanks', 'what can you do?', 'make it pop', 'make it a video', 'add some music', 'rearrange the text', 'pick a better photo', 'asdf', '', "change the top text to 'Start here'", 'make the bottom text say Keep going', "replace 'quit' with 'stop'"];

test('no reply names the machinery behind it', async () => {
	for (const text of ASKS) {
		const { reply } = await ask(text);
		assert.ok(reply && reply.trim(), `no reply to "${text}"`);
		assert.doesNotMatch(reply, /\b(engine|deploy(ed)?|model|llm|api|prompt)\b/i, `"${text}" → ${reply}`);
	}
});

test('greetings, thanks and questions change no words', async () => {
	for (const text of ['Hello', 'hi there!', 'hey stanley', 'thanks', 'what can you do?', 'make it pop', 'make it a video', 'asdf']) {
		assert.deepEqual([...(await ask(text)).edits], [], text);
	}
	assert.match((await ask('Hello')).reply, /^Hi/);
});

test('the top text is the caption highest on the open slide', async () => {
	const top = await ask("change the top text to 'Start here'");
	assert.deepEqual(JSON.parse(JSON.stringify(top.edits)), [{ slide: 2, itemId: 'c-top', text: 'Start here' }]);
	const bottom = await ask('make the bottom text say Keep going');
	assert.deepEqual(JSON.parse(JSON.stringify(bottom.edits)), [{ slide: 2, itemId: 'c-low', text: 'Keep going' }]);
	const selected = await ask('change it to "Yes."', { itemId: 'c-low' });
	assert.equal(selected.edits[0].itemId, 'c-low');
	const elsewhere = await ask("replace 'quit' with 'stop'");
	assert.deepEqual(JSON.parse(JSON.stringify(elsewhere.edits)), [{ slide: 0, itemId: 'a', text: 'Most people stop one post too early.' }]);
});

test('a rewording never sends empty words', async () => {
	for (const text of ["change the top text to ''", 'make the bottom text say', "replace 'quit' with ''"]) {
		for (const edit of (await ask(text)).edits) assert.ok(edit.text.trim(), `${text} → empty`);
	}
});

test('a style ask never becomes new words', async () => {
	for (const text of STYLE_ASKS) {
		for (const extra of [{}, { itemId: 'c-low' }]) assert.deepEqual([...(await ask(text, extra)).edits], [], `${text} ${JSON.stringify(extra)}`);
	}
});

test('quoted words keep their apostrophes, and replace ignores case', async () => {
	assert.equal((await ask("change it to 'It's done'", { itemId: 'c-low' })).edits[0].text, "It's done");
	assert.equal((await ask('change the top text to say Start here')).edits[0].text, 'Start here');
	assert.equal((await ask("replace 'Quit' with 'didn't stay'")).edits[0].text, "Most people didn't stay one post too early.");
});

test('no reply suggests a top or bottom wording', async () => {
	for (const text of ASKS) assert.doesNotMatch((await ask(text)).reply, /“[^”]*\b(top|bottom)\b[^”]*”/, text);
});

test('new words are taken as written, $ signs included', async () => {
	assert.equal((await ask("replace 'quit' with '$& more'")).edits[0].text, 'Most people $& more one post too early.');
});
