/** MightyOcto's own moments: the arms (MO 06), the parts bar (MO 07, 15) and the wall of screens (MO 12). */
import { $, $$, clamp, finePointer, phone, reduced } from './shared';

/* ---------- The arms draw once, when 40% of the panel is in view ---------- */

const arms = $('[data-arms]')!;
if (!reduced.matches && arms.getBoundingClientRect().top > innerHeight) {
	arms.classList.add('is-armed');
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
			observer.disconnect();
			arms.classList.add('is-drawn');
		},
		{ threshold: 0.4 },
	);
	observer.observe(arms);
}
for (const label of $$('a[data-arm]', arms)) {
	const light = (on: boolean) => {
		arms.classList.toggle('has-arm', on);
		for (const arm of $$('g[data-arm]', arms)) arm.classList.toggle('is-arm', on && arm.dataset.arm === label.dataset.arm);
	};
	if (finePointer.matches) {
		label.addEventListener('pointerenter', () => light(true));
		label.addEventListener('pointerleave', () => light(false));
	}
	label.addEventListener('focus', () => light(label.matches(':focus-visible')));
	label.addEventListener('blur', () => light(false));
}

/* ---------- The parts bar ---------- */

const bar = $('[data-parts-bar]')!;
const links = $$<HTMLAnchorElement>('ol a', bar);
const parts = $$('[data-part]');
const open = $('[data-parts-open]', bar)!;
const marker = $('[data-parts-marker]', bar)!;
const names = links.map((a) => $('.mo-bar__row', a)!.textContent!.trim());
let current = -1;

function mark(i: number) {
	if (i === current) return;
	current = i;
	links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
	marker.style.setProperty('--x', `${links[i].offsetLeft}px`);
	marker.style.setProperty('--w', `${links[i].offsetWidth}px`);
	$('[data-parts-n]', bar)!.textContent = String(i + 1);
	$('[data-parts-name]', bar)!.textContent = names[i];
	$$('.mo-bar__icons svg', bar).forEach((icon, k) => icon.classList.toggle('is-on', k === i));
	$$('.mo-bar__dots i', bar).forEach((dot, k) => {
		dot.classList.toggle('is-past', k <= i);
		dot.classList.toggle('is-on', k === i);
	});
}

function sheet(show: boolean) {
	if (bar.classList.contains('is-open') === show) return;
	bar.classList.toggle('is-open', show);
	open.setAttribute('aria-expanded', String(show));
	$('ol', bar)!.inert = phone.matches && !show;
	if (show) links[current].focus({ preventScroll: true });
	else if (bar.contains(document.activeElement)) open.focus({ preventScroll: true });
}
open.addEventListener('click', () => sheet(!bar.classList.contains('is-open')));
$('[data-parts-shade]', bar)!.addEventListener('click', () => sheet(false));
document.addEventListener('keydown', (e) => e.key === 'Escape' && sheet(false));
for (const a of links) a.addEventListener('click', () => sheet(false));

/* ---------- Scroll ---------- */

const before = $('#eight-parts')!;
const wall = $('[data-wall]')!;
const layer = $('[data-wall-layer]', wall)!;
let queued = false;
function update() {
	queued = false;
	const vh = innerHeight;
	const w = wall.getBoundingClientRect();
	const show = before.getBoundingClientRect().bottom < 0 && w.top > vh;
	if (show !== bar.classList.contains('is-shown')) {
		bar.classList.toggle('is-shown', show);
		bar.inert = !show;
		if (!show) sheet(false);
	}
	let i = 0;
	parts.forEach((p, k) => p.getBoundingClientRect().top < vh / 2 && (i = k));
	mark(i);
	// The layer goes 60px to the left while the panel crosses the screen.
	if (!reduced.matches) layer.style.transform = `translateX(${-60 * clamp((vh - w.top) / (vh + w.height))}px)`;
}
const schedule = () => {
	if (queued) return;
	queued = true;
	requestAnimationFrame(update);
};
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', () => {
	current = -1;
	$('ol', bar)!.inert = phone.matches && !bar.classList.contains('is-open');
	schedule();
});
$('ol', bar)!.inert = phone.matches;
update();
// The marker needs the real letter widths.
document.fonts.ready.then(() => {
	current = -1;
	update();
});
