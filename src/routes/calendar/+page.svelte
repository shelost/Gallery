<script>
	import { onMount } from 'svelte';
	import {
		store,
		ymd,
		parseDay,
		addDays,
		minutesOf,
		nowET,
		googleAccounts,
		connectGoogle,
		removeGoogle,
		listCalendars,
		listEvents,
		todoistTasks,
		workouts as loadWorkouts
	} from '$lib/organizer/sources.js';

	const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
	const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	const HOUR = 44;

	let ready = $state(false);
	let clientId = $state('');
	let todoistToken = $state('');
	let sheetId = $state('');
	let accounts = $state([]);
	let expired = $state([]);
	let calendars = $state([]);
	let hiddenOverride = $state({});
	let eventsByKey = $state({});
	let todos = $state(null);
	let todoError = $state('');
	let lifts = $state([]);
	let view = $state('day');
	let cur = $state(new Date());
	let now = $state(nowET());
	let error = $state('');
	let loading = $state(0);
	let lastSync = $state(0);
	let sheet = $state(null); // 'settings' | 'todos' | event object
	let draftClient = $state('');
	let draftTodoist = $state('');
	let draftSheet = $state('');

	const fmtT = (m) => {
		let h = Math.floor(m / 60) % 24;
		const mi = m % 60;
		const ap = h < 12 ? 'am' : 'pm';
		h = h % 12 || 12;
		return h + (mi ? ':' + String(mi).padStart(2, '0') : '') + ap;
	};
	const weekStart = (d) => addDays(d, -d.getDay());
	const isShown = (c) => (c.id in hiddenOverride ? !hiddenOverride[c.id] : c.shown);
	const shownCals = $derived(calendars.filter(isShown));
	const connected = $derived(accounts.length > 0);

	function rangeWeeks() {
		if (view === 'month') {
			const f = new Date(cur.getFullYear(), cur.getMonth(), 1);
			const s = weekStart(f);
			return Array.from({ length: 6 }, (_, i) => ymd(addDays(s, i * 7)));
		}
		return [ymd(weekStart(cur))];
	}

	async function fetchRange() {
		const weeks = rangeWeeks();
		const jobs = [];
		for (const c of shownCals)
			for (const w of weeks) {
				const key = c.id + '|' + w;
				if (eventsByKey[key]) continue;
				eventsByKey[key] = [];
				jobs.push(
					listEvents(c, w, ymd(addDays(parseDay(w), 7)))
						.then((list) => (eventsByKey[key] = list))
						.catch((e) => {
							delete eventsByKey[key];
							if (e.code === 'expired') markExpired(c.account);
							else error = 'Some events could not load: ' + e.message;
						})
				);
			}
		if (!jobs.length) return;
		loading++;
		await Promise.all(jobs);
		loading--;
		lastSync = Date.now();
	}

	function markExpired(email) {
		if (!expired.includes(email)) expired = [...expired, email];
	}

	function eventsOn(day) {
		const w = ymd(weekStart(parseDay(day)));
		const out = [];
		for (const c of shownCals) {
			for (const e of eventsByKey[c.id + '|' + w] || []) {
				const sd = e.start.slice(0, 10);
				const ed = e.end.slice(0, 10);
				if (e.allDay ? sd <= day && day < ed : sd === day || (sd < day && day <= ed && minutesOf(e.end) > 0))
					out.push(e);
			}
		}
		return out.sort((a, b) => (b.allDay ? 1 : 0) - (a.allDay ? 1 : 0) || a.start.localeCompare(b.start));
	}

	const liftsOn = (day) => lifts.filter((l) => l.day === day);
	const todosOn = (day) => (todos || []).filter((t) => t.due === day);

	async function syncAll(force = false) {
		error = '';
		accounts = googleAccounts();
		if (force) eventsByKey = {};
		if (accounts.length) {
			try {
				const r = await listCalendars();
				calendars = r.calendars;
				r.expired.forEach(markExpired);
			} catch (e) {
				error = e.message;
			}
		}
		await fetchRange();
		if (todoistToken) {
			todoError = '';
			todoistTasks(todoistToken)
				.then((t) => (todos = t))
				.catch((e) => (todoError = e.message));
		}
		if (sheetId) loadWorkouts(sheetId).then((w) => (lifts = w)).catch((e) => (error = e.message));
	}

	async function addAccount(hint) {
		if (!clientId) {
			sheet = 'settings';
			return;
		}
		try {
			await connectGoogle(clientId, hint);
			expired = expired.filter((x) => x !== hint);
			await syncAll(true);
		} catch (e) {
			error = 'Google sign-in did not finish: ' + e.message;
		}
	}

	function saveSettings() {
		clientId = draftClient.trim();
		todoistToken = draftTodoist.trim();
		sheetId = draftSheet.trim();
		store.set('org-client-id', clientId);
		store.set('org-todoist', todoistToken);
		store.set('org-sheet', sheetId);
		sheet = null;
		syncAll(true);
	}

	function toggleCal(c) {
		hiddenOverride = { ...hiddenOverride, [c.id]: isShown(c) };
		store.set('org-hidden', hiddenOverride);
		fetchRange();
	}

	function step(n) {
		if (view === 'month') cur = new Date(cur.getFullYear(), cur.getMonth() + n, 1);
		else cur = addDays(cur, n * (view === 'week' ? 7 : 1));
		fetchRange();
	}
	function goToday() {
		cur = parseDay(nowET().day);
		fetchRange();
	}
	function setView(v) {
		view = v;
		store.set('org-view', v);
		fetchRange();
	}
	function openDay(day) {
		cur = parseDay(day);
		setView('day');
	}

	// week timeline layout: side-by-side columns for overlapping events
	function layoutDay(day) {
		const evs = eventsOn(day)
			.filter((e) => !e.allDay)
			.map((e) => ({
				e,
				s: e.start.slice(0, 10) === day ? minutesOf(e.start) : 0,
				f: e.end.slice(0, 10) === day ? Math.max(minutesOf(e.end), minutesOf(e.start) + 20) : 1440
			}));
		let cluster = [];
		let end = -1;
		const flush = () => {
			const cols = [];
			for (const it of cluster) {
				let i = cols.findIndex((c) => c <= it.s);
				if (i < 0) i = cols.length;
				cols[i] = it.f;
				it.col = i;
			}
			cluster.forEach((it) => (it.n = cols.length));
			cluster = [];
		};
		for (const it of evs) {
			if (it.s >= end) flush();
			cluster.push(it);
			end = Math.max(end, it.f);
		}
		flush();
		return evs;
	}

	let tx = 0,
		ty = 0;
	const touchStart = (ev) => {
		tx = ev.touches[0].clientX;
		ty = ev.touches[0].clientY;
	};
	const touchEnd = (ev) => {
		const dx = ev.changedTouches[0].clientX - tx;
		const dy = ev.changedTouches[0].clientY - ty;
		if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
	};

	let scroller = $state();
	$effect(() => {
		if (view === 'week' && scroller) scroller.scrollTop = 7.5 * HOUR;
	});

	onMount(() => {
		clientId = store.get('org-client-id', '') || import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
		todoistToken = store.get('org-todoist', '');
		sheetId = store.get('org-sheet', '');
		hiddenOverride = store.get('org-hidden', {});
		const v = store.get('org-view', 'day');
		if (['day', 'week', 'month'].includes(v)) view = v;
		cur = parseDay(nowET().day);
		ready = true;
		syncAll();
		const t = setInterval(() => (now = nowET()), 60000);
		const onKey = (e) => {
			if (sheet) return;
			if (e.key === 'ArrowLeft') step(-1);
			if (e.key === 'ArrowRight') step(1);
		};
		const onFocus = () => {
			if (Date.now() - lastSync > 5 * 60000) syncAll(true);
		};
		addEventListener('keydown', onKey);
		addEventListener('focus', onFocus);
		return () => {
			clearInterval(t);
			removeEventListener('keydown', onKey);
			removeEventListener('focus', onFocus);
		};
	});

	const day = $derived(ymd(cur));
	const relLabel = $derived.by(() => {
		const t = now.day;
		if (day === t) return 'Today';
		if (day === ymd(addDays(parseDay(t), 1))) return 'Tomorrow';
		if (day === ymd(addDays(parseDay(t), -1))) return 'Yesterday';
		return '';
	});
	const todoGroups = $derived.by(() => {
		if (!todos) return [];
		const t = now.day;
		const wk = ymd(addDays(parseDay(t), 7));
		const g = [
			{ name: 'Overdue', items: todos.filter((x) => x.due && x.due < t) },
			{ name: 'Today', items: todos.filter((x) => x.due === t) },
			{ name: 'Next 7 days', items: todos.filter((x) => x.due && x.due > t && x.due <= wk) },
			{ name: 'Later', items: todos.filter((x) => x.due && x.due > wk) },
			{ name: 'No date', items: todos.filter((x) => !x.due) }
		];
		g.forEach((x) => x.items.sort((a, b) => (a.due || '').localeCompare(b.due || '') || b.priority - a.priority));
		return g.filter((x) => x.items.length);
	});
