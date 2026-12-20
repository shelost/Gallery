<script>
	import Atlas from './Atlas.svelte';
	import { PANELS, kmPerPx, project } from './panels.js';
	import { BELIEF, BRANCHES, BRANCH_FAMILY, FAITH, FAMILIES, WORLD, LANGUAGES, POCKETS, SACRED, SPOKEN } from './data.js';

	/** @type {{ kind: 'languages' | 'families' | 'world' | 'sacred' | 'isles' | 'china' | 'steppe', caption?: string }} */
	let { kind, caption = '' } = $props();

	/** Muted pigments for the patchwork. Neighbouring languages never share one. */
	const PATCH = ['#e6c88c', '#dba48d', '#bccb9b', '#adc3d3', '#d2b4ca', '#9fc4b6', '#e3b8a0'];

	/** Greedy colouring: languages whose labels sit close are treated as neighbours. */
	const patchwork = (() => {
		/** @type {Record<string, string>} */
		const out = {};
		const names = Object.keys(LANGUAGES);
		/** @type {Record<string, [number, number]>} */
		const anchor = {};
		for (const key of names) {
			const at = LANGUAGES[key].at[0];
			if (at) anchor[key] = at;
		}
		const close = (/** @type {string} */ a, /** @type {string} */ b) => {
			const p = anchor[a];
			const q = anchor[b];
			if (!p || !q) return false;
			const dx = (p[0] - q[0]) * Math.cos((((p[1] + q[1]) / 2) * Math.PI) / 180);
			return Math.hypot(dx, p[1] - q[1]) < 9.5;
		};
		for (const key of names) {
			const taken = new Set(names.filter((other) => out[other] && close(key, other)).map((other) => out[other]));
			out[key] = PATCH.find((color) => !taken.has(color)) ?? PATCH[0];
		}
		return out;
	})();

	/** @param {string} id */
	const language = (id) => SPOKEN[id];

	/** @param {string} id */
	const byLanguage = (id) => (language(id) && language(id) !== 'chinese' ? patchwork[language(id)] : null);

	/** The China comparison is the one map that colours China. @param {string} id */
	const withChina = (id) => (language(id) ? patchwork[language(id)] : null);

	/** @param {string} id */
	const byBranch = (id) => (language(id) && language(id) !== 'chinese' ? BRANCHES[LANGUAGES[language(id)].branch].color : null);

	/** @param {string} id */
	const byBelief = (id) => (BELIEF[id] ? FAITH[BELIEF[id]].color : null);

	/** @param {string} id */
	const ieOnly = (id) => {
		const l = language(id);
		if (!l || l === 'chinese') return null;
		const branch = BRANCHES[LANGUAGES[l].branch];
		return branch.ie ? branch.color : null;
	};

	/** @param {string} id */
	const scope = (id) => (language(id) && language(id) !== 'chinese' ? '#e9dcbc' : null);

	/** Endonym labels for every language placed in a panel's frame. @param {keyof typeof PANELS} panel */
	function endonyms(panel) {
		const p = PANELS[panel];
		return Object.values(LANGUAGES)
			.filter((l) => (l.en === 'Chinese') === (panel === 'china'))
			.flatMap((l) =>
			l.at
				.filter(([lon, lat]) => {
					const [x, y] = project(p, lon, lat);
					return x > 10 && x < p.px[0] - 10 && y > 10 && y < p.px[1] - 10;
				})
				.map((at) => ({ at, text: l.own, sub: l.own === l.en ? undefined : l.en, size: l.en === 'Chinese' ? 22 : 10.5 }))
		);
	}

	/** @param {keyof typeof PANELS} panel */
	const pockets = (panel) =>
		POCKETS.filter((p) => p.panel === panel).map((p) => ({
			at: /** @type {[number, number]} */ (p.at),
			text: p.name,
			color:
				panel === 'world'
					? FAMILIES[/** @type {keyof typeof FAMILIES} */ (p.branch)].color
					: BRANCHES[/** @type {keyof typeof BRANCHES} */ (p.branch)].color
		}));

	/**
	 * The family of a region's main language: Indo-European as one block, everything else by family.
	 * @param {string} id
	 * @returns {keyof typeof FAMILIES | null}
	 */
	const familyOf = (id) => {
		const l = language(id);
		if (l) {
			const branch = LANGUAGES[l].branch;
			if (BRANCHES[branch].ie) return 'indoeuropean';
			return /** @type {keyof typeof FAMILIES} */ (BRANCH_FAMILY[/** @type {'semitic'} */ (branch)] ?? branch);
		}
		return WORLD[id] ?? null;
	};

	/** @param {string} id */
	const byFamily = (id) => {
		const family = familyOf(id);
		return family ? FAMILIES[family].color : null;
	};

	const WORLD_LABELS = [
		{ at: [22, 50.5], text: 'Indo-European', size: 15 },
		{ at: [55, 32.5], text: 'Indo-European', size: 11 },
		{ at: [79, 24], text: 'Indo-European', size: 13 },
		{ at: [27.5, 64.5], text: 'Uralic', size: 10 },
		{ at: [67, 47.5], text: 'Turkic', size: 13 },
		{ at: [34.5, 39], text: 'Turkic', size: 10 },
		{ at: [103, 46.5], text: 'Mongolic', size: 12 },
		{ at: [111, 30], text: 'Sino-Tibetan', size: 14 },
		{ at: [78, 14], text: 'Dravidian', size: 11 },
		{ at: [101, 16.5], text: 'Tai-Kadai', size: 10 },
		{ at: [106.5, 12.5], text: 'Austroasiatic', size: 10 },
		{ at: [114, 0.5], text: 'Austronesian', size: 13 },
		{ at: [46.5, -19.5], text: 'Austronesian', size: 9 },
		{ at: [138.5, 37], text: 'Japonic', size: 10 },
		{ at: [127.8, 37.3], text: 'Koreanic', size: 9 },
		{ at: [10, 26], text: 'Afro-Asiatic', size: 15 },
		{ at: [45, 22], text: 'Afro-Asiatic', size: 12 },
		{ at: [41, 8], text: 'Afro-Asiatic', size: 10 },
		{ at: [19, 15.5], text: 'Nilo-Saharan', size: 10 },
		{ at: [23, -6], text: 'Niger-Congo', size: 15 },
		{ at: [43.5, 42.6], text: 'Caucasian', size: 8.5 }
	];

	/** Families in the world map's legend, Indo-European first. */
	const worldKeys = /** @type {(keyof typeof FAMILIES)[]} */ (Object.keys(FAMILIES));

	const FAMILY_LABELS = {
		europe: [
			{ at: [-4, 40.6], text: 'Romance' },
			{ at: [12.6, 43.4], text: 'Romance' },
			{ at: [25, 45.6], text: 'Romance' },
			{ at: [9.6, 51.6], text: 'Germanic' },
			{ at: [15.5, 62.3], text: 'Germanic' },
			{ at: [-1.6, 52.6], text: 'Germanic' },
			{ at: [34, 53.6], text: 'Slavic' },
			{ at: [19.3, 52], text: 'Slavic' },
			{ at: [24.6, 56.2], text: 'Baltic' },
			{ at: [22, 39.6], text: 'Greek' },
			{ at: [26.4, 63], text: 'Uralic' },
			{ at: [19.4, 47.1], text: 'Uralic' },
			{ at: [33.6, 39.1], text: 'Turkic' },
			{ at: [43.8, 42.3], text: 'Kartvelian', size: 8.5 }
		],
		india: [
			{ at: [79.6, 25], text: 'Indo-Aryan', size: 15 },
			{ at: [75.6, 19.6], text: 'Indo-Aryan' },
			{ at: [89.8, 23.7], text: 'Indo-Aryan' },
			{ at: [66.5, 29.6], text: 'Iranian' },
			{ at: [71.8, 34.2], text: 'Iranian', size: 9 },
			{ at: [78, 13.6], text: 'Dravidian', size: 15 },
			{ at: [94.2, 26.6], text: 'Sino-Tibetan', size: 9 },
			{ at: [80.7, 7.4], text: 'Indo-Aryan', size: 9 }
		]
	};

	const scale = (/** @type {keyof typeof PANELS} */ name, /** @type {number} */ km) =>
		`${((km / kmPerPx(PANELS[name])) / PANELS[name].px[0]) * 100}%`;

	/** Which of Europe's outlines lies over South Asia, at true size. */
	let ghost = $state(/** @type {'eu' | 'europe' | null} */ (null));
	const overlays = /** @type {const} */ ([
		[null, 'Off'],
		['eu', 'European Union'],
		['europe', 'Europe to the Urals']
	]);

	/** Legend entries for the families map, in order, only those the maps use. */
	const familyKeys = /** @type {(keyof typeof BRANCHES)[]} */ ([
		'germanic', 'romance', 'slavic', 'baltic', 'hellenic', 'celtic', 'indoaryan', 'iranian',
		'uralic', 'turkic', 'mongolic', 'kartvelian', 'nakhdaghestanian', 'abkhazadyghe', 'dravidian', 'sinotibetan', 'austroasiatic', 'isolate'
	]);
