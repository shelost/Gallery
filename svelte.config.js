import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import sveltePreprocess from 'svelte-preprocess';

/** @type {import('@sveltejs/kit').Config} */
/**
 * Markdown images and embeds load when they near the screen, not all at once with the page:
 * long posts carry dozens of full-size pictures.
 */
function lazyMedia() {
	/** @param {any} node */
	const visit = (node) => {
		if (node.type === 'element' && (node.tagName === 'img' || node.tagName === 'iframe')) {
			node.properties ??= {};
			node.properties.loading ??= 'lazy';
			if (node.tagName === 'img') node.properties.decoding ??= 'async';
		}
		node.children?.forEach(visit);
	};
	return (/** @type {any} */ tree) => visit(tree);
}

const config = {
	extensions: ['.svelte', '.md'],
	kit: {
		adapter: adapter()
	},
	vite: {
		optimizeDeps: {
			include: ['@unpic/svelte']
		},
		ssr: {
			noExternal: ['@unpic/svelte']
		}
	},
	preprocess: [
		vitePreprocess(),
		mdsvex({
			extension: '.md',
			rehypePlugins: [lazyMedia]
		}),
		sveltePreprocess({
			scss: {
				prependData: '@use "src/lib/styles/variables.scss" as *;'
			}
		})
	],
	prerender: {
		handleHttpError: ({ status, path }) => {
		  if (status === 404) {
			console.warn(`⚠️ Skipping 404 page during prerender: ${path}`);
			return { bypass: true };
		  }
		}
	},
	vitePlugin: {
		prebundleSvelteLibraries: false
	}
};

export default config;
