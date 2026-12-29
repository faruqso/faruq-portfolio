/** Plumbify's own moment: the request types itself once, then Create darkens (PL 05). */
import { $, reduced } from './shared';

const ask = $('[data-types]')!;

if (!reduced.matches) {
	const text = ask.textContent!.trim();
	const typed = document.createElement('span');
	const rest = document.createElement('span');
	// The part still to come keeps its place, so nothing moves while it types.
	rest.style.visibility = 'hidden';
	const show = (n: number) => {
		typed.textContent = text.slice(0, n);
		rest.textContent = text.slice(n);
	};
	show(0);
	ask.replaceChildren(typed, rest);

	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			const start = performance.now() + 600;
			const step = (now: number) => {
				const p = Math.min(1, Math.max(0, (now - start) / 1200));
				show(Math.round(p * text.length));
				if (p < 1) requestAnimationFrame(step);
				else ask.parentElement!.classList.add('is-asked');
			};
			requestAnimationFrame(step);
		},
		{ threshold: 0.6 },
	);
	observer.observe(ask);
}