</script>

<figure class={['spread', kind === 'china' && 'trio', (kind === 'steppe' || kind === 'world') && 'solo', kind === 'isles' && 'isles']}>
	{#if kind === 'languages'}
		<div class="maps">
			<div class="map">
				<p class="title">Europe</p>
				<Atlas panel="europe" label="Europe, each country coloured by its main language" fill={byLanguage} labels={endonyms('europe')} />
			</div>
			<div class="map">
				<p class="title">South Asia</p>
				<Atlas
					panel="india"
					label="South Asia, each state coloured by its main language"
					fill={byLanguage}
					labels={endonyms('india')}
					{ghost}
				/>
			</div>
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('europe', 1000)}><span></span>1,000 km on both maps</div>
			<div class="overlay" role="group" aria-label="Lay Europe over South Asia">
				<span>Lay over South Asia</span>
				{#each overlays as [key, text] (text)}
					<button type="button" class="toggle" aria-pressed={ghost === key} onclick={() => (ghost = key)}>{text}</button>
				{/each}
			</div>
		</div>
	{:else if kind === 'families'}
		<div class="maps">
			<div class="map">
				<p class="title">Europe</p>
				<Atlas panel="europe" label="Europe by language family" fill={byBranch} labels={FAMILY_LABELS.europe} dots={pockets('europe')} />
			</div>
			<div class="map">
				<p class="title">South Asia</p>
				<Atlas panel="india" label="South Asia by language family" fill={byBranch} labels={FAMILY_LABELS.india} dots={pockets('india')} />
			</div>
		</div>
		<div class="legend">
			<span class="group">Indo-European</span>
			{#each familyKeys.filter((k) => BRANCHES[k].ie) as key (key)}
				<span><i style:background={BRANCHES[key].color}></i>{BRANCHES[key].label}</span>
			{/each}
			<span class="group">Everything else</span>
			{#each familyKeys.filter((k) => !BRANCHES[k].ie) as key (key)}
				<span><i style:background={BRANCHES[key].color}></i>{BRANCHES[key].label}</span>
			{/each}
		</div>
	{:else if kind === 'world'}
		<div class="map">
			<Atlas
				panel="world"
				label="Europe, Africa and Asia coloured by language family, with Indo-European as one block"
				fill={byFamily}
				labels={WORLD_LABELS}
				dots={pockets('world')}
			/>
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('world', 1000)}><span></span>1,000 km</div>
		</div>
		<div class="legend">
			{#each worldKeys as key (key)}
				<span class={[key === 'indoeuropean' && 'lead']}><i style:background={FAMILIES[key].color}></i>{FAMILIES[key].label}</span>
			{/each}
		</div>
	{:else if kind === 'sacred'}
		<div class="maps">
			{#each /** @type {const} */ (['europe', 'india']) as panel (panel)}
				<div class="map">
					<p class="title">{panel === 'europe' ? 'Europe' : 'South Asia'}</p>
					<Atlas
						{panel}
						label="Pilgrimage sites and routes in {panel === 'europe' ? 'Europe' : 'South Asia'}"
						fill={scope}
						dots={SACRED[panel].sites.map((s) => ({
							at: /** @type {[number, number]} */ (s.at),
							text: s.name,
							big: s.big,
							side: /** @type {'left' | 'right'} */ (s.side ?? 'right')
						}))}
						routes={SACRED[panel].routes.map((points) => ({ points: /** @type {[number, number][]} */ (points) }))}
					/>
				</div>
			{/each}
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('europe', 1000)}><span></span>1,000 km on both maps</div>
		</div>
	{:else if kind === 'isles'}
		<div class="maps">
			<div class="map">
				<p class="title">Britain</p>
				<Atlas
					panel="britain"
					label="Britain and Ireland, by religious tradition"
					fill={byBelief}
					labels={[
						{ at: [-1.7, 52.8], text: 'England', size: 13 },
						{ at: [-4.3, 56.9], text: 'Scotland', size: 11 },
						{ at: [-3.7, 52.2], text: 'Wales', size: 9 },
						{ at: [-8.1, 53.1], text: 'Ireland', size: 12 },
						{ at: [2.6, 49.3], text: 'France', size: 12 },
						{ at: [1.4, 51.05], text: 'Strait of Dover', sub: '33 km', size: 9.5 }
					]}
				/>
			</div>
			<div class="map">
				<p class="title">Sri Lanka</p>
				<Atlas
					panel="lanka"
					label="Sri Lanka and south India, by religion"
					fill={byBelief}
					labels={[
						{ at: [80.75, 7.6], text: 'Sri Lanka', size: 13 },
						{ at: [78.3, 11.2], text: 'Tamil Nadu', size: 12 },
						{ at: [76.4, 10.3], text: 'Kerala', size: 10 },
						{ at: [79.55, 10.05], text: 'Palk Strait', sub: '53 km', size: 9.5 }
					]}
					routes={[{ points: [[79.42, 9.17], [79.6, 9.12], [79.85, 9.08]], color: '#5c4a33', solid: true }]}
					dots={[{ at: [79.42, 9.18], text: "Adam's Bridge", side: 'left', color: '#5c4a33' }]}
				/>
			</div>
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('britain', 200)}><span></span>200 km on both maps</div>
			<div class="legend inline">
				{#each Object.values(FAITH) as item (item.label)}
					<span><i style:background={item.color}></i>{item.label}</span>
				{/each}
			</div>
		</div>
	{:else if kind === 'china'}
		<div class="maps">
			{#each /** @type {const} */ (['europe', 'india', 'china']) as panel (panel)}
				<div class="map">
					<p class="title">{{ europe: 'Europe', india: 'South Asia', china: 'China' }[panel]}</p>
					<Atlas
						{panel}
						label="{{ europe: 'Europe', india: 'South Asia', china: 'China' }[panel]}, coloured by main language"
						fill={withChina}
						labels={panel === 'china' ? endonyms('china') : []}
					/>
				</div>
			{/each}
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('europe', 1000)}><span></span>1,000 km on all three maps</div>
		</div>
	{:else if kind === 'steppe'}
		<div class="map">
			<Atlas
				panel="steppe"
				label="Indo-European languages spreading from the steppe into Europe and South Asia"
				fill={ieOnly}
				labels={[
					{ at: [47, 50.6], text: 'The steppe', sub: 'c. 3500 BC', size: 13 },
					{ at: [8, 46.2], text: 'Europe', sub: 'from c. 3000 BC', size: 14 },
					{ at: [79, 22.5], text: 'South Asia', sub: 'from c. 1800 BC', size: 14 },
					{ at: [104, 34], text: 'China', size: 14 }
				]}
				routes={[
					{ points: [[42, 48.5], [32, 49], [24, 50], [17, 50.5]], arrow: true },
					{ points: [[52, 48], [59, 44], [64, 39.5], [68.5, 35.5], [73, 31.5]], arrow: true }
				]}
			/>
		</div>
		<div class="foot">
			<div class="scale" style:--w={scale('steppe', 1000)}><span></span>1,000 km</div>
			<div class="legend inline">
				<span><i style:background={BRANCHES.indoaryan.color}></i>Indo-European today, shaded by branch</span>
			</div>
		</div>
	{/if}

	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>

<style>
	.spread {
		margin: 2.25rem 0 2.5rem;
	}

	.maps {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.9rem;
	}

	.trio .maps {
		grid-template-columns: repeat(3, 1fr);
		gap: 0.6rem;
	}

	.isles .maps {
		max-width: 760px;
		margin-inline: auto;
	}

	.map {
		min-width: 0;
	}

	.title {
		margin: 0 0 0.35rem;
		color: var(--ink);
		font-size: 0.85rem;
		font-weight: 600;
	}

	/* The foot shares the maps' columns, so a scale bar's percentage is of one map. */
	.foot {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: start;
		gap: 0.6rem 0.9rem;
		margin-top: 0.6rem;
	}

	.trio .foot {
		grid-template-columns: repeat(3, 1fr);
		gap: 0.6rem;
	}

	.solo .foot {
		grid-template-columns: 1fr;
	}

	.solo .foot > :not(.scale) {
		justify-self: start;
	}

	.foot > :not(.scale) {
		justify-self: end;
	}

	.isles .foot {
		max-width: 760px;
		margin-inline: auto;
	}

	/* The bar is as long as the named distance on one map column. */
	.scale {
		color: var(--ink-3);
		font-size: 0.75rem;
	}

	.scale span {
		display: block;
		width: var(--w);
		height: 5px;
		margin-bottom: 0.3rem;
		border: 1px solid var(--ink-3);
		border-top: 0;
	}

	.overlay {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		color: var(--ink-3);
		font-size: 0.8rem;
	}

	.overlay span {
		margin-right: 0.2rem;
	}

	.toggle {
		padding: 0.4rem 0.8rem;
		border: 1px solid var(--rule);
		border-radius: 999px;
		background: var(--card, transparent);
		color: var(--ink);
		font-size: 0.8rem;
		cursor: pointer;
		transition: border-color 160ms ease;
	}

	.toggle:hover,
	.toggle[aria-pressed='true'] {
		border-color: #7a2e1f;
	}

	.toggle[aria-pressed='true'] {
		background: #7a2e1f;
		color: #fff;
	}

	.toggle:focus-visible {
		outline: 2px solid #7a2e1f;
		outline-offset: 2px;
	}

	.legend .lead {
		color: var(--ink);
		font-weight: 600;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1rem;
		margin: 0.8rem 0 0;
		padding: 0;
		list-style: none;
		color: var(--ink-3);
		font-size: 0.75rem;
	}

	.legend.inline {
		margin: 0;
	}

	.legend .group {
		flex-basis: 100%;
		color: var(--ink);
		font-weight: 600;
	}

	.legend .group:not(:first-child) {
		margin-top: 0.3rem;
	}

	.legend i {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		margin-right: 0.35rem;
		border-radius: 2px;
		vertical-align: -0.08rem;
	}

	figcaption {
		max-width: 680px;
		margin: 0.85rem auto 0;
		color: var(--ink-3);
		font-size: 0.82rem;
		line-height: 1.5;
	}

	@media (max-width: 720px) {
		.maps,
		.trio .maps,
		.foot,
		.trio .foot {
			grid-template-columns: 1fr;
		}

		.foot > :not(.scale) {
			justify-self: start;
		}
	}
</style>
