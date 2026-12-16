import { dates, loadEdition } from '$lib/news/editions.js';

export async function load() {
	const latest = dates.at(-1);
	return latest ? loadEdition(latest) : { edition: null, dates, number: 0 };
}
