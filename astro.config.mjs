// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * The font packages' stylesheets say `swap`: another font shows first, then changes. `block` keeps the words clear
 * until their own font is there (after 3s another font shows). This covers the projects' fonts; ours are in styles/fonts.css.
 */
const fontsWait = {
	postcssPlugin: 'fonts-wait',
	Once(/** @type {import('postcss').Root} */ root) {
		root.walkDecls('font-display', (decl) => {
			decl.value = 'block';
		});
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://faruqso.com',
	vite: { css: { postcss: { plugins: [fontsWait] } } },
	integrations: [
		sitemap({
			filter: (page) => !page.includes('/404'),
		}),
	],
});