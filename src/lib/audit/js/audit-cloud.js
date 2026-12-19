/* In their words: a floating cloud of what a creator says most, from their own slides (the lines read off them in
   analysis.json) and captions, with voice.json's distinctive words given a small lift. Stopwords and generic filler
   are left out; two- and three-word phrases are kept when they recur across posts ("cold email", "$10k a month").
   Each word is sized by how often it comes up, and they drift gently under d3-force (loaded from a CDN the first
   time a cloud is shown): drag one to move it, hover to read its count. With reduced motion the cloud is laid out
   once and stays still. Nothing of theirs is in this repo: the words come from the private store at runtime. */

const CLOUD_STOP = new Set(("a about above after again against all am an and any are as at be because been before being below between both but by can cannot could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other ought our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves " +
  "im ive id ill dont doesnt didnt isnt arent wasnt werent cant couldnt wouldnt shouldnt wont youre youve youll youd hes shes thats theres whats lets heres weve were theyre theyve its itll").split(/\s+/));
/* Words that are common but say nothing about this creator. */
const CLOUD_FILLER = new Set(("thing things really people person get gets getting got gotten like liked likes know knew known knowing want wanted wants make makes making made go goes going gone went one ones also much many lot lots way ways time times day days year years new good great better best need needs needed every even still back today now well actually literally basically kind sort stuff something anything everything nothing someone anyone everyone nobody maybe might must may say says said saying tell told see saw seen look looks looking come comes came coming take takes took taking give gives gave giving put use used using try tried trying first last next big small little bit around always never ever us via per etc vs ok okay yes yeah oh hey hi wow lol let keep kept start started feel felt think thought find found work works worked part right left long since another without within enough already yet sure able done doing being real true whole top end ago almost often away less least two three four five six seven eight nine ten here's here there's let's thing's").split(/\s+/));
const CLOUD_MAX = 56;

