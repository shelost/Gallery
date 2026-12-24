/**
 * Keeps a pop-up on screen. Pop-ups sit above the point they describe; when that
 * would cut off their top (at the top of the window, or of a scrolling box they
 * sit in), they sit below the point instead, or on whichever side has more room, sliding
 * along until they fit when they are taller than either side.
 */
function bounds(el: HTMLElement): { top: number; bottom: number } {
	let top = 0;
	let bottom = window.innerHeight;
	for (let p = el.parentElement; p; p = p.parentElement) {
		if (p === document.documentElement || p === document.body) continue;
		if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowY)) {
			const r = p.getBoundingClientRect();
			top = Math.max(top, r.top);
			bottom = Math.min(bottom, r.bottom);
		}
	}
	return { top, bottom };
}

export function placeTip(el: HTMLElement, _key?: unknown) {
	const place = () => {
		el.classList.remove('below');
		el.style.marginTop = '';
		const up = el.getBoundingClientRect();
		const b = bounds(el);
		if (up.top >= b.top + 6) return;
		el.classList.add('below');
		const down = el.getBoundingClientRect();
		const roomAbove = up.bottom - b.top;
		const roomBelow = b.bottom - down.top;
		if (down.bottom > b.bottom - 6 && roomAbove > roomBelow) el.classList.remove('below');
		// Taller than the room on either side: slide it until it fits.
		const r = el.getBoundingClientRect();
		let shift = 0;
		if (r.bottom > b.bottom - 6) shift = b.bottom - 6 - r.bottom;
		if (r.top + shift < b.top + 6) shift = b.top + 6 - r.top;
		if (shift) el.style.marginTop = `${shift}px`;
	};
	place();
	return { update: place };
}
