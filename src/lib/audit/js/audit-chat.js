/*
 * Stanley's chat beside an open carousel, the part this page answers. The editor reads style asks itself
 * (bigger, more padding, a white box) and hands everything else here as a wording ask (`rewrite`). With no
 * writer behind the page yet, this answers what it can in the page: hello, thanks and help get a reply, an
 * exact rewording ("change the top text to …", "make it say …", "replace 'a' with 'b'") is done, and anything
 * else gets one line on what the chat can do. Nothing here leaves the page.
 *
 * `cxRewrite(request, draft)`: `request` is the editor's (deck, slide, itemId, selection, ask, history);
 * `draft` the carousel as open, for where each caption sits. Answers `{ reply, edits }`.
 */
const CX_CHAT = {
  hello: "Hi! Tell me what to change: the words, how they look, or where they sit.",
  thanks: "Anytime. Tell me if you want anything else changed.",
  help: "I can make the words bigger or smaller, move them up or down, change their colour, box or font, and change what they say: try “change the top text to …”.",
  cant: "I can't do that one here yet. Try “make the words bigger”, “move the text up”, or “change the top text to …”.",
  video: "I can't make it a video here. I can change the words and how they look.",
  sound: "I can't add sound to a carousel. I can change the words and how they look.",
  which: "Which words: the top text or the bottom text? You can also select them first.",
  what: "What should the new words say? Put them in quotes, like “change the top text to 'Start here'”.",
};

/* The words an ask gives, in quotes or after "to" / "say(s)"; trailing punctuation the person didn't quote is kept. */
function cxNewWords(raw) {
  const quoted = raw.match(/["“'‘]([^"”'’]*)["”'’]\s*\.?\s*$/);
  if (quoted) return quoted[1].trim();
  const after = raw.match(/\b(?:to|say|says|read|reads)\s*:?\s+(.+)$/i);
  return after ? after[1].trim() : "";
}

/* The caption an ask points at on `slide`: the selected one, the top or bottom one, the only one. */
function cxPick(text, request, draft) {
  const items = (draft?.slides?.[request.slide]?.textItems || []).filter((it) => String(it.text || "").trim());
  const byY = [...items].sort((a, b) => (a.transform?.y ?? 0) - (b.transform?.y ?? 0));
  if (/\b(top|first|upper|title|headline|heading)\b/.test(text)) return byY[0] || null;
  if (/\b(bottom|last|lower|second)\b/.test(text)) return byY[byY.length - 1] || null;
  if (request.itemId) return items.find((it) => it.id === request.itemId) || null;
  return items.length === 1 ? items[0] : undefined;
}

function cxRewrite(request, draft) {
  const raw = String(request?.ask || "").trim();
  const text = raw.toLowerCase().replace(/[!?.]+$/, "").trim();
  const reply = (line, edits = []) => Promise.resolve({ reply: line, edits });
  if (!text) return reply(CX_CHAT.help);
  if (/^(hi|hello|hey|hiya|yo|good (morning|afternoon|evening))\b/.test(text)) return reply(CX_CHAT.hello);
  if (/^(thanks|thank you|thx|ty|great|perfect|nice|love it|cool)\b/.test(text)) return reply(CX_CHAT.thanks);
  if (/^(help|what can you do|how does this work|what do you do)\b/.test(text)) return reply(CX_CHAT.help);
  if (/\b(video|reel|animate|animation|gif)\b/.test(text)) return reply(CX_CHAT.video);
  if (/\b(music|sound|audio|song|voice ?over)\b/.test(text)) return reply(CX_CHAT.sound);

  /* replace 'a' with 'b': on the slide asked about first, else the first slide that has it. */
  const swap = raw.match(/\breplace\s+["“'‘](.+?)["”'’]\s+with\s+["“'‘](.*?)["”'’]/i);
  if (swap) {
    const [, from, to] = swap;
    if (!to.trim()) return reply(CX_CHAT.what);
    const order = [request.slide, ...(request.deck || []).map((s) => s.slide).filter((s) => s !== request.slide)];
    for (const slide of order) {
      const item = (request.deck || []).find((s) => s.slide === slide)?.items.find((it) => it.text.includes(from));
      if (item) return reply(`Slide ${slide + 1} now says “${item.text.split(from).join(to)}”.`, [{ slide, itemId: item.id, text: item.text.split(from).join(to) }]);
    }
    return reply(`I couldn't find “${from}” on any slide.`);
  }

  /* change … to …, make … say …, it should say … */
  if (/^(change|make|set|rewrite|reword|edit)\b.*\b(to|say|says|read|reads)\b|\bshould (say|read)\b/.test(text)) {
    const words = cxNewWords(raw);
    if (!words) return reply(CX_CHAT.what);
    const item = cxPick(text, request, draft);
    if (item === undefined) return reply(CX_CHAT.which);
    if (!item) return reply(`Slide ${request.slide + 1} has no words to change yet.`);
    return reply(`Slide ${request.slide + 1} now says “${words}”.`, [{ slide: request.slide, itemId: item.id, text: words }]);
  }
  return reply(CX_CHAT.cant);
}
