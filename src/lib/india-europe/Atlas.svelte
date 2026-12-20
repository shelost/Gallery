<script module>
	/** Bump after re-running the bake script, so browsers fetch the new relief and borders. */
	export const BAKE = 2;

	/** @type {Map<string, Promise<any>>} */
	const loaded = new Map();

	/** @param {string} name */
	export function layers(name) {
		let job = loaded.get(name);
		if (!job) {
			job = fetch(`/blog/india-europe/${name}.json?v=${BAKE}`).then((r) => r.json());
			loaded.set(name, job);
		}
		return job;
	}
</script>

<script>
	import { browser } from '$app/environment';
	import { PANELS, project } from './panels.js';

	/**
	 * One map window: baked relief underneath, regions coloured on top with multiply so the
	 * shading shows through, then borders, routes, dots and labels.
	 * @type {{
	 *   panel: keyof typeof PANELS,
	 *   label: string,
	 *   fill?: (id: string) => string | null,
	 *   labels?: { at: [number, number], text: string, sub?: string, size?: number, tone?: 'dark' | 'light' }[],
	 *   dots?: { at: [number, number], text?: string, color?: string, big?: boolean, side?: 'left' | 'right' }[],
	 *   routes?: { points: [number, number][], color?: string, arrow?: boolean, solid?: boolean }[],
	 *   ghost?: keyof typeof PANELS | null,
	 *   ghostOnly?: (id: string) => boolean,
	 *   ghostShift?: [number, number],
	 *   veil?: boolean
	 * }}
	 */
	let { panel: name, label, fill = () => null, labels = [], dots = [], routes = [], ghost = null, ghostOnly = () => true, ghostShift = [0, 0], veil = true } = $props();

	const panel = $derived(PANELS[name]);
	/** Rendered width, so label sizes below are in screen pixels whatever the layout. */
	let shown = $state(470);
	/** Viewbox units per screen pixel. */
	const unit = $derived(panel.px[0] / Math.max(200, shown));

	/** @type {any} */
	let geo = $state(null);
	/** @type {any} */
	let other = $state(null);

	$effect(() => {
		if (!browser) return;
		let live = true;
		layers(name).then((value) => live && (geo = value));
		return () => (live = false);
	});

	$effect(() => {
		if (!browser || !ghost) return;
		let live = true;
		layers(ghost).then((value) => live && (other = value));
		return () => (live = false);
	});

	const filled = $derived(
		geo
			? Object.entries(geo.regions).map(([id, d]) => ({ id, d: /** @type {string} */ (d), color: fill(id) }))
			: []
	);

	/** @param {[number, number]} at */
	const xy = (at) => project(panel, at[0], at[1]);
	/** @param {[number, number][]} points */
	const line = (points) => points.map((p, i) => `${i ? 'L' : 'M'}${xy(p).map((v) => v.toFixed(1)).join(' ')}`).join('');
</script>

