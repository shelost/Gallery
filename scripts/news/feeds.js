// Gathers the day's headlines from public RSS and Atom feeds and groups the same story
// across outlets, so a story many outlets carry ranks above one only a single outlet ran.

export const FEEDS = [
	{ outlet: 'BBC', desk: 'world', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
	{ outlet: 'BBC', desk: 'us', url: 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml' },
	{ outlet: 'BBC', desk: 'asia', url: 'https://feeds.bbci.co.uk/news/world/asia/rss.xml' },
	{ outlet: 'BBC', desk: 'business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
	{ outlet: 'BBC', desk: 'tech', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
	{ outlet: 'BBC Sport', desk: 'sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
	{ outlet: 'NPR', desk: 'us', url: 'https://feeds.npr.org/1001/rss.xml' },
	{ outlet: 'New York Times', desk: 'us', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
	{ outlet: 'New York Times', desk: 'world', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' },
	{ outlet: 'New York Times', desk: 'tech', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml' },
	{ outlet: 'New York Times', desk: 'business', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml' },
	{ outlet: 'Al Jazeera', desk: 'world', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
	{ outlet: 'Ars Technica', desk: 'tech', url: 'https://feeds.arstechnica.com/arstechnica/index' },
	{ outlet: 'The Verge', desk: 'tech', url: 'https://www.theverge.com/rss/index.xml' },
	{ outlet: 'CNBC', desk: 'business', url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html' },
	{ outlet: 'South China Morning Post', desk: 'asia', url: 'https://www.scmp.com/rss/91/feed' },
	{ outlet: 'Yonhap', desk: 'asia', url: 'https://en.yna.co.kr/RSS/news.xml' }
];

export const USER_AGENT = 'Mozilla/5.0 (compatible; NovarumRomanorum/1.0; daily headline digest)';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

/** @param {string} s */
export function decode(s) {
	return s
		.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
		.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
		.replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** @param {string} block @param {string} tag */
function field(block, tag) {
	const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
	return m ? decode(m[1]) : '';
}

/** @param {string} xml @param {{ outlet: string, desk: string }} feed */
export function parseFeed(xml, feed) {
	const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
	return blocks
		.map((block) => {
			let link = field(block, 'link');
			if (!link) link = block.match(/<link[^>]*href="([^"]+)"/i)?.[1] ?? '';
			const when = field(block, 'pubDate') || field(block, 'published') || field(block, 'updated') || field(block, 'dc:date');
			return {
				outlet: feed.outlet,
				desk: feed.desk,
				title: field(block, 'title'),
				summary: (field(block, 'description') || field(block, 'summary') || field(block, 'content')).slice(0, 600),
				link: link.trim(),
				image: feedImage(block),
				published: when ? new Date(when).toISOString() : null
			};
		})
		.filter((item) => item.title && item.link);
}

/** The picture a feed item carries, if any: media:content, media:thumbnail or an image enclosure. @param {string} block */
function feedImage(block) {
	const tags = [...block.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*>/gi)].map((m) => m[0]);
	const urls = tags
		.filter((t) => !/type="(?!image)/i.test(t))
		.map((t) => ({ url: decode(t.match(/url="([^"]+)"/i)?.[1] ?? ''), width: Number(t.match(/width="(\d+)"/i)?.[1] ?? 0) }))
		.filter((u) => /^https:\/\//.test(u.url));
	return urls.sort((a, b) => b.width - a.width)[0]?.url ?? null;
}

/** @param {string} url */
async function get(url, timeout = 20000) {
	const res = await fetch(url, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res.text();
}

/** Fetch every feed; a feed that fails is skipped, not fatal. */
export async function fetchAll(log = console.log) {
	const results = await Promise.allSettled(FEEDS.map(async (feed) => parseFeed(await get(feed.url), feed)));
	const items = [];
	results.forEach((r, i) => {
		if (r.status === 'fulfilled') items.push(...r.value);
		else log(`  skipped ${FEEDS[i].outlet} ${FEEDS[i].desk}: ${r.reason?.message ?? r.reason}`);
	});
	return items;
}

const STOP = new Set(
	'about after again against also amid among and are back been before being between both but can could did does down during each even from had has have having her here his how into its just last like live make many more most much news not now off once only other our out over own said says same say she should since some still such than that the their them then there these they this those through too under until very was watch were what when where which while who whom why will with would year years you your new first after over says amid what will'.split(' ')
);

/** @param {string} text */
function terms(text) {
	return new Set(
		text
			.toLowerCase()
			.replace(/[’']s\b/g, '')
			.split(/[^a-z0-9À-ɏ]+/)
			.filter((w) => w.length > 2 && !STOP.has(w))
	);
}

/**
 * Group items about the same story. Two items join when their titles share enough words.
 * @param {ReturnType<typeof parseFeed>} items
 */
export function cluster(items, { hours = 36, now = Date.now() } = {}) {
	const fresh = items.filter((i) => !i.published || now - Date.parse(i.published) < hours * 3600e3);
	const seen = new Set();
	const unique = fresh.filter((i) => {
		const key = i.link.split('?')[0];
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
	/** @type {{ items: typeof unique, terms: Set<string> }[]} */
	const groups = [];
	for (const item of unique) {
		const t = terms(item.title + ' ' + item.summary.slice(0, 160));
		let best = null;
		let bestScore = 0;
		for (const g of groups) {
			let shared = 0;
			for (const w of t) if (g.terms.has(w)) shared++;
			const score = shared / Math.min(t.size, g.terms.size || 1);
			if (shared >= 3 && score > 0.3 && score > bestScore) {
				best = g;
				bestScore = score;
			}
		}
		if (best) {
			best.items.push(item);
			for (const w of t) best.terms.add(w);
		} else groups.push({ items: [item], terms: t });
	}
	return groups
		.map((g) => {
			const outlets = new Set(g.items.map((i) => i.outlet));
			const desks = [...new Set(g.items.map((i) => i.desk))];
			return { items: g.items, outlets: [...outlets], desks, weight: outlets.size * 3 + g.items.length };
		})
		.sort((a, b) => b.weight - a.weight);
}

/**
 * The shortlist the editor chooses from: the most widely carried stories, plus a few from
 * each desk so technology, money, Asia and sport are never crowded out.
 */
export function shortlist(groups, size = 60) {
	const picked = new Set(groups.slice(0, Math.floor(size * 0.6)));
	for (const desk of ['tech', 'business', 'asia', 'world', 'us', 'sport']) {
		for (const g of groups.filter((g) => g.desks.includes(desk) && !picked.has(g)).slice(0, 5)) picked.add(g);
	}
	return [...picked].slice(0, size);
}

const READABLE = ['bbc.', 'npr.org', 'aljazeera.com', 'arstechnica.com', 'theverge.com', 'cnbc.com', 'yna.co.kr', 'scmp.com'];

/** Fetch the body text of an article, as plain paragraphs. Returns '' when it can't. @param {string} url */
export async function articleText(url, max = 6000) {
	try {
		const html = await get(url, 15000);
		const paras = [...html.matchAll(/<p[\s>][\s\S]*?<\/p>/gi)]
			.map((m) => decode(m[0]))
			.filter((p) => p.length > 70 && !/cookie|subscribe|newsletter|sign up|javascript|©|all rights reserved/i.test(p));
		return paras.join('\n').slice(0, max);
	} catch {
		return '';
	}
}

/** The lead picture an article page offers to link previews (og:image or twitter:image). @param {string} url */
export async function pageImage(url) {
	try {
		const html = (await get(url, 15000));
		const head = html.slice(0, html.search(/<\/head>/i) + 1 || 800000);
		for (const name of ['og:image', 'og:image:url', 'twitter:image', 'twitter:image:src']) {
			const tag = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => new RegExp(`(?:property|name)=["']${name}["']`, 'i').test(t));
			const src = tag?.match(/content=["']([^"']+)["']/i)?.[1];
			if (src && /^https:\/\//.test(decode(src))) return unbranded(decode(src));
		}
	} catch {}
	return null;
}

/** The same photograph without the outlet's watermark, where the outlet serves one. @param {string} src */
const unbranded = (src) => src.replace(/(ichef\.bbci\.co\.uk\/ace\/)branded_[a-z]+\//, '$1standard/');

/** Share images that are generic logos rather than photographs of the story. */
const LOGO = /logo|placeholder|default[-_]?(?:image|share|og)|fallback/i;

/**
 * Give each story a picture from its own reporting: the first source whose page offers a
 * real photograph, or failing that a picture from the feed. Stories with none go without.
 * @param {{ sources: { outlet: string, url: string }[], image?: any }[]} stories
 * @param {Map<string, string | null>} [feedImages] feed pictures by article URL
 */
export async function addImages(stories, feedImages = new Map()) {
	await Promise.all(
		stories.map(async (story) => {
			for (const s of readableFirst(story.sources.map((x) => ({ ...x, link: x.url })))) {
				const src = (await pageImage(s.url)) ?? feedImages.get(s.url);
				if (src && !LOGO.test(src)) {
					story.image = { src, outlet: s.outlet, url: s.url };
					return;
				}
			}
		})
	);
	return stories.filter((s) => s.image).length;
}

/** Rank a story's items so the readable, non-paywalled sources come first. */
export function readableFirst(items) {
	const rank = (i) => {
		const n = READABLE.findIndex((d) => i.link.includes(d));
		return n === -1 ? 99 : n;
	};
	return [...items].sort((a, b) => rank(a) - rank(b));
}
