// Data sources for the /calendar organizer. Everything here runs in the
// browser. Tokens are kept in this browser only (localStorage) and are sent
// only to Google and Todoist.

const LS = {
	get(k, d) {
		try {
			const v = localStorage.getItem(k);
			return v == null ? d : JSON.parse(v);
		} catch {
			return d;
		}
	},
	set(k, v) {
		try {
			localStorage.setItem(k, JSON.stringify(v));
		} catch {}
	}
};
export const store = LS;

export const TZ = 'America/New_York';
const SCOPES = [
	'https://www.googleapis.com/auth/calendar.readonly',
	'https://www.googleapis.com/auth/spreadsheets.readonly'
].join(' ');

// ---------- dates ----------
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parseDay = (s) => {
	const [y, m, d] = s.slice(0, 10).split('-').map(Number);
	return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
	const x = new Date(d);
	x.setDate(x.getDate() + n);
	return x;
};
const etFmt = new Intl.DateTimeFormat('en-US', {
	timeZone: TZ,
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23'
});
/** Wall-clock "YYYY-MM-DDTHH:MM" in Eastern time. */
export function toET(date) {
	const p = etFmt.formatToParts(date);
	const g = (t) => p.find((x) => x.type === t).value;
	return `${g('year')}-${g('month')}-${g('day')}T${g('hour')}:${g('minute')}`;
}
export const minutesOf = (s) => (s.length > 10 ? +s.slice(11, 13) * 60 + +s.slice(14, 16) : 0);
export function nowET() {
	const s = toET(new Date());
	return { day: s.slice(0, 10), min: minutesOf(s) };
}
/** UTC offset of Eastern time on a given day, like "-05:00". */
function etOffset(day) {
	const noon = new Date(day + 'T12:00:00Z');
	const wall = toET(noon);
	const diff = (Date.parse(wall + ':00Z') - noon.getTime()) / 60000;
	const s = diff < 0 ? '-' : '+';
	const a = Math.abs(diff);
	return `${s}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
const rfc = (day) => `${day}T00:00:00${etOffset(day)}`;

// ---------- Google ----------
let gisPromise = null;
function loadGis() {
	if (gisPromise) return gisPromise;
	gisPromise = new Promise((res, rej) => {
		if (window.google?.accounts?.oauth2) return res();
		const s = document.createElement('script');
		s.src = 'https://accounts.google.com/gsi/client';
		s.async = true;
		s.onload = () => res();
		s.onerror = () => rej(new Error('Could not load Google sign-in'));
		document.head.appendChild(s);
	});
	return gisPromise;
}

/** Accounts: [{email, token, exp}] kept in this browser. */
export function googleAccounts() {
	return LS.get('org-google', []);
}
function saveAccounts(a) {
	LS.set('org-google', a);
}
export function removeGoogle(email) {
	saveAccounts(googleAccounts().filter((a) => a.email !== email));
}

/** Opens Google's own sign-in popup. Must run from a tap. */
export async function connectGoogle(clientId, hint) {
	await loadGis();
	const token = await new Promise((res, rej) => {
		const client = window.google.accounts.oauth2.initTokenClient({
			client_id: clientId,
			scope: SCOPES,
			hint,
			prompt: hint ? '' : 'select_account',
			callback: (r) => (r.error ? rej(new Error(r.error)) : res(r)),
			error_callback: (e) => rej(new Error(e?.type || 'popup closed'))
		});
		client.requestAccessToken();
	});
	const exp = Date.now() + (token.expires_in - 60) * 1000;
	const primary = await gget(token.access_token, '/calendar/v3/calendars/primary');
	const email = primary.id;
	const list = googleAccounts().filter((a) => a.email !== email);
	list.push({ email, token: token.access_token, exp });
	saveAccounts(list);
	return email;
}

async function gget(token, path, params) {
	const u = new URL('https://www.googleapis.com' + path);
	if (params) for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
	const r = await fetch(u, { headers: { Authorization: 'Bearer ' + token } });
	if (r.status === 401) throw Object.assign(new Error('expired'), { code: 'expired' });
	if (!r.ok) throw new Error('Google ' + r.status);
	return r.json();
}

/** Every calendar of every signed-in account, deduped by calendar id. */
export async function listCalendars() {
	const out = [];
	const seen = new Set();
	const expired = [];
	for (const acc of googleAccounts()) {
		if (acc.exp < Date.now()) {
			expired.push(acc.email);
			continue;
		}
		try {
			const r = await gget(acc.token, '/calendar/v3/users/me/calendarList', { maxResults: 250 });
			for (const c of r.items || []) {
				if (seen.has(c.id)) continue;
				seen.add(c.id);
				out.push({
					id: c.id,
					name: c.summaryOverride || c.summary,
					color: c.backgroundColor || '#7b8794',
					account: acc.email,
					token: acc.token,
					// Default: what Google shows, minus Instinct coaching.
					shown: !!c.selected && !/instinct/i.test(c.summary || '')
				});
			}
		} catch (e) {
			if (e.code === 'expired') expired.push(acc.email);
			else throw e;
		}
	}
	return { calendars: out, expired };
}

/** Events between two Eastern days (end exclusive), normalized. */
export async function listEvents(cal, startDay, endDay) {
	const items = [];
	let pageToken;
	do {
		const r = await gget(cal.token, `/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events`, {
			timeMin: rfc(startDay),
			timeMax: rfc(endDay),
			singleEvents: 'true',
			orderBy: 'startTime',
			maxResults: '250',
			timeZone: TZ,
			...(pageToken ? { pageToken } : {})
		});
		items.push(...(r.items || []));
		pageToken = r.nextPageToken;
	} while (pageToken && items.length < 1000);
	return items.map((e) => normEvent(cal, e)).filter(Boolean);
}

function normEvent(cal, e) {
	if (e.status === 'cancelled') return null;
	const me = (e.attendees || []).find((a) => a.self);
	if (me?.responseStatus === 'declined') return null;
	const allDay = !e.start?.dateTime;
	const s = allDay ? e.start?.date : toET(new Date(e.start.dateTime));
	const en = allDay ? e.end?.date || s : toET(new Date(e.end?.dateTime || e.start.dateTime));
	if (!s) return null;
	return {
		id: cal.id + '/' + e.id,
		cal: cal.id,
		color: cal.color,
		calName: cal.name,
		title: (e.summary || '(no title)').trim(),
		start: s,
		end: en,
		allDay,
		place: e.location || '',
		link: e.htmlLink || '',
		pending: me?.responseStatus === 'needsAction'
	};
}

// ---------- Todoist ----------
export async function todoistTasks(token) {
	const out = [];
	let cursor = null;
	for (let i = 0; i < 10; i++) {
		const u = new URL('https://api.todoist.com/api/v1/tasks');
		u.searchParams.set('limit', '200');
		if (cursor) u.searchParams.set('cursor', cursor);
		const r = await fetch(u, { headers: { Authorization: 'Bearer ' + token } });
		if (r.status === 401 || r.status === 403) throw new Error('Todoist token was refused');
		if (!r.ok) throw new Error('Todoist ' + r.status);
		const j = await r.json();
		out.push(...(j.results || []));
		cursor = j.next_cursor;
		if (!cursor) break;
	}
	return out.map((t) => ({
		id: t.id,
		title: t.content,
		due: t.due?.date ? String(t.due.date).slice(0, 10) : null,
		priority: t.priority,
		url: `https://app.todoist.com/app/task/${t.id}`
	}));
}

// ---------- Workouts (a Google Sheet) ----------
// Sheet columns: Date | Exercise | Sets x reps | Weight | Notes
export async function workouts(sheetId) {
	const acc = googleAccounts().find((a) => a.exp > Date.now());
	if (!acc || !sheetId) return [];
	const u = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/A2:E2000`;
	const x = await fetch(u, { headers: { Authorization: 'Bearer ' + acc.token } });
	if (!x.ok) throw new Error('Workout sheet ' + x.status);
	const r = await x.json();
	return (r.values || [])
		.filter((row) => /^\d{4}-\d{2}-\d{2}/.test(row[0] || ''))
		.map((row) => ({
			day: row[0].slice(0, 10),
			exercise: row[1] || '',
			sets: row[2] || '',
			weight: row[3] || '',
			note: row[4] || '',
			ambiguous: /ambiguous/i.test(row[4] || '')
		}));
}
