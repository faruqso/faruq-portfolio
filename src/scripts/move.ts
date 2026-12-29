/**
 * The leaving half of the page transition (Dev spec 13): it decides which clicks play it, waits for a slow page, and
 * marks this page for the picture the browser takes. The arriving half is components/Arrive.astro.
 */
import { $, $$, phone, reduced } from './shared';

type Kind = 'move' | 'menu' | 'hold' | 'fade';

const page = document.documentElement;
const cover = $('[data-move]')!;
const names: Record<string, [name: string, top: string]> = JSON.parse(cover.dataset.move!);
const plain = (path: string) => path.replace(/\/$/, '') || '/';
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/* ---------- Loading ahead ---------- */

const loading = new Map<string, Promise<unknown>>();

/** The next page and its styles, in the browser's cache before they are needed. */
function load(url: URL) {
	const key = url.pathname;
	if (!loading.has(key)) {
		const job = fetch(key)
			.then((r) => r.text())
			.then((html) => {
				const sheets = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]);
				return Promise.all(sheets.map((sheet) => fetch(sheet)));
			})
			// Offline or broken: the browser's own page says so.
			.catch(() => loading.delete(key));
		loading.set(key, job);
	}
	return loading.get(key)!;
}

/** The address if this link goes to another page of the site, in this tab, with no motion of its own. */
function destination(target: EventTarget | null) {
	const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
	if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
	// See all work on Home, and Work to Lab and back, deal their own cards.
	if (!reduced.matches && link.closest('[data-all-work], [data-cross]')) return;
	const url = new URL(link.href);
	if (url.origin !== location.origin || plain(url.pathname) === plain(location.pathname)) return;
	if (/\.\w+$/.test(url.pathname)) return;
	return { link, url };
}

for (const name of ['pointerover', 'touchstart', 'focusin']) {
	document.addEventListener(
		name,
		(e) => {
			const to = destination(e.target);
			if (to) load(to.url);
		},
		{ passive: true },
	);
}

/* ---------- The curve's colour: always the opposite of the page you leave ---------- */

/** Work, Lab, or an edge-to-edge dark section that fills most of the screen right now, such as Selected work on Home. */
const onDark = () =>
	names[plain(location.pathname)]?.[1] === 'dark' ||
	$$('[data-dark]').some((el) => {
		const r = el.getBoundingClientRect();
		const shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
		return r.left <= 0 && shown > innerHeight / 2;
	});

function curve(from: 'dark' | 'light', top = 'grey') {
	const to = top === 'dark' ? 'dark' : 'light';
	// The shade changes: the curve is the new page's own colour, so the two read as one shape.
	if (from !== to) return top;
	return to === 'dark' ? 'white' : 'ink';
}

/* ---------- The click ---------- */

let leaving = false;

document.addEventListener(
	'click',
	(e) => {
		if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
		const to = destination(e.target);
		if (!to) return;
		// This runs before the menu hears the click, so an open menu leaves with the page and does not close.
		e.preventDefault();
		e.stopImmediatePropagation();
		if (!leaving) go(to.url, !!to.link.closest('[data-menu]'));
	},
	true,
);

async function go(url: URL, fromMenu: boolean) {
	leaving = true;
	let kind: Kind = reduced.matches ? 'fade' : fromMenu && phone.matches ? 'menu' : 'move';
	const [name, top] = names[plain(url.pathname) + url.hash] ?? names[plain(url.pathname)] ?? [''];
	// The open phone menu is dark and covers the screen, so it counts as a dark page.
	const colour = curve(kind === 'menu' || onDark() ? 'dark' : 'light', top);
	page.dataset.band = colour;
	const ready = load(url);
	const quick = await Promise.race([ready.then(() => true), wait(200).then(() => false)]);
	if (!quick && kind !== 'fade') {
		$('.move__name', cover)!.textContent = name;
		cover.hidden = false;
		kind = 'hold';
		// Never hold longer than 8s; the browser's own loading takes over.
		await Promise.all([Promise.race([ready, wait(8000)]), wait(850)]);
	}
	try {
		sessionStorage.setItem('move', `${kind} ${Date.now()} ${colour}`);
	} catch {}
	page.dataset.leave = kind;
	location.href = url.href;
}

// Only our own clicks move: not back and forward, and not the pages with their own motion.
addEventListener('pageswap', (e) => {
	if (!page.dataset.leave) (e as Event & { viewTransition?: ViewTransition | null }).viewTransition?.skipTransition();
});

// The browser's Back button can restore this page as it was left.
addEventListener('pageshow', (e) => {
	if (!e.persisted) return;
	leaving = false;
	cover.hidden = true;
	delete page.dataset.leave;
	delete page.dataset.band;
	try {
		sessionStorage.removeItem('move');
	} catch {}
	const button = $('[data-menu-button]')!;
	if (button.getAttribute('aria-expanded') === 'true') button.click();
});
