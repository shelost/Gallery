/*
 * Stanley's chat beside an open carousel, the part this page answers. The editor reads exact asks itself and,
 * with the model on (`cxSmartOn`), sends the rest to this page's server (`cxPlan`, /audit/editor-chat), which
 * asks a model and hands back editor actions. With it off, the rest come here as a wording ask (`rewrite`),
 * answered in the page: hello, thanks and help get a reply, an exact rewording ("change the top text to …",
 * "make it say …", "replace 'a' with 'b'") is done, and anything else gets one line on what the chat can do.
 *
 * `cxRewrite(request, draft)`: `request` is the editor's (deck, slide, itemId, selection, ask, history);
 * `draft` the carousel as open, for where each caption sits. Answers `{ reply, edits }`.
 */
const CX_CHAT = {
  hello: "Hi! Smarter edits are coming soon. For now, tell me what to change: the words, how they look, or where they sit.",
  helloSmart: "Hi! Tell me what to change: the words, where they sit, the photo, or the slides.",
  howAreYou: "Doing well, thanks! Smarter edits are coming soon. For now I can change the words and how they look.",
  missed: "Sorry, I didn't catch that. Try “make the words bigger”, “a white box”, or “replace 'old words' with 'new words'”.",
  thanks: "Anytime. Tell me if you want anything else changed.",
  help: "I can make the words bigger or smaller, change their colour, box or font, and change what they say: select a caption and say “change it to 'new words'”, or “replace 'old words' with 'new words'”.",
  cant: "I can't do that one here yet. Try “make the words bigger”, “a white box”, or “replace 'old words' with 'new words'”.",
  video: "I can't make it a video here. I can change the words and how they look.",
  sound: "I can't add sound to a carousel. I can change the words and how they look.",
  which: "Which words? Select the caption first, then tell me the new words.",
  what: "What should the new words say? Put them in quotes, like “change it to 'Start here'”.",
  after: "Tell me if you want anything else changed.",
};

/* Asks about how words look, which the editor reads itself before handing the ask on: never new words. */
const CX_STYLE = /\b(colou?r|font|size|bigger|smaller|larger|background|box|padding|bold|italic|align|centre|center|left|right|up|down|top|bottom|middle|white|black|red|blue|green|yellow|pink|purple|orange|gr[ae]y|caps|outline|border|shadow|spacing|width|wider|narrower|corners?|rounded)\b/;

/*
 * The new words an ask gives: in double quotes, or in single quotes that open a word and close one (so "It's"
 * inside them stays whole), else after "say"/"read" when the rest names no style. Empty when it gives none.
 */
function cxNewWords(raw) {
  const quoted = raw.match(/["“]([^"”]*)["”]/) || raw.match(/(?:^|[\s(])['‘](.*?)['’](?=[\s.,!?)]|$)/);
  if (quoted) return quoted[1].trim();
  const said = raw.match(/\b(?:say|says|read|reads)\s*:?\s+(.+)$/i);
  if (!said) return "";
  const before = raw.slice(0, said.index).toLowerCase();
  return CX_STYLE.test(before.replace(/\b(top|bottom|first|last|second)\b/g, "")) ? "" : said[1].trim();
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
  /* Typed fast, a greeting is "helo", "hii" or "heyy". */
  if (/^(h+i+|h+e+l+o+|h+a+l+o+|h+e+y+a?|hiya|howdy|yo+|sup|what'?s up|good (morning|afternoon|evening)|morning)\b/.test(text)) return reply(CX_CHAT.hello);
  if (/^(how (are|r) (you|u)|how'?s it going|how are things|are you there|you there)\b/.test(text)) return reply(CX_CHAT.howAreYou);
  if (/^(thanks|thank you|thx|ty|great|perfect|nice|love it|cool)\b/.test(text)) return reply(CX_CHAT.thanks);
  if (/^(help|what can you do|how does this work|what do you do)\b/.test(text)) return reply(CX_CHAT.help);
  if (/\b(video|reel|animate|animation|gif)\b/.test(text)) return reply(CX_CHAT.video);
  if (/\b(music|sound|audio|song|voice ?over)\b/.test(text)) return reply(CX_CHAT.sound);

  /* replace 'a' with 'b': on the slide asked about first, else the first slide that has it; any case. */
  const swap = raw.match(/\breplace\s+["“'‘](.+?)["”'’]\s+with\s+(?:["“]([^"”]*)["”]|['‘](.*?)['’](?=[\s.,!?)]|$))/i);
  if (swap) {
    const from = swap[1];
    const to = (swap[2] ?? swap[3] ?? "").trim();
    if (!to) return reply(CX_CHAT.what);
    const find = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const order = [request.slide, ...(request.deck || []).map((s) => s.slide).filter((s) => s !== request.slide)];
    for (const slide of order) {
      const item = (request.deck || []).find((s) => s.slide === slide)?.items.find((it) => it.text.toLowerCase().includes(from.toLowerCase()));
      if (item) {
        const text = item.text.replace(find, () => to);
        return reply(`Slide ${slide + 1} now says “${text}”${/[.!?]$/.test(text) ? "" : "."}`, [{ slide, itemId: item.id, text }]);
      }
    }
    return reply(`I couldn't find “${from}” on any slide.`);
  }

  /* change … to '…', make … say …: only with the new words in quotes, or after "say" with no style named. */
  if (/^(change|make|set|rewrite|reword|edit)\b|\bshould (say|read)\b/.test(text)) {
    let words = cxNewWords(raw);
    /* "change the colour to 'red'": one quoted style word is a look, not new words. */
    if (CX_STYLE.test(text) && /^[a-z]+%?$/i.test(words) && CX_STYLE.test(words.toLowerCase())) words = "";
    if (!words) return reply(CX_STYLE.test(text) ? CX_CHAT.after : /\b(to|say|says|read|reads)\b/.test(text) ? CX_CHAT.what : CX_CHAT.cant);
    const item = cxPick(text, request, draft);
    if (item === undefined) return reply(CX_CHAT.which);
    if (!item) return reply(`Slide ${request.slide + 1} has no words to change yet.`);
    return reply(`Slide ${request.slide + 1} now says “${words}”${/[.!?]$/.test(words) ? "" : "."}`, [{ slide: request.slide, itemId: item.id, text: words }]);
  }
  /* A style ask the editor has already done (or said it can't): nothing to add. */
  if (CX_STYLE.test(text)) return reply(CX_CHAT.after);
  /* One word that isn't one: a slip of the keys ("thiet3t"), not an ask. */
  if (/^\S+$/.test(text) && (/\d/.test(text) || !/[aeiouy]/.test(text) || text.length < 4)) return reply(CX_CHAT.missed);
  return reply(CX_CHAT.cant);
}

/* Whether the model is on for this page: asked of the server once a visit. */
let cxSmart = null;
function cxSmartOn() {
  /* Never holds the editor up: no answer in 3 seconds is off. */
  cxSmart ??= fetch("/audit/editor-chat", { credentials: "same-origin", signal: AbortSignal.timeout(3000) })
    .then((r) => (r.ok ? r.json() : { on: false }))
    .then((v) => v?.on === true)
    .catch(() => false);
  return cxSmart;
}

/* One plan from the model, through this page's server: the editor's request goes as it is (the carousel, the
   recent turns, the creator's fonts and photo ids). Throws when it can't be had, and the chat says so. */
async function cxPlan(j, request, signal) {
  const res = await fetch("/audit/editor-chat", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ handle: j?.handle ?? null, request }),
    signal,
  });
  if (!res.ok) throw new Error(`chat ${res.status}`);
  return res.json();
}