<div class="frame" bind:clientWidth={shown}>
<svg class="atlas" viewBox="0 0 {panel.px[0]} {panel.px[1]}" role="img" aria-label={label}>
	<image href="/blog/india-europe/{name}.webp?v={BAKE}" width={panel.px[0]} height={panel.px[1]} />
	{#if geo}
		<g class="fills">
			{#each filled as region (region.id)}
				{#if region.color}
					<path d={region.d} fill={region.color} fill-rule="evenodd" />
				{/if}
			{/each}
		</g>
		{#if veil}
			<g class="veil">
				{#each filled as region (region.id)}
					{#if !region.color}
						<path d={region.d} fill-rule="evenodd" />
					{/if}
				{/each}
			</g>
		{/if}
		<path class="inner" d={geo.inner} stroke-width={0.5 * unit} />
		<path class="borders" d={geo.borders} stroke-width={0.75 * unit} />
		<path class="lakes" d={geo.lakes} />
	{/if}

	{#if ghost && other}
		<g transform="translate({ghostShift[0]} {ghostShift[1]})">
		<path
			class="ghost"
			d={Object.entries(other.regions)
				.filter(([id]) => ghostOnly(id))
				.map(([, d]) => d)
				.join('')}
			stroke-width={1.2 * unit}
		/>
		</g>
	{/if}

	{#each routes as route, i (i)}
		<path
			class="route"
			d={line(route.points)}
			stroke={route.color ?? '#7a2e1f'}
			stroke-width={1.6 * unit}
			stroke-dasharray={route.solid ? undefined : `${4 * unit} ${3 * unit}`}
		/>
		{#if route.arrow && route.points.length > 1}
			{@const [x1, y1] = xy(route.points[route.points.length - 1])}
			{@const [x0, y0] = xy(route.points[route.points.length - 2])}
			{@const a = Math.atan2(y1 - y0, x1 - x0)}
			{@const s = 9 * unit}
			<path
				d="M{x1 + Math.cos(a) * s * 0.4} {y1 + Math.sin(a) * s * 0.4}L{x1 - Math.cos(a - 0.5) * s} {y1 -
					Math.sin(a - 0.5) * s}L{x1 - Math.cos(a + 0.5) * s} {y1 - Math.sin(a + 0.5) * s}Z"
				fill={route.color ?? '#7a2e1f'}
			/>
		{/if}
	{/each}

	{#each dots as dot, i (i)}
		{@const [x, y] = xy(dot.at)}
		<circle
			cx={x}
			cy={y}
			r={(dot.big ? 4.2 : 2.8) * unit}
			fill={dot.color ?? '#7a2e1f'}
			stroke="#fbf7ee"
			stroke-width={1.1 * unit}
		/>
		{#if dot.text}
			<text
				class={['dot', dot.big && 'big']}
				x={x + (dot.side === 'left' ? -7 : 7) * unit}
				y={y + 3.4 * unit}
				text-anchor={dot.side === 'left' ? 'end' : 'start'}
				font-size={(dot.big ? 10.5 : 9) * unit}
				stroke-width={2.6 * unit}>{dot.text}</text
			>
		{/if}
	{/each}

	{#each labels as item, i (i)}
		{@const [x, y] = xy(item.at)}
		<text
			class={['name', item.tone === 'light' && 'light']}
			{x}
			{y}
			text-anchor="middle"
			font-size={(item.size ?? 12) * unit}
			stroke-width={2.8 * unit}
		>
			{item.text}
			{#if item.sub}
				<tspan class="sub" x={x} dy={(item.size ?? 12) * unit * 1.05} font-size={8.5 * unit}>{item.sub}</tspan>
			{/if}
		</text>
	{/each}
</svg>
</div>

<style>
	.atlas {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 10px;
		background: #b9cddb;
		isolation: isolate;
	}

	.fills path {
		mix-blend-mode: multiply;
		opacity: 0.82;
	}

	.veil path {
		fill: #f8f4ea;
		opacity: 0.5;
	}

	.borders {
		fill: none;
		stroke: rgba(58, 46, 34, 0.55);
		stroke-linejoin: round;
	}

	.inner {
		fill: none;
		stroke: rgba(58, 46, 34, 0.28);
		stroke-linejoin: round;
	}

	.lakes {
		fill: #bcd0de;
	}

	.ghost {
		fill: rgba(122, 46, 31, 0.16);
		stroke: #7a2e1f;
		stroke-linejoin: round;
		animation: ghost 900ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes ghost {
		from {
			opacity: 0;
			transform: translateY(-14px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ghost {
			animation: none;
		}
	}

	.route {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	text {
		paint-order: stroke;
		stroke: rgba(251, 247, 238, 0.88);
		stroke-linejoin: round;
		fill: #2b241c;
	}

	.name {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, 'Noto Serif', serif;
		font-style: italic;
	}

	.sub {
		font-style: normal;
		fill: #6b5e4c;
		font-family: var(--sans, system-ui, sans-serif);
	}

	.dot {
		font-family: var(--sans, system-ui, sans-serif);
		fill: #3a2e22;
	}

	.dot.big {
		font-weight: 600;
	}
</style>
