/** Tape's own motion: tape and reel follow the scroll (TP 02), the phone map draws (TP 14), words arrive (TP 09). */
import { $, $$, clamp, phone, reduced } from './shared';

/* ---------- Ten screens on a phone: the bar of the screen in view is lit (TP 15) ---------- */

const ten = $('[data-ten]')!;
const bars = $$('.tp-ten__bars i');
ten.addEventListener(
	'scroll',
	() => {
		const step = ten.children[1].getBoundingClientRect().left - ten.children[0].getBoundingClientRect().left;
		const atEnd = ten.scrollLeft + ten.clientWidth >= ten.scrollWidth - 2;
		const now = atEnd ? bars.length - 1 : Math.round(ten.scrollLeft / step);
		bars.forEach((bar, i) => bar.classList.toggle('is-on', i === now));
	},
	{ passive: true },
);

if (!reduced.matches) {
	/* ---------- Every strip and reel follows the scroll and slows to a stop in 0.4s ---------- */

	const moving = new Set<HTMLElement | SVGElement>();
	const seen = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) {
			if (isIntersecting) moving.add(target as HTMLElement);
			else moving.delete(target as HTMLElement);
		}
		start();
	});
	for (const el of $$('[data-strip], [data-reel], [data-moving]')) seen.observe(el);

	const line = $('.tp-map__line')!;
	const map = $('[data-map]')!;
	let at = scrollY;
	let last = 0;
	let running = false;

	const draw = () => {
		const pace = phone.matches ? 0.5 : 1;
		for (const el of moving) {
			if ('moving' in el.dataset) {
				el.classList.add('is-moving');
			} else if ('reel' in el.dataset) {
				el.style.transform = `rotate(${(at * 0.25 * pace).toFixed(2)}deg)`;
			} else {
				// The drawing repeats, so moving it by the rest of one repeat is enough.
				const repeat = (el.parentElement as HTMLElement).offsetHeight * Number(el.dataset.strip);
				el.style.transform = `translate3d(${((at * 0.4 * pace) % repeat).toFixed(2)}px, 0, 0)`;
			}
		}
		if (phone.matches) {
			const box = map.getBoundingClientRect();
			line.style.transform = `scaleY(${clamp((innerHeight * 0.7 - box.top) / box.height).toFixed(4)})`;
		}
	};
	const frame = (now: number) => {
		const passed = Math.min(now - last, 64);
		last = now;
		at += (scrollY - at) * (1 - Math.exp(-passed / 100));
		if (Math.abs(scrollY - at) < 0.3) at = scrollY;
		draw();
		if (at !== scrollY) requestAnimationFrame(frame);
		else running = false;
	};
	function start() {
		if (running) return;
		running = true;
		last = performance.now();
		requestAnimationFrame(frame);
	}
	addEventListener('scroll', start, { passive: true });
	addEventListener('resize', start);
	new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.classList.toggle('is-moving', isIntersecting))).observe($('[data-moving]')!);

	/* ---------- Live words: the last sentences arrive a few words at a time, once, over 3 seconds ---------- */

	let turn = 0;
	for (const line of ($$('[data-said] > span') as HTMLElement[]).slice(2)) {
		const words = line.textContent!.trim().split(' ');
		line.textContent = '';
		for (let i = 0; i < words.length; i += 3) {
			const few = document.createElement('span');
			few.className = 'tp-said';
			few.style.setProperty('--k', String(turn++));
			few.textContent = `${words.slice(i, i + 3).join(' ')} `;
			line.append(few);
		}
	}
}
