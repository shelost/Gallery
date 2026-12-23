<script>
	/** Seven Hebrew names and what the rest of the world made of them. */
	const NAMES = [
		{ he: 'יוֹחָנָן', roman: 'Yoḥanan', means: 'God is gracious', kids: ['John', 'Juan', 'Jean', 'João', 'Johann', 'Hans', 'Giovanni', 'Ivan', 'Jan', 'Seán', 'Yohannes', 'Yaḥyā'] },
		{ he: 'מִרְיָם', roman: 'Miryam', means: 'meaning uncertain', kids: ['Mary', 'María', 'Marie', 'Maria', 'Maryam', 'Mariam', 'Marija', 'Mia', 'Maryse', 'Miriam'] },
		{ he: 'יוֹסֵף', roman: 'Yosef', means: 'he will add', kids: ['Joseph', 'José', 'Giuseppe', 'Józef', 'Josef', 'Yusuf', 'Youssef', 'Osip', 'Pepe'] },
		{ he: 'יַעֲקֹב', roman: 'Yaʿaqov', means: 'he holds the heel', kids: ['Jacob', 'James', 'Jacques', 'Diego', 'Santiago', 'Giacomo', 'Jakub', 'Yakov', 'Yaʿqūb'] },
		{ he: 'דָּוִד', roman: 'David', means: 'beloved', kids: ['David', 'Davide', 'Dávid', 'Dafydd', 'Dawit', 'Dāwūd', 'Daoud'] },
		{ he: 'מֹשֶׁה', roman: 'Moshe', means: 'drawn out', kids: ['Moses', 'Moisés', 'Moïse', 'Mosè', 'Mūsā', 'Musa'] },
		{ he: 'אַבְרָהָם', roman: 'Avraham', means: 'father of many', kids: ['Abraham', 'Abrão', 'Ibrāhīm', 'Ibrahim', 'Avram', 'Bram'] }
	];
</script>

<div class="names">
	{#each NAMES as n (n.roman)}
		<div class="name">
			<p class="root"><span class="he" lang="he">{n.he}</span> <span class="roman">{n.roman}</span> <span class="means">“{n.means}”</span></p>
			<p class="kids">
				{#each n.kids as k, i (k)}<span>{k}</span>{#if i < n.kids.length - 1}<span class="dot"> · </span>{/if}{/each}
			</p>
		</div>
	{/each}
</div>

<style>
	.names {
		max-width: 820px;
		margin: 2rem auto 2.5rem;
		border-top: 1px solid var(--rule);
	}

	.names .name {
		padding: 0.8rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.names .name :where(p) {
		margin: 0;
	}

	.names .root {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		align-items: baseline;
	}

	.names .he {
		color: light-dark(#355a9e, #709ae3);
		font-family: 'SBL Hebrew', 'Times New Roman', serif;
		font-size: 1.5rem;
	}

	.names .roman {
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.1rem;
		font-style: italic;
	}

	.names .means {
		color: var(--ink-3);
		font-size: 0.8rem;
	}

	.names .kids {
		margin-top: 0.3rem;
		color: var(--ink-2);
		font-size: 0.95rem;
		line-height: 1.6;
	}

	.names .dot {
		color: var(--ink-3);
	}
</style>
