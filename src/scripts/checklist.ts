/**
 * The launch checklist's ticks: saved in this browser, counted, printed and cleared.
 * Everything it drives sits inside a `[data-checklist]`. The page and the audit sheet share one storage key.
 */
import { $, $$, reduced } from './shared';

const KEY = 'launch-checklist-v1';

const read = (): Set<string> => {
	try {
		return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
	} catch {
		return new Set();
	}
};

/** The old number leaves, the new one comes in: from below when it goes up, from above when it goes down. */
function roll(el: HTMLElement, to: number, moving: boolean) {
	const now = el.lastElementChild as HTMLElement;
	const from = Number(now.textContent);
	if (from === to) return;
	for (const old of [...el.children]) if (old !== now) old.remove();
	if (!moving || reduced.matches) {
		now.textContent = String(to);
		return;
	}
	const next = now.cloneNode() as HTMLElement;
	next.textContent = String(to);
	now.style.position = 'absolute';
	el.append(next);
	const way = to > from ? 1 : -1;
	const timing: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' };
	next.animate([{ transform: `translateY(${100 * way}%)` }, { transform: 'none' }], timing);
	now.animate([{ transform: 'none' }, { transform: `translateY(${-100 * way}%)` }], timing).onfinish = () => now.remove();
}

function setUp(root: HTMLElement) {
	const boxes = $$<HTMLInputElement>('input[data-check]', root);
	const numbers = $$('[data-count]', root);
	const said = $('[data-said]', root);
	const fill = $('[data-fill]', root);
	const parts = [...new Set(boxes.map((b) => b.dataset.in!))].map((part) => ({
		boxes: boxes.filter((b) => b.dataset.in === part),
		label: $(`[data-part-count="${part}"]`, root),
		segments: $$(`[data-segment="${part}"]`, root),
		bar: $(`[data-part-fill="${part}"]`, root),
	}));

	const render = (moving = false) => {
		const done = boxes.filter((b) => b.checked).length;
		for (const n of numbers) {
			roll(n, done, moving);
			if (moving && done === boxes.length && !reduced.matches)
				n.animate({ scale: ['1', '1.03', '1'] }, { duration: 300, delay: 150, easing: 'ease-out' });
		}
		if (fill) fill.style.scale = `${done / boxes.length} 1`;
		for (const part of parts) {
			const n = part.boxes.filter((b) => b.checked).length;
			if (part.label) part.label.textContent = `${n}/${part.boxes.length}`;
			part.segments.forEach((s, i) => s.classList.toggle('is-full', i < n));
			if (part.bar) part.bar.style.scale = `${n / part.boxes.length} 1`;
		}
		if (said && moving) said.textContent = `${done} of ${boxes.length} done`;
	};

	const save = () => {
		try {
			localStorage.setItem(KEY, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.dataset.check)));
		} catch {
			/* private mode: ticks just won't persist */
		}
	};

	const load = () => {
		const saved = read();
		for (const box of boxes) box.checked = saved.has(box.dataset.check!);
		render();
	};

	for (const box of boxes)
		box.addEventListener('change', () => {
			save();
			render(true);
		});
	for (const b of $$('[data-print]', root)) b.addEventListener('click', () => window.print());
	for (const b of $$('[data-reset]', root))
		b.addEventListener('click', () => {
			for (const box of boxes) box.checked = false;
			save();
			render(true);
		});
	// Ticked in another tab, or before the sheet was opened.
	addEventListener('storage', (e) => e.key === KEY && load());
	root.addEventListener('checklist:refresh', load);
	load();
}

export const setUpChecklists = () => $$('[data-checklist]').forEach(setUp);
