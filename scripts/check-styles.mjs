/** After a build: the shared stylesheet must come before each page's own, or shared rules win by accident. */
import { readFileSync, globSync } from 'node:fs';

const files = globSync('dist/**/*.html');
const wrong = files.filter((file) => {
	const sheets = [...readFileSync(file, 'utf8').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
	return !sheets[0]?.includes('/Layout.');
});

if (!files.length) throw new Error('No pages in dist. Run the build first.');
if (wrong.length) {
	console.error(`Shared styles do not come first on:\n${wrong.join('\n')}\nImport the layout first and the page's stylesheet last.`);
	process.exit(1);
}
console.log(`${files.length} pages load the shared styles first.`);
