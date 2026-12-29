/** Kujera's own moments: the request that types itself (KJ 05), the lamp (KJ 06) and the brand colour (KJ 07). */
import { $, $$, finePointer, phone, reduced } from './shared';
import { setUpTyping } from './typing';

setUpTyping();

/* ---------- The lamp switches on, once ---------- */

const night = $('[data-lamp]')!;
if (!reduced.matches) {
	night.classList.add('is-dark');
	const observer = new IntersectionObserver(
		([entry]) => {
			// Already past it: leave the light on.
			if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
			observer.disconnect();
			night.classList.remove('is-dark');
			night.classList.add('is-lit');
		},
		{ threshold: 0.5 },
	);
	// On a phone the lamp sits under the quote, so wait for the lamp itself.
	observer.observe(phone.matches ? $('img', night)! : night);
}

/* ---------- The green and red shops show their colour in the tokens file ---------- */

if (finePointer.matches) {
	const dot = $('[data-brand-dot]')!;
	const value = $('[data-brand-value]')!;
	const own = value.textContent!;
	const set = (colour: string) => {
		dot.style.background = colour;
		value.textContent = colour;
	};
	for (const shop of $$('[data-brand]')) {
		shop.addEventListener('pointerenter', () => set(shop.dataset.brand!));
		shop.addEventListener('pointerleave', () => set(own));
	}
}
