/** Photora's signature: 128 portraits fly in and spell the word, tied to scroll both ways (PH 04). */
import { word } from '../data/photora';
import { $, clamp, phone, reduced } from './shared';

const panel = $('[data-word]')!;
const canvas = $('canvas', panel) as HTMLCanvasElement;
const pen = canvas.getContext?.('2d');

if (!reduced.matches && pen) {
	const TILE = [24, 29.3];
	// Every visit spreads them the same way, so nothing jumps between two draws.
	let seed = 7;
	const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	const tiles = word.split(' ').map((t) => {
		const [col, row, face] = t.split('.').map(Number);
		return { x: col * 19.625, y: row * 20.54, face, fromX: random(), fromY: random(), tilt: (random() - 0.5) * 1.6 };
	});
	const faces = new Image();
	let near = false;
	let queued = false;

	const draw = () => {
		queued = false;
		const box = panel.getBoundingClientRect();
		const ratio = Math.min(devicePixelRatio || 1, 2);
		const [w, h] = [Math.round(box.width * ratio), Math.round(box.height * ratio)];
		if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
		// From 30% of the panel in view, over 40% of a screen.
		const p = clamp((innerHeight - box.top - box.height * 0.3) / (innerHeight * 0.4));
		const small = phone.matches;
		const u = small ? box.width / 374 : box.width / 1408;
		const [left, top] = small ? [16, 153] : [64, 150];
		pen.setTransform(ratio, 0, 0, ratio, 0, 0);
		pen.clearRect(0, 0, box.width, box.height);
		for (const t of tiles) {
			// On phones only the first letters fit, so only those are drawn.
			if (small && t.x > 360) continue;
			// Letters land from left to right.
			const late = small ? t.x / 360 : t.x / 1280;
			const q = clamp(p * 1.6 - late * 0.6);
			const e = 1 - (1 - q) ** 3;
			const x = (left + t.x + TILE[0] / 2) * u;
			const y = (top + t.y + TILE[1] / 2) * u;
			const fx = t.fromX * box.width;
			const fy = t.fromY * box.height;
			pen.setTransform(ratio, 0, 0, ratio, (fx + (x - fx) * e) * ratio, (fy + (y - fy) * e) * ratio);
			pen.rotate(t.tilt * (1 - e));
			pen.drawImage(faces, t.face * 72, 0, 72, 88, (-TILE[0] / 2) * u, (-TILE[1] / 2) * u, TILE[0] * u, TILE[1] * u);
		}
	};
	const schedule = () => {
		if (queued || !near) return;
		queued = true;
		requestAnimationFrame(draw);
	};
	faces.onload = () => {
		panel.classList.add('is-flying');
		new IntersectionObserver(([entry]) => {
			near = entry.isIntersecting;
			schedule();
		}).observe(panel);
		addEventListener('scroll', schedule, { passive: true });
		addEventListener('resize', schedule);
	};
	faces.src = '/images/work/photora/faces.webp';
}