</script>

<svelte:head>
	<title>Organizer</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="theme-color" content="#ffffff" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#snippet todoList()}
	<div class="todo-head">
		<h2>Todos</h2>
		{#if todos}<span>{todos.length}</span>{/if}
	</div>
	{#if !todoistToken}
		<p class="muted">Add your Todoist token in Settings to see your list here.</p>
	{:else if todoError}
		<p class="muted">{todoError}</p>
	{:else if !todos}
		<p class="muted">Loading…</p>
	{:else if !todos.length}
		<p class="muted">Nothing on your list.</p>
	{:else}
		{#each todoGroups as g}
			<h3 class:late={g.name === 'Overdue'}>{g.name}</h3>
			<ul>
				{#each g.items as t}
					<li>
						<a href={t.url} target="_blank" rel="noopener">
							<i class="ring p{t.priority}"></i>
							<span>{t.title}</span>
							{#if t.due && g.name !== 'Today'}<small
									>{parseDay(t.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small
								>{/if}
						</a>
					</li>
				{/each}
			</ul>
		{/each}
	{/if}
{/snippet}

<div class="org" class:wide={view !== 'day'}>
	{#if !ready}
		<div class="center muted">Loading…</div>
	{:else}
		<aside class="side">{@render todoList()}</aside>

		<main>
			<div class="top">
				<div class="seg" role="group" aria-label="View">
					{#each ['day', 'week', 'month'] as v}
						<button aria-pressed={view === v} onclick={() => setView(v)}>{v[0].toUpperCase() + v.slice(1)}</button>
					{/each}
				</div>
				<span class="sp"></span>
				<button class="ib" aria-label="Previous" onclick={() => step(-1)}>‹</button>
				<button class="ib today" onclick={goToday}>Today</button>
				<button class="ib" aria-label="Next" onclick={() => step(1)}>›</button>
				<button class="ib mob" aria-label="Todos" onclick={() => (sheet = 'todos')}>☰</button>
				<button
					class="ib"
					aria-label="Settings"
					onclick={() => {
						draftClient = clientId;
						draftTodoist = todoistToken;
						draftSheet = sheetId;
						sheet = 'settings';
					}}>⋯</button
				>
			</div>

			{#if expired.length}
				<div class="banner">
					{#each expired as email}
						<button onclick={() => addAccount(email)}>Reconnect {email}</button>
					{/each}
				</div>
			{/if}
			{#if error}<div class="banner err">{error}</div>{/if}

			{#if !connected}
				<section class="welcome">
					<h1>Your organizer</h1>
					<p>
						Sign in with Google to see your calendars. Nothing is stored on this site: your events and todos load
						in this browser only.
					</p>
					{#if clientId}
						<button class="primary" onclick={() => addAccount()}>Sign in with Google</button>
					{:else}
						<button class="primary" onclick={() => (sheet = 'settings')}>Set up</button>
						<p class="muted small">First paste the Google client ID for this site in Settings.</p>
					{/if}
				</section>
			{:else if view === 'day'}
				<div class="dayview" ontouchstart={touchStart} ontouchend={touchEnd}>
					<div class="head">
						<div class="eyebrow">{relLabel ? relLabel + ', ' : ''}{DOW[cur.getDay()]}</div>
						<h1>{MON[cur.getMonth()]} {cur.getDate()}</h1>
					</div>
					{#if liftsOn(day).length || todosOn(day).length}
						<div class="log">
							{#if todosOn(day).length}<span class="pill"><i style="--c:#d1453b"></i>Todos <b>{todosOn(day).length}</b></span>{/if}
							{#if liftsOn(day).length}<span class="pill"
									><i style="--c:#2e6f8e"></i>Workout <b>{liftsOn(day).map((l) => l.exercise).join(', ')}</b></span
								>{/if}
						</div>
					{/if}
					{#each eventsOn(day).filter((e) => e.allDay) as e}
						<button class="ad" style="--c:{e.color}" onclick={() => (sheet = e)}>{e.title}</button>
					{/each}
					<div class="agenda">
						{#each eventsOn(day).filter((e) => !e.allDay) as e, i}
							{@const st = e.start.slice(0, 10) === day ? minutesOf(e.start) : 0}
							{@const past = day < now.day || (day === now.day && e.end.slice(0, 10) === day && minutesOf(e.end) <= now.min)}
							{#if day === now.day && st > now.min && (i === 0 || (eventsOn(day).filter((x) => !x.allDay)[i - 1].start.slice(0, 10) === day ? minutesOf(eventsOn(day).filter((x) => !x.allDay)[i - 1].start) : 0) <= now.min)}
								<div class="now"><span>{fmtT(now.min)}</span><hr /></div>
							{/if}
							<button class="it" class:past class:pend={e.pending} style="--c:{e.color}" onclick={() => (sheet = e)}>
								<span class="t">{fmtT(st)}</span><span class="d"></span>
								<span class="n"
									>{e.title}<small
										>{fmtT(minutesOf(e.start))} – {fmtT(minutesOf(e.end))}{e.place ? ' · ' + e.place : ''}{e.pending
											? ' · not answered'
											: ''}</small
									></span
								>
							</button>
						{:else}
							{#if !eventsOn(day).length}<p class="muted pad">{loading ? 'Loading…' : 'Nothing scheduled.'}</p>{/if}
						{/each}
					</div>
					{#if liftsOn(day).length}
						<h3 class="sub">Workout</h3>
						<ul class="lifts">
							{#each liftsOn(day) as l}
								<li>
									<span>{l.exercise}</span><span class="muted">{l.sets || '—'}</span><b>{l.weight || '—'}</b>
									{#if l.ambiguous}<em>Ambiguous</em>{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{:else if view === 'week'}
				{@const ws = weekStart(cur)}
				{@const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i))}
				<div class="head">
					<div class="eyebrow">Week of</div>
					<h1>{MON[ws.getMonth()].slice(0, 3)} {ws.getDate()}</h1>
				</div>
				<div class="wk" ontouchstart={touchStart} ontouchend={touchEnd}>
					<div class="wk-row wk-heads">
						<div class="gut"></div>
						{#each days as d}
							<button class="wk-day" class:is-today={ymd(d) === now.day} onclick={() => openDay(ymd(d))}>
								<small>{DOW[d.getDay()].slice(0, 3)}</small><b>{d.getDate()}</b>
							</button>
						{/each}
					</div>
					<div class="wk-row wk-all">
						<div class="gut"><small>all day</small></div>
						{#each days as d}
							<div class="cell">
								{#each eventsOn(ymd(d)).filter((e) => e.allDay) as e}
									<button class="chip" style="--c:{e.color}" onclick={() => (sheet = e)}>{e.title}</button>
								{/each}
								{#each liftsOn(ymd(d)).slice(0, 1) as _}
									<span class="chip lift">Workout</span>
								{/each}
							</div>
						{/each}
					</div>
					<div class="wk-scroll" bind:this={scroller}>
						<div class="wk-row" style="height:{24 * HOUR}px">
							<div class="gut hours">
								{#each Array(24) as _, h}<span style="top:{h * HOUR}px">{h ? fmtT(h * 60) : ''}</span>{/each}
							</div>
							{#each days as d}
								{@const dd = ymd(d)}
								<div class="col">
									{#each Array(24) as _, h}<i class="hl" style="top:{h * HOUR}px"></i>{/each}
									{#each layoutDay(dd) as it}
										<button
											class="blk"
											class:past={dd < now.day || (dd === now.day && it.f <= now.min)}
											style="--c:{it.e.color};top:{(it.s / 60) * HOUR}px;height:{Math.max(
												((it.f - it.s) / 60) * HOUR - 2,
												16
											)}px;left:{(it.col / it.n) * 100}%;width:{100 / it.n}%"
											onclick={() => (sheet = it.e)}
										>
											<b>{it.e.title}</b><small>{fmtT(it.s)}</small>
										</button>
									{/each}
									{#if dd === now.day}<div class="nowline" style="top:{(now.min / 60) * HOUR}px"></div>{/if}
								</div>
							{/each}
						</div>
					</div>
				</div>
			{:else}
				{@const f = new Date(cur.getFullYear(), cur.getMonth(), 1)}
				{@const st = weekStart(f)}
				{@const n = Math.ceil((f.getDay() + new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate()) / 7) * 7}
				<div class="head">
					<div class="eyebrow">{cur.getFullYear()}</div>
					<h1>{MON[cur.getMonth()]}</h1>
				</div>
				<div class="dow">{#each DOW as d}<span>{d[0]}</span>{/each}</div>
				<div class="mon" ontouchstart={touchStart} ontouchend={touchEnd}>
					{#each Array(n) as _, i}
						{@const d = addDays(st, i)}
						{@const dd = ymd(d)}
						{@const evs = eventsOn(dd)}
						<button class="mcell" class:out={d.getMonth() !== cur.getMonth()} class:is-today={dd === now.day} onclick={() => openDay(dd)}>
							<span class="num">{d.getDate()}</span>
							<span class="dots">
								{#each [...new Set(evs.map((e) => e.color))] as c}<i style="--c:{c}"></i>{/each}
								{#if liftsOn(dd).length}<i style="--c:#2e6f8e" class="sq"></i>{/if}
							</span>
							<span class="mlist">
								{#each evs.slice(0, 3) as e}<em style="--c:{e.color}">{e.title}</em>{/each}
								{#if evs.length > 3}<em class="more">+{evs.length - 3}</em>{/if}
							</span>
						</button>
					{/each}
				</div>
			{/if}

			{#if connected}
				<footer class="muted">
					{loading ? 'Updating…' : lastSync ? 'Updated ' + fmtT(nowET().min) : ''} · Times in Eastern ·
					<button class="link" onclick={() => syncAll(true)}>Refresh</button>
				</footer>
			{/if}
		</main>
	{/if}
</div>

{#if sheet}
	<div class="scrim" role="presentation" onclick={() => (sheet = null)}></div>
	<div class="sheet" role="dialog" aria-modal="true">
		<div class="bar"></div>
		{#if sheet === 'todos'}
			{@render todoList()}
		{:else if sheet === 'settings'}
			<h2>Settings</h2>
			<h4>Google accounts</h4>
			{#each accounts as a}
				<div class="row">
					<span>{a.email}</span>
					<button
						class="link"
						onclick={() => {
							removeGoogle(a.email);
							syncAll(true);
						}}>Remove</button
					>
				</div>
			{/each}
			<button class="secondary" onclick={() => addAccount()} disabled={!clientId}>Add a Google account</button>
			{#if calendars.length}
				<h4>Calendars</h4>
				{#each calendars as c}
					<button class="calrow" style="--c:{c.color}" aria-pressed={isShown(c)} onclick={() => toggleCal(c)}>
						<i></i><span>{c.name}</span><small>{c.account}</small>
					</button>
				{/each}
			{/if}
			<h4>Connections</h4>
			<label>Google client ID<input bind:value={draftClient} placeholder="….apps.googleusercontent.com" /></label>
			<label>Todoist API token<input bind:value={draftTodoist} type="password" autocomplete="off" /></label>
			<label>Workout sheet ID<input bind:value={draftSheet} placeholder="From the sheet's link" /></label>
			<p class="muted small">These stay in this browser only. This page only reads your data and never changes it.</p>
			<button class="primary" onclick={saveSettings}>Save</button>
		{:else}
			{@const e = sheet}
			<h2>{e.title}</h2>
			<p>{parseDay(e.start).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
			<p>{e.allDay ? 'All day' : fmtT(minutesOf(e.start)) + ' – ' + fmtT(minutesOf(e.end))}</p>
			{#if e.place}<p>{e.place}</p>{/if}
			{#if e.pending}<p>You haven't answered this invite.</p>{/if}
			<p class="tag" style="--c:{e.color}">{e.calName}</p>
			{#if e.link}<a class="secondary" href={e.link} target="_blank" rel="noopener">Open in Google Calendar</a>{/if}
		{/if}
	</div>
{/if}

<style>
	.org {
		--bg: #fff;
		--ink: #141414;
		--mute: #7a828a;
		--faint: #eef1f3;
		--line: #e8ecef;
		--red: #e3120b;
		position: fixed;
		inset: 0;
		z-index: 50;
		background: var(--bg);
		color: var(--ink);
		font: 16px/1.5 Inter, system-ui, sans-serif;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: auto;
		-webkit-text-size-adjust: 100%;
	}
	@media (prefers-color-scheme: dark) {
		.org,
		.sheet {
			--bg: #0f1417;
			--ink: #eceff1;
			--mute: #8d979f;
			--faint: #1b2226;
			--line: #222b30;
		}
	}
	@media (min-width: 900px) {
		.org {
			grid-template-columns: 280px minmax(0, 1fr);
		}
	}
	* {
		box-sizing: border-box;
		min-width: 0;
	}
	button {
		font: inherit;
		color: inherit;
		background: none;
		border: 0;
		cursor: pointer;
		padding: 0;
		text-align: start;
	}
	.side {
		display: none;
		border-right: 1px solid var(--line);
		padding: 24px 20px;
		overflow: auto;
		height: 100vh;
		position: sticky;
		top: 0;
	}
	@media (min-width: 900px) {
		.side {
			display: block;
		}
		.mob {
			display: none !important;
		}
	}
	main {
		width: 100%;
		max-width: 760px;
		margin: 0 auto;
		padding: max(12px, env(safe-area-inset-top)) 20px 48px;
	}
	.wide main {
		max-width: 1180px;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 4px;
		min-height: 48px;
		position: sticky;
		top: 0;
		background: var(--bg);
		z-index: 3;
	}
	.seg {
		display: flex;
		gap: 2px;
		background: var(--faint);
		border-radius: 999px;
		padding: 3px;
	}
	.seg button {
		min-height: 34px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 500;
		color: var(--mute);
	}
	.seg button[aria-pressed='true'] {
		background: var(--bg);
		color: var(--ink);
		box-shadow: 0 1px 2px #0002;
	}
	.sp {
		flex: 1;
	}
	.ib {
		min-width: 40px;
		min-height: 40px;
		border-radius: 999px;
		display: grid;
		place-items: center;
		color: var(--mute);
		font-size: 22px;
		line-height: 1;
	}
	.ib:hover {
		background: var(--faint);
		color: var(--ink);
	}
	.ib.today {
		font-size: 14px;
		font-weight: 600;
		color: var(--red);
		padding: 0 8px;
	}
	.head {
		padding: 20px 0 6px;
	}
	.eyebrow {
		color: var(--mute);
		font-size: 14px;
		font-weight: 500;
	}
	h1 {
		font: 600 clamp(34px, 8vw, 48px) / 1.05 'Source Serif 4', Georgia, serif;
		margin: 2px 0 0;
	}
	h2 {
		font: 600 24px/1.2 'Source Serif 4', Georgia, serif;
		margin: 0;
	}
	h3 {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--mute);
		margin: 18px 0 4px;
	}
	h3.late {
		color: var(--red);
	}
	.sub {
		margin-top: 24px;
	}
	h4 {
		margin: 20px 0 6px;
		font-size: 13px;
		color: var(--mute);
		font-weight: 500;
	}
	.muted {
		color: var(--mute);
	}
	.small {
		font-size: 13px;
	}
	.pad {
		padding: 24px 0;
	}
	.center {
		display: grid;
		place-items: center;
		height: 100vh;
		grid-column: 1/-1;
	}
	.banner {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 10px 14px;
		border-radius: 12px;
		background: var(--faint);
		margin: 8px 0;
		font-size: 14px;
	}
	.banner button {
		font-weight: 600;
		color: var(--red);
	}
	.banner.err {
		color: var(--red);
	}
	.welcome {
		padding: 48px 0;
		max-width: 460px;
	}
	.welcome p {
		color: var(--mute);
	}
	.primary,
	.secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 20px;
		border-radius: 999px;
		font-weight: 600;
		margin-top: 12px;
		text-decoration: none;
	}
	.primary {
		background: var(--ink);
		color: var(--bg);
	}
	.secondary {
		background: var(--faint);
		color: var(--ink);
	}
	.secondary:disabled {
		opacity: 0.4;
	}
	.link {
		text-decoration: underline;
		text-underline-offset: 3px;
		color: var(--ink);
	}
	.todo-head {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}
	.todo-head span {
		color: var(--mute);
		font-size: 14px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.side li a,
	.sheet li a {
		display: flex;
		gap: 10px;
		align-items: baseline;
		padding: 7px 0;
		color: inherit;
		text-decoration: none;
		font-size: 14px;
		border-bottom: 1px solid var(--line);
	}
	.side li a span,
	.sheet li a span {
		flex: 1;
	}
	li small {
		color: var(--mute);
		font-size: 12px;
		white-space: nowrap;
	}
	.ring {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		border: 1.5px solid var(--mute);
		flex: none;
		transform: translateY(1px);
	}
	.ring.p4 {
		border-color: #d1453b;
	}
	.ring.p3 {
		border-color: #eb8909;
	}
	.ring.p2 {
		border-color: #246fe0;
	}
	.log {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 12px 0 4px;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 32px;
		padding: 0 12px;
		border-radius: 999px;
		background: var(--faint);
		font-size: 13px;
		color: var(--mute);
		max-width: 100%;
	}
	.pill b {
		color: var(--ink);
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.pill i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--c);
		flex: none;
	}
	.ad {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		margin-top: 8px;
		padding: 10px 14px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--c) 14%, var(--bg));
		font-weight: 500;
	}
	.agenda {
		padding: 8px 0;
	}
	.it {
		display: grid;
		grid-template-columns: 70px 10px minmax(0, 1fr);
		gap: 12px;
		align-items: baseline;
		width: 100%;
		padding: 13px 0;
		border-bottom: 1px solid var(--line);
	}
	.it .t {
		color: var(--mute);
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.it .d {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--c);
		align-self: center;
	}
	.it.pend .d {
		background: transparent;
		border: 2px solid var(--c);
	}
	.it .n {
		font-weight: 500;
	}
	.it .n small {
		display: block;
		color: var(--mute);
		font-weight: 400;
		font-size: 13px;
	}
	.past {
		opacity: 0.45;
	}
	.now {
		display: grid;
		grid-template-columns: 70px minmax(0, 1fr);
		gap: 12px;
		align-items: center;
		color: var(--red);
		font-size: 13px;
		font-weight: 600;
	}
	.now hr {
		border: 0;
		height: 2px;
		background: var(--red);
		margin: 0;
	}
	.lifts li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto auto;
		gap: 12px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
		font-size: 14px;
	}
	.lifts em {
		font-style: normal;
		font-size: 12px;
		color: #b45309;
		font-weight: 600;
	}
	/* week timeline */
	.wk {
		border: 1px solid var(--line);
		border-radius: 14px;
		overflow: hidden;
	}
	.wk-row {
		display: grid;
		grid-template-columns: 48px repeat(7, minmax(0, 1fr));
		position: relative;
	}
	.wk-heads {
		border-bottom: 1px solid var(--line);
	}
	.wk-day {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 8px 0;
	}
	.wk-day small {
		color: var(--mute);
		font-size: 12px;
	}
	.wk-day b {
		font-size: 18px;
		font-weight: 600;
		width: 32px;
		height: 32px;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.wk-day.is-today b {
		background: var(--red);
		color: #fff;
	}
	.wk-all {
		border-bottom: 1px solid var(--line);
	}
	.wk-all .cell {
		padding: 4px 2px;
		display: flex;
		flex-direction: column;
		gap: 2px;
		border-left: 1px solid var(--line);
	}
	.gut small {
		font-size: 10px;
		color: var(--mute);
		display: block;
		padding: 6px 4px;
	}
	.chip {
		font-size: 11px;
		padding: 2px 6px;
		border-radius: 6px;
		background: color-mix(in srgb, var(--c, #2e6f8e) 18%, var(--bg));
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		display: block;
		width: 100%;
	}
	.wk-scroll {
		height: calc(100vh - 290px);
		min-height: 360px;
		overflow: auto;
	}
	.hours {
		position: relative;
	}
	.hours span {
		position: absolute;
		right: 6px;
		font-size: 10px;
		color: var(--mute);
		transform: translateY(-6px);
	}
	.col {
		position: relative;
		border-left: 1px solid var(--line);
	}
	.hl {
		position: absolute;
		left: 0;
		right: 0;
		border-top: 1px solid var(--line);
	}
	.blk {
		position: absolute;
		padding: 2px 5px;
		border-radius: 6px;
		background: color-mix(in srgb, var(--c) 20%, var(--bg));
		border-left: 3px solid var(--c);
		overflow: hidden;
		font-size: 11px;
		line-height: 1.25;
		display: flex;
		flex-direction: column;
	}
	.blk b {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.blk small {
		color: var(--mute);
	}
	.nowline {
		position: absolute;
		left: 0;
		right: 0;
		height: 2px;
		background: var(--red);
		z-index: 2;
	}
	/* month */
	.dow {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		font-size: 12px;
		color: var(--mute);
		padding: 12px 0 6px;
		text-align: center;
	}
	.mon {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 2px;
	}
	.mcell {
		min-height: 64px;
		border-radius: 10px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		padding: 6px 2px;
	}
	.mcell:hover {
		background: var(--faint);
	}
	.mcell.out {
		opacity: 0.4;
	}
	.num {
		font-size: 14px;
		font-weight: 500;
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.is-today .num {
		background: var(--red);
		color: #fff;
	}
	.dots {
		display: flex;
		gap: 3px;
		flex-wrap: wrap;
		justify-content: center;
	}
	.dots i {
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--c);
	}
	.dots i.sq {
		border-radius: 1px;
	}
	.mlist {
		display: none;
	}
	@media (min-width: 900px) {
		.mcell {
			min-height: 110px;
			align-items: stretch;
		}
		.num {
			align-self: center;
		}
		.dots {
			display: none;
		}
		.mlist {
			display: flex;
			flex-direction: column;
			gap: 2px;
		}
		.mlist em {
			font-style: normal;
			font-size: 11px;
			padding: 1px 5px;
			border-radius: 5px;
			background: color-mix(in srgb, var(--c) 16%, var(--bg));
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.mlist .more {
			background: none;
			color: var(--mute);
		}
	}
	footer {
		font-size: 13px;
		padding-top: 24px;
	}
	/* sheets */
	.scrim {
		position: fixed;
		inset: 0;
		background: #0006;
		z-index: 60;
	}
	.sheet {
		--bg: #fff;
		--ink: #141414;
		--mute: #7a828a;
		--faint: #eef1f3;
		--line: #e8ecef;
		position: fixed;
		z-index: 61;
		left: 0;
		right: 0;
		bottom: 0;
		max-height: 85vh;
		overflow: auto;
		background: var(--bg);
		color: var(--ink);
		border-radius: 20px 20px 0 0;
		padding: 22px 22px max(26px, env(safe-area-inset-bottom));
		font: 16px/1.5 Inter, system-ui, sans-serif;
	}
	@media (min-width: 700px) {
		.sheet {
			left: 50%;
			bottom: auto;
			top: 50%;
			transform: translate(-50%, -50%);
			width: 520px;
			border-radius: 20px;
		}
	}
	.sheet .bar {
		width: 36px;
		height: 4px;
		border-radius: 2px;
		background: var(--line);
		margin: -10px auto 14px;
	}
	.sheet p {
		margin: 4px 0;
		color: var(--mute);
	}
	.tag::before {
		content: '';
		display: inline-block;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--c);
		margin-right: 8px;
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
		font-size: 14px;
	}
	.calrow {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 46px;
		border-bottom: 1px solid var(--line);
		font-size: 14px;
	}
	.calrow i {
		width: 14px;
		height: 14px;
		border-radius: 4px;
		background: var(--c);
		flex: none;
	}
	.calrow[aria-pressed='false'] i {
		background: transparent;
		border: 2px solid var(--c);
	}
	.calrow[aria-pressed='false'] span {
		color: var(--mute);
	}
	.calrow span {
		flex: 1;
	}
	.calrow small {
		color: var(--mute);
		font-size: 11px;
	}
	label {
		display: block;
		font-size: 13px;
		color: var(--mute);
		margin-top: 10px;
	}
	input {
		display: block;
		width: 100%;
		margin-top: 4px;
		font: inherit;
		font-size: 15px;
		padding: 10px 12px;
		border-radius: 10px;
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--ink);
	}
</style>
