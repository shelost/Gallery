/**
 * Short web addresses for posts whose file names are long. The key is the post's file name in
 * src/posts (which stays as it is, so work on the post still merges); the value is the address
 * it's served at. The old address redirects to the new one for good, so existing links still work.
 */
export const ADDRESSES = /** @type {Record<string, string>} */ ({
	'tolkien-companies': 'tolkien',
	'end-of-russia': 'russia',
	'cultural-capture': 'culture',
	'cultural-capture-names': 'names',
	'india-europe': 'india'
});

/** The post file behind each short address. */
const FILES = Object.fromEntries(Object.entries(ADDRESSES).map(([file, address]) => [address, file]));

/** The address a post is served at, from its file name. @param {string} slug */
export const addressOf = (slug) => ADDRESSES[slug] ?? slug;

/** The post file for an address, or the address itself when it is already a file name. @param {string} address */
export const fileOf = (address) => FILES[address] ?? address;
