/**
 * The topics a blog post can be filed under, each with a 16×16 line icon.
 * A post names its topic in front matter (`topic: world`); the original HTML essays name it in content.js.
 * @typedef {'world' | 'tech' | 'culture' | 'design' | 'writing' | 'history'} TopicId
 * @typedef {{ id: TopicId, label: string, note: string, paths: string[] }} Topic
 */

/** @type {Topic[]} */
export const TOPICS = [
	{
		id: 'world',
		label: 'World',
		note: 'Geopolitics: states, rivalries and where power is going',
		paths: ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'M2 8h12', 'M8 2c-1.7 1.6-2.6 3.7-2.6 6s.9 4.4 2.6 6M8 2c1.7 1.6 2.6 3.7 2.6 6s-.9 4.4-2.6 6']
	},
	{
		id: 'tech',
		label: 'Tech',
		note: 'AI, interfaces and the economics of software',
		paths: ['M5.5 4h5A1.5 1.5 0 0 1 12 5.5v5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 4 10.5v-5A1.5 1.5 0 0 1 5.5 4Z', 'M6.5 6.5h3v3h-3z', 'M6 2v2M10 2v2M6 12v2M10 12v2M2 6h2M2 10h2M12 6h2M12 10h2']
	},
	{
		id: 'culture',
		label: 'Culture',
		note: 'Films, games and whose stories people grow up on',
		paths: ['M3 3.5c3.3-1 6.7-1 10 0v4.3c0 2.9-2.2 5.2-5 5.2S3 10.7 3 7.8Z', 'M5.5 6.6h1.3M9.2 6.6h1.3', 'M6 9.3c1.2.9 2.8.9 4 0']
	},
	{
		id: 'design',
		label: 'Design',
		note: 'Aesthetics and how things look',
		paths: ['M8 1.8l4.2 5.4L8 14.2 3.8 7.2Z', 'M8 1.8v5.6', 'M8 7.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z']
	},
	{
		id: 'writing',
		label: 'Writing',
		note: 'Fiction, myth and the stories I am building',
		paths: ['M8 4.2C6.6 3.2 4.6 2.8 2.5 3v9.3c2.1-.2 4.1.2 5.5 1.2 1.4-1 3.4-1.4 5.5-1.2V3c-2.1-.2-4.1.2-5.5 1.2Z', 'M8 4.2v9.3']
	},
	{
		id: 'history',
		label: 'History',
		note: 'Maps and timelines of the past',
		paths: ['M4 2h8M4 14h8', 'M5 2c0 3 3 4 3 6s-3 3-3 6M11 2c0 3-3 4-3 6s3 3 3 6']
	}
];

/** @param {string | undefined} id */
export const topicOf = (id) => TOPICS.find((topic) => topic.id === id);
