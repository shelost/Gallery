<script>
	/** Image credits for every picture on the page, with a link to its Commons page. */
	import { IMAGES } from './images.js';

	const list = Object.values(IMAGES);
</script>

<details class="credits">
	<summary>Image credits ({list.length})</summary>
	<ul>
		{#each list as img (img.file)}
			<li><a href={img.page} target="_blank" rel="noreferrer">{img.file.replace(/_/g, ' ').replace(/\.\w+$/, '')}</a>. {img.artist}. {img.license}. Wikimedia Commons.</li>
		{/each}
	</ul>
</details>

<style>
	.credits {
		margin: 2rem 0;
		color: var(--ink-3);
		font-size: 0.78rem;
		line-height: 1.5;
	}

	.credits summary {
		cursor: pointer;
	}

	.credits ul {
		padding-left: 1.1rem;
	}

	.credits a {
		color: inherit;
	}
</style>
