/**
 * Stops the page scrolling while something sits over it (the post drawer, the room's sheets). Locks are counted, not
 * nested: the page scrolls again once every holder has let go, in whatever order they do. Holders overlap on Back
 * and Forward, when the outgoing page's drawer is still leaving as the incoming one opens.
 */

/** @type {WeakMap<object, { count: number, before: string }>} */
const held = new WeakMap();

/**
 * Holds the page still until the returned function is called. Calling that more than once does nothing.
 * @param {{ style: { overflow: string } }} [root] the element that scrolls the page; the document's by default
 * @returns {() => void}
 */
export function lockScroll(root = document.documentElement) {
	let state = held.get(root);
	if (!state) {
		state = { count: 0, before: root.style.overflow };
		held.set(root, state);
	}
	state.count += 1;
	root.style.overflow = 'hidden';

	let released = false;
	return () => {
		if (released) return;
		released = true;
		const current = /** @type {{ count: number, before: string }} */ (held.get(root));
		current.count -= 1;
		if (current.count > 0) return;
		root.style.overflow = current.before;
		held.delete(root);
	};
}
