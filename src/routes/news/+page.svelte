<script>
	import Paper from '$lib/news/Paper.svelte';

	let { data } = $props();
</script>

<Paper edition={data.edition} dates={data.dates} number={data.number} />
