/** Clay Eats' own moments: the tracker (CE 03, 07) and the route behind five phones (CE 05). */
import { $, $$, clamp, easeSoft, phone, reduced } from './shared';

if (!reduced.matches) {
	/* ---------- The tracker: steps fill, the wave rolls, the minutes go down ---------- */

	const clocks = new WeakMap<Element, number>();

	/** The last tracker really ticks: 1:59 to 1:30, only while it is on screen. */
	function tick(track: HTMLElement, on: boolean) {
		clearInterval(clocks.get(track));
		if (!on) return;
		const number = $('[data-track-number]', track)!;
		clocks.set(
			track,
			window.setInterval(() => {
				const seconds = Number(number.textContent!.split(':')[1]);
				if (seconds <= 30) return clearInterval(clocks.get(track));
				number.textContent = `1:${seconds - 1}`;
			}, 1000),
		);
	}

	function countDown(track: HTMLElement) {
		const from = Number(track.dataset.from);
		const to = Number(track.dataset.to);
		if (!from) return;
		const number = $('[data-track-number]', track)!;
		const start = performance.now() + 200;
		const step = (now: number) => {
			const t = clamp((now - start) / 800);
			number.textContent = String(Math.round(from + (to - from) * easeSoft(t)));
			if (t < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}

	const tracks = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				const track = target as HTMLElement;
				track.classList.toggle('is-rolling', isIntersecting);
				if (track.hasAttribute('data-ticks')) tick(track, isIntersecting);
				if (!isIntersecting || !track.classList.contains('is-armed')) continue;
				track.classList.remove('is-armed');
				countDown(track);
			}
		},
		{ rootMargin: '0px 0px -10% 0px' },
	);
	for (const track of $$('[data-track]')) {
		if (track.getBoundingClientRect().top > innerHeight) {
			track.classList.add('is-armed');
			if (track.dataset.from) $('[data-track-number]', track)!.textContent = track.dataset.from;
		}
		tracks.observe(track);
	}

	/* ---------- The amber route draws with the scroll and each phone rises as it gets there ---------- */

	const route = $('[data-route]')!;
	const stops = $$('[data-stop]', route);
	const line = $('.ce-route__line.d-only path', route)!;
	let queued = false;

	const update = () => {
		queued = false;
		// On phones the row is swiped, so the route is there from the start.
		const box = route.getBoundingClientRect();
		const p = phone.matches ? 1 : clamp((innerHeight * 0.85 - box.top) / (innerHeight * 0.35 + box.height * 0.5));
		line.style.strokeDashoffset = String(1 - p);
		for (const stop of stops) stop.classList.toggle('is-below', p < Number(stop.dataset.stop) - 0.06);
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	line.style.strokeDasharray = '1';
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	update();
}
