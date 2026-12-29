/** Luxora Hotel's own moments: the slider that changes the hour (LX 04) and the total (LX 07). */
import { $, clamp, easeSoft, phone, reduced } from './shared';

/* ---------- One slider, three hours ---------- */

const hours = $('[data-hours]')!;
const input = $('input', hours) as HTMLInputElement;
let shown = 0.5;
let running = false;

/** Left is noon, the middle 6:30 PM and the right midnight. */
function say(p: number) {
	const minutes = 720 + (p < 0.5 ? p * 2 * 390 : 390 + (p - 0.5) * 2 * 330);
	const near = Math.round(minutes / 15) * 15;
	const hour = Math.floor(near / 60) % 24;
	const name = p < 0.25 ? 'daylight' : p <= 0.75 ? 'dusk' : 'night';
	return `${hour % 12 || 12}:${String(near % 60).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}, ${name}`;
}

function draw(p: number) {
	// How far towards one end: 0 in the middle, 1 at the end.
	const k = Math.abs(p - 0.5) * 2;
	const day = p < 0.5 ? 1 / 3 + (2 / 3) * k : (1 - k) / 3;
	const night = p > 0.5 ? 1 / 3 + (2 / 3) * k : (1 - k) / 3;
	hours.style.setProperty('--p', p.toFixed(4));
	hours.style.setProperty('--a', day.toFixed(4));
	hours.style.setProperty('--b', (1 - night).toFixed(4));
	// On phones the three hours are rows: the middle one is dusk's, and no row goes under 160 of 840.
	const row = (part: number) => (0.19 + 0.43 * clamp(part)).toFixed(4);
	const [d, u, n] = p < 0.5 ? [1 / 3 + (2 / 3) * k, (1 - k) / 3, (1 - k) / 3] : [(1 - k) / 3, (1 - k) / 3, 1 / 3 + (2 / 3) * k];
	hours.style.setProperty('--rows', `${row(d)}fr ${row(u)}fr ${row(n)}fr`);
}

function follow() {
	const target = Number(input.value) / Number(input.max);
	input.setAttribute('aria-valuetext', say(target));
	if (reduced.matches) {
		shown = target;
		draw(shown);
		return;
	}
	if (running) return;
	running = true;
	let last = performance.now();
	const step = (now: number) => {
		const to = Number(input.value) / Number(input.max);
		shown += (to - shown) * (1 - Math.exp(-Math.max(0, now - last) / 70));
		last = now;
		if (Math.abs(to - shown) < 0.001) shown = to;
		draw(shown);
		if (shown === to) running = false;
		else requestAnimationFrame(step);
	};
	requestAnimationFrame(step);
}
input.addEventListener('input', follow);
// Dragging is smooth, but an arrow key moves about an hour.
input.addEventListener('keydown', (e) => {
	const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
	if (!by) return;
	e.preventDefault();
	input.value = String(clamp((Math.round(Number(input.value)) + by) / 12) * 12);
	follow();
});
// A browser can bring back the last position after a reload.
if (input.value !== '6') follow();
phone.addEventListener('change', () => draw(shown));

/* ---------- The total counts up once ---------- */

if (!reduced.matches) {
	const total = $('[data-total]')!;
	const to = Number(total.dataset.total);
	const seen = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			seen.disconnect();
			const start = performance.now();
			const step = (now: number) => {
				const t = clamp((now - start) / 800);
				total.textContent = `$${Math.round(to * easeSoft(t)).toLocaleString('en-US')}`;
				if (t < 1) requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		},
		{ rootMargin: '0px 0px -15% 0px' },
	);
	if (total.getBoundingClientRect().top > innerHeight) seen.observe(total);
}
