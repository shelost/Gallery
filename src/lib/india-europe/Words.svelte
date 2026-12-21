<script>
	/** Words Sanskrit and the European languages inherited from the same ancestor. */
	const ROWS = [
		{ gloss: 'god', pie: '*deywós', sa: 'देव', tr: 'deva', la: 'deus', gr: '—', en: 'Tues-day (Tīw)' },
		{ gloss: 'king', pie: '*h₃rḗǵs', sa: 'राजन्', tr: 'rājan', la: 'rēx', gr: '—', en: 'rich' },
		{ gloss: 'queen', pie: '*h₃rēǵnih₂', sa: 'राज्ञी', tr: 'rājñī', la: 'rēgīna', gr: '—', en: '—' },
		{ gloss: 'great', pie: '*méǵh₂s', sa: 'महा', tr: 'mahā', la: 'magnus', gr: 'mégas', en: 'much' },
		{ gloss: 'sky father', pie: '*dyḗws ph₂tḗr', sa: 'द्यौष्पिता', tr: 'Dyauṣ Pitā', la: 'Iuppiter', gr: 'Zeû páter', en: '—' },
		{ gloss: 'mother', pie: '*méh₂tēr', sa: 'मातृ', tr: 'mātṛ', la: 'māter', gr: 'mḗtēr', en: 'mother' },
		{ gloss: 'father', pie: '*ph₂tḗr', sa: 'पितृ', tr: 'pitṛ', la: 'pater', gr: 'patḗr', en: 'father' },
		{ gloss: 'brother', pie: '*bʰréh₂tēr', sa: 'भ्रातृ', tr: 'bhrātṛ', la: 'frāter', gr: 'phrā́tēr', en: 'brother' },
		{ gloss: 'widow', pie: '*h₁widʰéwh₂', sa: 'विधवा', tr: 'vidhavā', la: 'vidua', gr: '—', en: 'widow' },
		{ gloss: 'name', pie: '*h₁nómn̥', sa: 'नामन्', tr: 'nāman', la: 'nōmen', gr: 'ónoma', en: 'name' },
		{ gloss: 'new', pie: '*néwos', sa: 'नव', tr: 'nava', la: 'novus', gr: 'néos', en: 'new' },
		{ gloss: 'three', pie: '*tréyes', sa: 'त्रयः', tr: 'trayaḥ', la: 'trēs', gr: 'treîs', en: 'three' },
		{ gloss: 'fire', pie: '*h₁n̥gʷnis', sa: 'अग्नि', tr: 'agni', la: 'ignis', gr: '—', en: '—' },
		{ gloss: 'horse', pie: '*h₁éḱwos', sa: 'अश्व', tr: 'aśva', la: 'equus', gr: 'híppos', en: '—' },
		{ gloss: 'yoke', pie: '*yugóm', sa: 'युग', tr: 'yuga', la: 'iugum', gr: 'zugón', en: 'yoke' },
		{ gloss: 'know, see', pie: '*weyd-', sa: 'वेद', tr: 'veda', la: 'videō', gr: 'oîda', en: 'wit' }
	];
</script>

<div class="equation" role="img" aria-label="devarāja, god-king, is built from the same two roots as Latin deus and rex">
	<div class="side">
		<span class="script" lang="sa">देवराज</span>
		<span class="word">deva&thinsp;·&thinsp;rāja</span>
	</div>
	<span class="equals" aria-hidden="true">=</span>
	<div class="side">
		<span class="script">&nbsp;</span>
		<span class="word">deus&thinsp;·&thinsp;rēx</span>
	</div>
	<p class="roots">Both from <i>*deywós</i>, “god”, and <i>*h₃rḗǵs</i>, “king”</p>
</div>

<div class="wrap" tabindex="-1">
	<table>
		<thead>
			<tr>
				<th scope="col"></th>
				<th scope="col">Sanskrit</th>
				<th scope="col">Latin</th>
				<th scope="col">Greek</th>
				<th scope="col">English</th>
				<th scope="col" class="pie">Reconstructed root</th>
			</tr>
		</thead>
		<tbody>
			{#each ROWS as row (row.gloss)}
				<tr>
					<th scope="row">{row.gloss}</th>
					<td class="sa"><span lang="sa">{row.sa}</span> <i>{row.tr}</i></td>
					<td><i>{row.la}</i></td>
					<td class:none={row.gr === '—'}><i>{row.gr}</i></td>
					<td class:none={row.en === '—'}>{row.en}</td>
					<td class="pie"><i>{row.pie}</i></td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.equation {
		display: grid;
		grid-template-columns: auto auto auto;
		justify-content: center;
		align-items: end;
		gap: 0 clamp(0.6rem, 3vw, 2.5rem);
		margin: 2.5rem auto 1.75rem;
		text-align: center;
	}

	.side {
		display: grid;
		gap: 0.2rem;
	}

	.script {
		color: var(--ink-3);
		font-size: clamp(1.1rem, 3vw, 1.5rem);
		line-height: 1.2;
	}

	.word,
	.equals {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: clamp(1.5rem, 6.6vw, 3.6rem);
		font-style: italic;
		line-height: 1;
		color: var(--ink);
	}

	.equals {
		font-style: normal;
		color: #a5452e;
	}

	.roots {
		grid-column: 1 / -1;
		margin: 0.9rem 0 0;
		color: var(--ink-3);
		font-size: 0.85rem;
	}

	.wrap {
		max-width: 760px;
		margin: 0 auto 2.25rem;
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.88rem;
		font-variant-numeric: lining-nums;
	}

	/* Doubled class beats the essay's global .prose table boxes. */
	.wrap.wrap :is(th, td) {
		font-family: inherit;
		font-size: 0.88rem;
		letter-spacing: 0;
		box-shadow: none;
		border: 0;
		border-radius: 0;
		padding: 0.42rem 0.75rem 0.42rem 0;
		text-align: left;
		white-space: nowrap;
	}

	.wrap.wrap :is(th, td) {
		border-bottom: 1px solid var(--rule);
	}

	.wrap.wrap thead th {
		color: var(--ink-3);
		font-size: 0.75rem;
		font-weight: 500;
	}

	.wrap.wrap tbody th {
		color: var(--ink-3);
		font-weight: 400;
	}

	td i {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
	}

	.sa span {
		margin-right: 0.3rem;
		color: #a5452e;
	}

	.none {
		color: var(--ink-3);
	}

	.pie {
		color: var(--ink-3);
	}
</style>
