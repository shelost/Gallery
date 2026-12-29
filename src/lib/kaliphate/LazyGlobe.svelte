<script>
	import { onMount } from 'svelte';

	/**
	 * The Koryo globe, set inside another article. Its code, three.js and the atlas load only
	 * when the reader comes within a couple of screens of it; until then a box of the same
	 * size holds its place, so nothing on the page moves when it arrives.
	 */

	/** @type {HTMLDivElement} */
	let box;
	/** @type {any} */
	let Globe = $state(null);

	onMount(() => {
		let alive = true;
		const io = new IntersectionObserver(
			(entries) => {
				if (!entries.some((e) => e.isIntersecting)) return;
				io.disconnect();
				import('./Globe.svelte').then((m) => {
					if (alive) Globe = m.default;
				});
			},
			{ rootMargin: '1200px 0px' }
		);
		io.observe(box);
		return () => {
			alive = false;
			io.disconnect();
		};
	});
</script>

<div class="koryo-globe" bind:this={box}>
	{#if Globe}
		<Globe embed />
	{:else}
		<p class="wait">Drawing the world…</p>
	{/if}
</div>

<style>
	.koryo-globe {
		position: relative;
		height: clamp(26rem, 78svh, 44rem);
		margin: 2rem 0 1rem;
		border-radius: 10px;
		overflow: hidden;
		background: radial-gradient(ellipse at 50% 45%, #1b2a3c 0%, #0c121b 55%, #06090d 100%);
	}

	.wait {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		color: #8f887b;
		font-size: 0.85rem;
	}

	@media (max-width: 640px) {
		.koryo-globe {
			height: clamp(22rem, 64svh, 34rem);
		}
	}
</style>