/* A post's text in pieces that a phrase may not cross (lines, sentences, clauses). */
const cloudPieces = (text) => String(text || "").split(/[\n.!?;:,()\[\]{}"“”•|/\\…—–]+|\s-\s/).map((s) => s.trim()).filter(Boolean);
const CLOUD_TOKEN = /[@#][\w.]+|[$£€]\d[\d,.]*[kmbt]?\+?|\d[\d,.]*(?:%|[kmbx]\b|\+)|[A-Za-z][A-Za-z'’&-]*[A-Za-z0-9]|[A-Za-z]/gi;
const cloudKey = (w) => w.toLowerCase().replace(/’/g, "'").replace(/'s$/, "").replace(/'/g, "");
/* A word that can stand in the cloud: not a stopword or filler, long enough to mean something, or a figure. */
function cloudWord(key, surface) {
  if (/^[@#]/.test(surface)) return false; // handles and hashtags are tags, not words
  if (/^[$£€]|\d/.test(key)) return /^[$£€]|%|[kmbx+]$/.test(key);
  if (CLOUD_STOP.has(key) || CLOUD_FILLER.has(key)) return false;
  return key.length >= 3 || (surface.length === 2 && surface === surface.toUpperCase());
}

/* The cloud's words and phrases, scored. */
function cloudTerms(h) {
  const A = state.deep?.[h], v = state.voice?.[h];
  if (!A?.posts) return [];
  const uni = new Map(), multi = new Map();
  const add = (map, key, surface, post, lead) => {
    const x = map.get(key) || { key, n: 0, posts: new Set(), forms: new Map() };
    x.n++;
    x.posts.add(post);
    x.forms.set(surface, (x.forms.get(surface) || 0) + (lead ? 0.2 : 1));
    map.set(key, x);
  };
  for (const [id, p] of Object.entries(A.posts)) {
    const lines = (p.slides || []).flatMap((f) => (A.fits?.[f]?.lines || []).map((l) => l.text));
    for (const piece of [...lines.flatMap(cloudPieces), ...cloudPieces(p.caption)]) {
      const toks = (piece.match(CLOUD_TOKEN) || []).map((s) => ({ s, k: cloudKey(s) }));
      toks.forEach((t, i) => {
        t.ok = cloudWord(t.k, t.s);
        if (t.ok) add(uni, t.k, t.s, id, i === 0);
      });
      for (const n of [2, 3]) for (let i = 0; i + n <= toks.length; i++) {
        const g = toks.slice(i, i + n);
        if (!g[0].ok || !g[n - 1].ok || (n === 3 && /^\d/.test(g[1].k))) continue;
        add(multi, g.map((t) => t.k).join(" "), g.map((t) => t.s).join(" "), id, i === 0);
      }
    }
  }
  /* Phrases that recur across posts; a longer one wins over the shorter one inside it when it's nearly as common. */
  let phrases = [...multi.values()].filter((x) => x.n >= 3 && x.posts.size >= 2).sort((a, b) => b.n - a.n);
  phrases = phrases.filter((x) => !phrases.some((y) => y !== x && y.key.length > x.key.length && ` ${y.key} `.includes(` ${x.key} `) && y.n >= x.n * 0.75));
  phrases = phrases.filter((x) => !phrases.some((y) => y !== x && x.key.length > y.key.length && ` ${x.key} `.includes(` ${y.key} `) && y.n > x.n * 1.33)).slice(0, 14);
  /* A phrase's words count only where they appear outside it. Plurals join their singular. */
  for (const p of phrases) for (const k of p.key.split(" ")) if (uni.has(k)) uni.get(k).n -= p.n;
  for (const [k, x] of uni) {
    const one = k.endsWith("s") && !k.endsWith("ss") && uni.get(k.slice(0, -1));
    if (!one) continue;
    one.n += x.n;
    x.posts.forEach((p) => one.posts.add(p));
    uni.delete(k);
  }
  const words = [...uni.values()].filter((x) => x.n >= 3 && x.posts.size >= 2);
  /* voice.json's distinctive words (what they say far more than most writers) count for a little more. */
  const lift = new Map((v?.signature?.slides?.words || []).concat(v?.signature?.captions?.words || []).map((w) => [w.term, w.z || 0]));
  const scored = [
    ...words.map((x) => ({ ...x, phrase: false, score: x.n * (1 + Math.min(0.5, (lift.get(x.key) || 0) / 12)) })),
    ...phrases.map((x) => ({ ...x, phrase: true, score: x.n * 1.6 })),
  ].sort((a, b) => b.score - a.score).slice(0, CLOUD_MAX);
  return scored.map((x) => ({ text: cloudForm(x), n: x.n, posts: x.posts.size, phrase: x.phrase, score: x.score }));
}
/* How to write a word: as they usually do, ignoring sentence starts; all-caps slides become lower case unless it's an acronym. */
function cloudForm(x) {
  const forms = [...x.forms.entries()].sort((a, b) => b[1] - a[1]);
  const mixed = forms.find(([f]) => f !== f.toUpperCase() || !/[A-Z]/.test(f));
  if (mixed) return mixed[0];
  const f = forms[0][0];
  return f.split(" ").map((w) => (/^[$£€\d]/.test(w) || w.length <= 4 ? w : w.toLowerCase())).join(" ");
}

function cloudView(h) {
  const v = state.voice?.[h], at = `data-voice="cloud" data-h="${esc(h)}"`;
  if (v === undefined) return `<div ${at} class="wc wc-wait"><p class="empty">Loading…</p></div>`;
  const terms = cloudTerms(h);
  if (terms.length < 8) return `<div ${at}><p class="empty">Too few words to say.</p></div>`;
  const hi = terms[0].score, lo = terms.at(-1).score;
  const size = (s) => Math.round(13 + 27 * Math.sqrt((s - lo) / (hi - lo || 1)));
  return `<div ${at} class="wc" role="list" aria-label="Their most used words and phrases">${terms.map((t, i) => {
    const px = size(t.score);
    return `<span role="listitem" class="wc-w${t.phrase ? " ph" : ""}${px >= 30 ? " lg" : px <= 16 ? " sm" : ""}" style="font-size:${px}px;--d:${Math.min(i * 18, 700)}ms" title="${esc(`“${t.text}”: ${t.n} times, in ${t.posts} posts`)}">${esc(t.text)}</span>`;
  }).join("")}</div>`;
}

/* d3-force and what it needs, once, from the CDN (each file adds itself to window.d3). */
const D3V = { dispatch: "3.0.1", quadtree: "3.0.1", timer: "3.0.1", force: "3.0.0" };
const d3Script = (name) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: `https://cdn.jsdelivr.net/npm/d3-${name}@${D3V[name]}/dist/d3-${name}.min.js`, onload: ok, onerror: no })));
const D3_FORCE = () => (window.__d3force ??= Promise.all(["dispatch", "quadtree", "timer"].map(d3Script)).then(() => d3Script("force")).then(() => window.d3, (e) => { window.__d3force = null; throw e; }));

/* The floating clouds: a hidden tab stops them all; a cloud no longer on the page is let go. */
const cloudSims = new Set();
document.addEventListener("visibilitychange", () => {
  for (const c of cloudSims) {
    if (!c.el.isConnected) { c.sim.stop(); cloudSims.delete(c); }
    else if (document.visibilityState === "visible") c.sim.restart();
    else c.sim.stop();
  }
});
/* Lays the cloud's words out and keeps them floating, until the cloud leaves the page. */
async function cloudMount(h) {
  const el = $(`.wc[data-h="${CSS.escape(h)}"]`);
  if (!el || el.dataset.on) return;
  el.dataset.on = "1";
  const d3 = await D3_FORCE().catch(() => null);
  if (!el.isConnected) return;
  const spans = $$(".wc-w", el);
  if (!d3) return el.classList.add("flat"); // without d3 the words still read, wrapped in a line
  const W = el.clientWidth, H = el.clientHeight, pad = 6;
  // The words are sized for a cloud ~760 wide: a wider one sets them larger, a phone's smaller, so they fill it.
  const k = Math.max(0.55, Math.min(1.3, W / 760));
  if (Math.abs(k - 1) > 0.02) for (const s of spans) s.style.fontSize = `${Math.max(11, parseFloat(s.style.fontSize) * k).toFixed(1)}px`;
  const nodes = spans.map((s, i) => {
    const r = s.getBoundingClientRect();
    // A golden-angle spiral from the middle, biggest first, so they start close and barely overlap.
    const a = i * 2.39996, d = 10 + 11 * Math.sqrt(i);
    return { s, w: r.width + pad, h: r.height * 0.82 + pad, x: W / 2 + Math.cos(a) * d * 2.4, y: H / 2 + Math.sin(a) * d * 0.8, p: Math.random() * 6.28, q: Math.random() * 6.28 };
  });
  /* Words are wide and short: they push apart as boxes, along the axis they overlap least, the bigger one moving less. */
  const collide = () => {
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y, ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      const ma = a.w * a.h, mb = b.w * b.h, ka = mb / (ma + mb), kb = ma / (ma + mb);
      if (ox < oy * 2.2) { const m = ox * 0.5 * Math.sign(dx || 1); a.x -= m * ka; b.x += m * kb; }
      else { const m = oy * 0.5 * Math.sign(dy || 1); a.y -= m * ka; b.y += m * kb; }
    }
  };
  /* A slow drift, each word on its own rhythm. */
  let t0 = performance.now();
  const drift = () => {
    const t = (performance.now() - t0) / 1000;
    for (const n of nodes) { n.vx += Math.sin(t * 0.5 + n.p) * 0.03; n.vy += Math.cos(t * 0.4 + n.q) * 0.022; }
  };
  const keepIn = () => {
    for (const n of nodes) {
      n.x = Math.max(n.w / 2, Math.min(W - n.w / 2, n.x));
      n.y = Math.max(n.h / 2, Math.min(H - n.h / 2, n.y));
    }
  };
  const paint = () => { for (const n of nodes) n.s.style.transform = `translate(${(n.x - n.w / 2 + pad / 2).toFixed(1)}px,${(n.y - n.h / 2 + pad / 2 - n.h * 0.1).toFixed(1)}px)`; };
  const sim = d3.forceSimulation(nodes)
    .velocityDecay(0.5)
    .force("x", d3.forceX(W / 2).strength(W < 700 ? 0.03 : 0.005))
    .force("y", d3.forceY(H / 2).strength(W < 700 ? 0.03 : 0.07))
    .force("box", collide)
    .on("tick", () => {
      if (!el.isConnected) return sim.stop();
      keepIn();
      paint();
    })
    .stop();
  // Settle first, out of sight of the frame budget, then show them and start floating.
  for (let i = 0; i < 260; i++) { sim.tick(); collide(); }
  keepIn();
  paint();
  el.classList.add("on");
  if (!RM) {
    sim.force("drift", drift).alpha(0.08).alphaTarget(0.05).alphaDecay(0.01).restart();
    /* Only while the cloud is on screen and the tab is visible. */
    const seen = new IntersectionObserver(([e]) => {
      if (!el.isConnected) return seen.disconnect();
      e.isIntersecting && document.visibilityState === "visible" ? sim.restart() : sim.stop();
    });
    seen.observe(el);
    cloudSims.add({ el, sim });
  }
  /* Drag a word: it follows the pointer and the others make room; let go and it floats again. */
  let held = null, off = [0, 0];
  el.addEventListener("pointerdown", (e) => {
    const s = e.target.closest(".wc-w");
    held = s && nodes.find((n) => n.s === s);
    if (!held) return;
    e.preventDefault();
    s.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    off = [held.x - (e.clientX - r.left), held.y - (e.clientY - r.top)];
    held.fx = held.x;
    held.fy = held.y;
    el.classList.add("drag");
    s.classList.add("held");
    if (!RM) sim.alphaTarget(0.25).restart();
  });
  el.addEventListener("pointermove", (e) => {
    if (!held) return;
    const r = el.getBoundingClientRect();
    held.fx = Math.max(held.w / 2, Math.min(W - held.w / 2, e.clientX - r.left + off[0]));
    held.fy = Math.max(held.h / 2, Math.min(H - held.h / 2, e.clientY - r.top + off[1]));
    if (RM) { held.x = held.fx; held.y = held.fy; for (let i = 0; i < 4; i++) { sim.tick(); collide(); } keepIn(); paint(); }
  });
  const drop = () => {
    if (!held) return;
    held.s.classList.remove("held");
    held.fx = held.fy = null;
    held = null;
    el.classList.remove("drag");
    if (!RM) sim.alphaTarget(0.05);
  };
  el.addEventListener("pointerup", drop);
  el.addEventListener("pointercancel", drop);
}
