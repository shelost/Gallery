<script>
	/**
	 * A row of portraits, each with a name, a line on who they are, and the photo's credit.
	 * Photos are cropped to one shape, never stretched; `at` moves the crop onto the face.
	 * @type {{ people: { src: string, name: string, role: string, credit: string, at?: string }[], caption?: string }}
	 */
	let { people, caption = '' } = $props();
</script>

<figure class="people" style:--count={people.length}>
	<div class="row">
		{#each people as p (p.name)}
			<div class="item">
				<img src={p.src} alt={p.name} loading="lazy" decoding="async" style:object-position={p.at ?? 'center'} />
				<div class="name">{p.name}</div>
				<div class="role">{p.role}</div>
				<div class="credit">{p.credit}</div>
			</div>
		{/each}
	</div>
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.people {
		clear: both;
		margin: 2.25rem auto;
	}

	.people .row {
		display: grid;
		grid-template-columns: repeat(var(--count), minmax(0, 190px));
		justify-content: center;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.people .item {
		margin: 0;
		padding: 0;
	}

	.people .item img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		margin: 0 0 0.6rem;
		object-fit: cover;
		border-radius: 12px;
	}

	.people .item div {
		margin: 0;
		line-height: 1.35;
	}

	.people .name {
		color: var(--ink);
		font-weight: 600;
		font-size: 0.92rem;
	}

	.people .role {
		color: var(--ink-2);
		font-size: 0.82rem;
	}

	.people .credit {
		margin-top: 0.3rem;
		color: var(--ink-3);
		font-size: 0.7rem;
	}

	@media (max-width: 560px) {
		.people .row {
			grid-template-columns: repeat(min(var(--count), 2), minmax(0, 1fr));
			gap: 1rem;
		}
	}
</style>
