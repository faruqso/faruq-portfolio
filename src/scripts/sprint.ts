/** Launch Website Sprint: the two weeks, the questions and the phone's price bar (Dev spec 02 and 03). */
import { $, $$, clamp, reduced, setUpFrame, setUpMagnets } from './shared';

function setUpScroll() {
	const weeks = $('[data-weeks]')!;
	const steps = $$('[data-step]', weeks);
	const days = $$('[data-day]', weeks);
	const ticket = $('[data-ticket]')!;
	const end = $('[data-end]')!;
	const bar = $('[data-bar]')!;
	let queued = false;

	const update = () => {
		queued = false;
		const vh = innerHeight;

		// Day 1 as the panel arrives, day 14 while it is still comfortably in view.
		const r = weeks.getBoundingClientRect();
		const at = clamp((vh * 0.75 - r.top) / (r.height + vh * 0.12));
		const day = reduced.matches ? days.length : Math.max(1, Math.ceil(at * days.length));
		days.forEach((d, i) => d.classList.toggle('is-full', i < day));
		for (const step of steps) step.classList.toggle('is-now', !reduced.matches && !!$(`[data-day="${day}"]`, step));

		// Phones: the price follows once the ticket has gone, and leaves before the last panel.
		bar.classList.toggle('is-on', ticket.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > vh - 100);
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	update();
}

function setUpQuestions() {
	const items = $$('[data-faq] > *');
	const set = (item: HTMLElement, open: boolean) => {
		item.classList.toggle('is-open', open);
		$('button', item)!.setAttribute('aria-expanded', String(open));
	};
	for (const item of items)
		$('button', item)!.addEventListener('click', () => {
			const open = !item.classList.contains('is-open');
			for (const other of items) set(other, other === item && open);
		});
}

new IntersectionObserver(
	([entry], watcher) => {
		if (!entry.isIntersecting) return;
		entry.target.classList.add('is-seen');
		watcher.disconnect();
	},
	{ threshold: 0.5 },
).observe($('[data-two]')!);

setUpScroll();
setUpQuestions();
setUpFrame();
setUpMagnets();
