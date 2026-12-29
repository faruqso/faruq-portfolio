/** Page not found: cards that lift, and a missing card to throw around (Dev spec 02). */
import { $, $$, clamp, finePointer, reduced, setUpFrame, setUpMagnets } from './shared';

const cards = $$('[data-card]');
const missing = $('[data-missing]')!;

for (const card of cards) {
	card.addEventListener('pointerenter', (e) => {
		if (e.pointerType !== 'touch') card.classList.add('is-up');
	});
	card.addEventListener('pointerleave', (e) => {
		if (e.pointerType !== 'touch') card.classList.remove('is-up');
	});
	// Touch: a tap turns the colour on, another turns it off.
	card.addEventListener('click', () => {
		if (finePointer.matches) return;
		for (const other of cards) other.classList.toggle('is-up', other === card && !card.classList.contains('is-up'));
	});
}

let held: { id: number; x: number; y: number } | null = null;
let x = 0;
let y = 0;
let tilt = 0;
let aim = 0;
let lastX = 0;
let frame = 0;

const draw = () => (missing.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`);

/** Runs while the card is held, so it straightens when the hand stops. */
function follow() {
	aim *= 0.9;
	tilt += (aim - tilt) * 0.2;
	draw();
	frame = held ? requestAnimationFrame(follow) : 0;
}

missing.addEventListener('pointerdown', (e) => {
	if (reduced.matches || e.button !== 0) return;
	// Caught on its way back: carry on from where it is.
	const now = new DOMMatrix(getComputedStyle(missing).transform);
	for (const a of missing.getAnimations()) a.cancel();
	x = now.e;
	y = now.f;
	held = { id: e.pointerId, x: e.clientX - x, y: e.clientY - y };
	lastX = e.clientX;
	missing.setPointerCapture(e.pointerId);
	missing.classList.add('is-held');
	if (!frame) frame = requestAnimationFrame(follow);
});

missing.addEventListener('pointermove', (e) => {
	if (held?.id !== e.pointerId) return;
	x = e.clientX - held.x;
	y = e.clientY - held.y;
	aim = clamp(aim + (e.clientX - lastX) * 0.6, -22, 22);
	lastX = e.clientX;
});

const drop = (e: PointerEvent) => {
	if (held?.id !== e.pointerId) return;
	held = null;
	missing.classList.remove('is-held');
	cancelAnimationFrame(frame);
	frame = 0;
	draw();
	const from = missing.style.transform;
	x = y = tilt = aim = 0;
	missing.style.transform = '';
	missing.animate([{ transform: from }, { transform: 'translate(0px, 0px) rotate(0deg)' }], {
		duration: 500,
		easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
	});
};
missing.addEventListener('pointerup', drop);
missing.addEventListener('pointercancel', drop);

setUpFrame();
setUpMagnets();
