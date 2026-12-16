import { error } from '@sveltejs/kit';
import { dates, loadEdition } from '$lib/news/editions.js';

export function entries() {
	return dates.map((date) => ({ date }));
}

export async function load({ params }) {
	const found = await loadEdition(params.date);
	if (!found) error(404, 'No edition was printed that day.');
	return found;
}
