/** The MightyOcto website's own moments: questions that light up (MW 03), the drawing (MW 08), nine buttons on one line (MW 10). */
import { $, $$, clamp, phone, reduced } from './shared';

if (!reduced.matches) {
	/* ---------- A question lights up as its part of the page reaches the middle of the screen, then stays ---------- */

	const middle = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
				middle.unobserve(entry.target);
				entry.target.classList.remove('is-dim');
			}
		},
		{ rootMargin: '0px 0px -45% 0px' },
	);
	for (const ask of $$('[data-ask]')) {
		if (ask.getBoundingClientRect().top < innerHeight * 0.55) continue;
		ask.classList.add('is-dim');
		middle.observe(ask);
	}

	/* ---------- The drawing can only draw itself when every line counts as 1 long ---------- */

	for (const shape of $$('.mw-body__app svg *')) shape.setAttribute('pathLength', '1');

	/* ---------- The dashed line follows the scroll and each button pops as the line reaches it ---------- */

	const nine = $('[data-nine]')!;
	const art = $('.cp-art', nine)!;
	const lines = $$('.cp-dash', nine);
	const buttons = $$('[data-at]', nine).map((el) => ({ el, at: el.dataset.at!.split(' ').map(Number) }));
	let queued = false;

	const update = () => {
		queued = false;
		const small = phone.matches ? 1 : 0;
		const box = art.getBoundingClientRect();
		if (box.bottom < -innerHeight || box.top > innerHeight * 2) return;
		// First and last point of the line, as drawn in Figma.
		const [first, last, drawn] = small ? [52, 592, 1002] : [70, 538, 1040];
		const scale = box.height / drawn;
		const p = clamp((innerHeight * 0.72 - box.top - first * scale) / ((last - first) * scale));
		for (const line of lines) line.style.setProperty('--drawn', p.toFixed(4));
		nine.classList.toggle('is-arrived', p === 1);
		for (const { el, at } of buttons) el.classList.toggle('is-reached', p > 0 && p >= at[small]);
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	nine.classList.add('is-live');
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	for (const line of lines) line.style.setProperty('--drawn', '0');
	update();
}
