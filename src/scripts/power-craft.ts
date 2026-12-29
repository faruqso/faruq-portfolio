/** Power Craft's own moments, both tied to scroll: the words that drift (PC 02) and the six layers (PC 04). */
import { $, $$, clamp, easeInOut, phone, reduced } from './shared';

if (!reduced.matches) {
	const words = $$('[data-drift]');
	const list = $('[data-layers]')!;
	const plates = $$('li', list).map((item) => ({
		item,
		art: $<SVGElement>('.pc-plate', item)!,
		label: $('p', item)!,
	}));
	let queued = false;

	const draw = () => {
		queued = false;
		if (scrollY < innerHeight * 2) for (const row of words) row.style.transform = `translateX(${-scrollY * 0.3}px)`;

		const box = list.getBoundingClientRect();
		// Apart over half a screen, starting when the panel is about a third of the way up.
		const p = clamp((innerHeight * 0.7 - box.top) / (innerHeight * 0.5));
		const e = easeInOut(p);
		const u = box.width / (phone.matches ? 374 : 1408);
		const [w, h] = phone.matches ? [137.7, 216.7] : [229.6, 361.2];
		for (const { item, art, label } of plates) {
			const x = Number(item.style.getPropertyValue(phone.matches ? '--mx' : '--x'));
			const y = phone.matches ? Number(item.style.getPropertyValue('--my')) : 128.6;
			// All six start in the middle as one closed power bank, facing you.
			const dx = (box.width / 2 - (x + w / 2) * u) * (1 - e);
			const dy = (box.height / 2 - (y + h / 2) * u) * (1 - e);
			art.style.transform = `matrix(${1 - 0.0833 * e}, ${0.3996 * e}, 0, 1, ${dx}, ${dy})`;
			label.style.opacity = String(clamp((p - 0.8) / 0.2));
		}
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(draw);
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	draw();
}
