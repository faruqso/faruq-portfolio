/** The Quillo app page's own moments: jobs drop into the pocket (QA 04) and the step in view (QA 12). */
import { $, $$, clamp, easeSoft, phone, reduced } from './shared';

/* ---------- Five jobs, one pocket ---------- */

const art = $('[data-drop]')!;
if (!reduced.matches) {
	const cards = $$('[data-job]', art);
	const pocket = $('[data-pocket]', art)!;
	let queued = false;

	const update = () => {
		queued = false;
		const vh = innerHeight;
		const mouth = pocket.offsetTop + art.getBoundingClientRect().top;
		if (mouth > vh * 1.5 || mouth < -vh) return;
		// 0 when the pocket comes into view, 1 half a screen later (40% of a screen on phones).
		const p = clamp((vh * 0.92 - mouth) / (vh * (phone.matches ? 0.4 : 0.5)));
		let dip = 0;
		cards.forEach((card, i) => {
			// Each card falls during its own part of the scroll and the next starts before it lands.
			const start = i * 0.17;
			const t = clamp((p - start) / 0.32);
			const left = 1 - easeSoft(t);
			card.style.setProperty('--lift', `${(-140 * left).toFixed(1)}px`);
			card.style.setProperty('--spread', `${((i % 2 ? 14 : -14) * left).toFixed(1)}px`);
			dip = Math.max(dip, Math.sin(clamp((p - start - 0.24) / 0.12) * Math.PI));
		});
		pocket.style.setProperty('--dip', `${(4 * dip).toFixed(1)}px`);
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	update();
}

/* ---------- On phones, the number under the card in view is the full one ---------- */

const row = $('[data-loop] ol')!;
const steps = $$('li', row);
const inView = new IntersectionObserver(
	(entries) => {
		for (const entry of entries) entry.target.classList.toggle('is-current', entry.isIntersecting);
	},
	{ root: row, threshold: 0.75 },
);
for (const step of steps) inView.observe(step);
steps[0].classList.add('is-current');
