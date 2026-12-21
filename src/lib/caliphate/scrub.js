/**
 * While this block is docked in the viewport, the wheel advances a timeline
 * instead of scrolling the page. At either end, the page scrolls again.
 * After a step the wheel is held for `settle` ms, so a trackpad's momentum
 * can't cut into a change that is still playing.
 * @param {HTMLElement} node
 * @param {{ index: () => number, count: number, go: (index: number) => void, settle?: number }} opts
 */
export function scrub(node, opts) {
	let acc = 0;
	let held = 0;

	/** @param {WheelEvent} event */
	const onwheel = (event) => {
		const rect = node.getBoundingClientRect();
		const vh = window.innerHeight || 1;
		const docked = rect.top < 160 && rect.bottom > vh * 0.42;
		if (!docked) return;
		const index = opts.index();
		const dir = Math.sign(event.deltaY || event.deltaX);
		if (!dir) return;
		const blocked = (dir > 0 && index >= opts.count - 1) || (dir < 0 && index <= 0);
		if (blocked) return;
		event.preventDefault();
		if (event.timeStamp < held) {
			acc = 0;
			return;
		}
		acc += event.deltaY || event.deltaX;
		if (Math.abs(acc) < 90) return;
		acc = 0;
		held = event.timeStamp + (opts.settle ?? 0);
		opts.go(Math.min(opts.count - 1, Math.max(0, index + dir)));
	};

	node.addEventListener('wheel', onwheel, { passive: false });
	return () => node.removeEventListener('wheel', onwheel);
}
