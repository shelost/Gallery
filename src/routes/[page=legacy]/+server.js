import { LEGACY } from '$lib/legacy.js';

/**
 * The pages' contents menu scrolls to a heading's position at the click, but lazy pictures above
 * the heading still grow as they arrive. So a contents click also loads the pictures above its
 * heading and, once they are in, settles on the heading again.
 */
const SETTLE = `<script>
document.addEventListener('click', (event) => {
	const item = event.target.closest && event.target.closest('.menu_item');
	if (!item) return;
	const index = Array.prototype.indexOf.call(document.getElementsByClassName('menu_item'), item);
	const anchor = document.getElementsByClassName('anchor')[index];
	if (!anchor) return;
	const above = Array.from(document.images).filter((img) => !img.complete && img.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING);
	if (!above.length) return;
	above.forEach((img) => (img.loading = 'eager'));
	Promise.all(above.map((img) => img.decode().catch(() => {}))).then(() => {
		window.scrollTo({ left: 0, top: anchor.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
	});
});
</script>
`;

/** The page as it was, with its relative paths pointed at its folder and its back link at the blog. */
export function GET({ params }) {
	const html = LEGACY[params.page]
		.replace('<head>', `<head>\n    <base href="/legacy/blog/${params.page}/">`)
		.replace("href = '../'", "href = '/blog'")
		// The pages carry dozens of full-size pictures; fetch each as it nears the screen.
		.replace(/<img(?![^>]*\bloading\s*=)/g, '<img loading="lazy" decoding="async"')
		.replace('</body>', `${SETTLE}</body>`);

	return new Response(html, {
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'public, max-age=0, s-maxage=86400'
		}
	});
}
