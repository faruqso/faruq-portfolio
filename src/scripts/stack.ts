/**
 * The short opening for visits without the hello loader, such as a refresh: the photos land on the pile one by one,
 * in the loader's order, then spread. The words are there from the start. pages/index.astro decides it before the
 * first paint with `is-stacking`, which hides the photos until they land.
 */
import { $, phone } from './shared';

const pop = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const soft = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** Milliseconds: between photos, one landing, and the longest wait for a slow photo. */
const STEP = 180;
const LAND = 500;
const CAP = 1200;

/** Plays the opening if this visit gets one, then calls `spread`. Returns false when there is none. */
export function playStack(spread: () => void) {
	const page = document.documentElement;
	if (!page.classList.contains('is-stacking')) return false;
	page.dataset.playing = 'on';

	// From the back of the pile. Phones have no 01.
	const cards = (phone.matches ? [4, 2, 3] : [1, 4, 2, 3]).map((n) => $(`.photo--${n} .photo__card`)!);
	const loaded = Promise.all(cards.map((card) => $<HTMLImageElement>('img', card)!.decode().catch(() => {})));

	Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, CAP))]).then(() => {
		cards.forEach((card, i) => {
			const timing = { duration: LAND, delay: i * STEP, fill: 'backwards' } as const;
			card.animate([{ transform: 'scale(0.6) translateY(-24px)' }, { transform: 'none' }], { ...timing, easing: pop });
			card.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, duration: 200, easing: soft });
		});
		page.classList.remove('is-stacking');
		delete page.dataset.playing;
		setTimeout(spread, (cards.length - 1) * STEP + LAND);
	});
	return true;
}
