// Editions are JSON files named by date. Only the one being read is loaded.

const modules = import.meta.glob('./editions/*.json', { import: 'default' });

/** Every edition's date, oldest first. */
export const dates = Object.keys(modules)
	.map((key) => key.match(/(\d{4}-\d{2}-\d{2})\.json$/)?.[1])
	.filter(Boolean)
	.sort();

/** @param {string} date */
export async function loadEdition(date) {
	const load = modules[`./editions/${date}.json`];
	if (!load) return null;
	return { edition: await load(), dates, number: dates.indexOf(date) + 1 };
}
