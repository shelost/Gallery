<script>
	import { resolve } from '$app/paths';
	import WorkGroup from '$lib/directions/WorkGroup.svelte';
	import { worksIn } from '$lib/directions/content.js';
	import { topicOf } from '$lib/directions/topics.js';
	import { blogMark } from '$lib/directions/blogMarks.js';
	import { addressOf } from '$lib/addresses.js';

	/** @typedef {import('$lib/directions/content.js').Work} Work */

	let { data } = $props();

	const FULL = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

	/** A row's date as month.day in two digits each, like 12.27. @param {Date} date */
	const short = (date) => `${String(date.getUTCMonth() + 1).padStart(2, '0')}.${String(date.getUTCDate()).padStart(2, '0')}`;

	/** Post dates are written loosely ('2025-7-21'), so they're read by hand rather than by Date's parser. @param {string | undefined} date */
	function parse(date) {
		const [year, month = 1, day = 1] = String(date ?? '')
			.split(/[-/]/)
			.map(Number);
		return Number.isFinite(year) && year > 0 ? new Date(Date.UTC(year, month - 1, day)) : null;
	}

	/** Essays kept as their original HTML pages rather than as posts. */
	const ORIGINALS = worksIn('writing').filter((work) => work.date);

	/** An original's short list line, kept when the essay moves over to a post that has none of its own. */
	const ORIGINAL_LINES = Object.fromEntries(ORIGINALS.filter((work) => work.line).map((work) => [work.id, work.line]));

	/** Blog posts and the original pages as index rows, newest first and grouped by year. */
	const years = $derived.by(() => {
		const posts = (data.posts ?? []).filter((/** @type {any} */ post) => post.meta?.type === 'blog');
		const slugs = new Set(posts.map((/** @type {any} */ post) => post.slug));
		const entries = [
			...posts
				.map((/** @type {any} */ post) => ({
					id: post.slug,
					// `listTitle` is a shorter name for this list; the article page keeps its title.
					title: post.meta?.listTitle ?? post.meta?.title ?? post.slug,
					// `line` is a short version for this list; the article page keeps the full blurb.
					blurb: post.meta?.line ?? ORIGINAL_LINES[post.slug] ?? post.meta?.blurb ?? '',
					date: parse(post.meta?.date),
					ai: Boolean(post.meta?.ai),
					topic: topicOf(post.meta?.topic)?.id,
					key: Boolean(post.meta?.key),
					part: Number(post.meta?.part) || undefined
				})),
			// An original that also exists as a post is listed once, as the post.
			...ORIGINALS.filter((work) => !slugs.has(work.id)).map((work) => ({
				id: work.id,
				title: work.title,
				blurb: work.line ?? work.blurb,
				date: parse(work.date),
				ai: Boolean(work.ai),
				topic: work.topic,
				key: Boolean(work.key),
				part: work.part
			}))
		].sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));

		/** @type {{ id: string, numeral: string, label: string, works: Work[] }[]} */
		const groups = [];
		for (const { id, title, blurb, date, ai, topic, key, part } of entries) {
			const year = date ? String(date.getUTCFullYear()) : 'Undated';
			/** @type {Work} */
			const work = {
				id,
				section: 'blog',
				kind: 'Essay',
				title,
				year: date ? short(date) : '',
				datetime: date ? date.toISOString().slice(0, 10) : undefined,
				dateText: date ? FULL.format(date) : undefined,
				kicker: '',
				blurb,
				href: `/${addressOf(id)}`,
				media: null,
				medium: '',
				credit: '',
				ai,
				topic,
				key,
				part,
				mark: blogMark(id)
			};
			let group = groups.find((entry) => entry.id === year);
			if (!group) groups.push((group = { id: year, numeral: '', label: year, works: [] }));
			group.works.push(work);
		}
		return groups;
	});

	let active = $state(/** @type {string | null} */ (null));
</script>

<svelte:head>
	<title>Blog · Heewon Ahn</title>
	<meta name="description" content="Blog posts by Heewon" />
</svelte:head>

<main class="blog">
	<header class="sfumato">
		<a class="home" href={resolve('/')}>Heewon Ahn</a>
		<h1>Blog</h1>
		<p>My thoughts on history, tech, and more.</p>
	</header>

	{#each years as group, i (group.id)}
		<WorkGroup {group} i={i + 1} preview={false} bind:active />
	{:else}
		<p class="empty">No posts yet.</p>
	{/each}
</main>

<style>
	.blog {
		max-width: 640px;
		margin: 0 auto;
		padding: clamp(5rem, 14vh, 8rem) 1.5rem 10rem;
		box-sizing: content-box;
	}

	header {
		margin-bottom: 3.5rem;
	}

	.home {
		color: var(--ink-3);
		transition: color 160ms var(--ease-out);
	}

	.home:hover {
		color: var(--accent);
	}

	h1 {
		margin-top: 1.25rem;
		font-size: clamp(2.1rem, 5vw, 2.75rem);
		font-weight: 550;
		line-height: 1;
		letter-spacing: -0.045em;
	}

	header p {
		margin-top: 0.6rem;
		color: var(--ink-2);
		font-size: 17px;
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.empty {
		color: var(--ink-3);
	}
</style>
