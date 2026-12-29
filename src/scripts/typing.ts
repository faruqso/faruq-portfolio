/** A request that types itself once when it comes into view, then marks its box as asked. */
import { $$, reduced } from './shared';

export function setUpTyping(wait = 600, time = 1200) {
	if (reduced.matches) return;
	for (const ask of $$('[data-types]')) {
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
				const start = performance.now() + wait;
				const step = (now: number) => {
					const p = Math.min(1, Math.max(0, (now - start) / time));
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
}
