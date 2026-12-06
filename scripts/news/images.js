// Add pictures to an edition already printed, from its stories' own sources.
//   node scripts/news/images.js            every edition missing pictures
//   node scripts/news/images.js 2026-12-05 one edition (refetching its pictures)
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { addImages } from './feeds.js';

const EDITIONS = fileURLToPath(new URL('../../src/lib/news/editions/', import.meta.url));
const wanted = process.argv[2];
const files = wanted ? [`${wanted}.json`] : (await readdir(EDITIONS)).filter((f) => f.endsWith('.json'));

for (const file of files) {
	const path = EDITIONS + file;
	const edition = JSON.parse(await readFile(path, 'utf8'));
	if (!wanted && edition.stories.every((s) => s.image)) continue;
	if (wanted) for (const s of edition.stories) delete s.image;
	const found = await addImages(edition.stories.filter((s) => !s.image));
	await writeFile(path, JSON.stringify(edition, null, '\t') + '\n');
	console.log(`${file}: ${edition.stories.filter((s) => s.image).length} of ${edition.stories.length} stories pictured (${found} new)`);
}
