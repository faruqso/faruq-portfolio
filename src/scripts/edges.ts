/**
 * The colours down both edges of the screen, as CSS backgrounds. When a page leaves, its picture shrinks; these carry its
 * sections' own colours on to the screen's edges (Dev spec 13).
 */
import { $$ } from './shared';

type Colour = [r: number, g: number, b: number, a: number];
type Stop = [at: number, colour: Colour];

const STEP = 24;

const toColour = (css: string): Colour => {
	const [r = 0, g = 0, b = 0, a = 1] = (css.match(/[\d.]+/g) ?? []).map(Number);
	// color(srgb …), which color-mix() gives, counts from 0 to 1.
	return css.startsWith('color(') ? [r * 255, g * 255, b * 255, a] : [r, g, b, a];
};

/** The stops of a plain top-to-bottom gradient; null for any other picture. */
function toStops(image: string): Stop[] | null {
	const inner = /^linear-gradient\((.*)\)$/.exec(image)?.[1];
	if (!inner || /^(to|-?[\d.]+(deg|turn|rad))\b/.test(inner)) return null;
	const parts = inner.match(/(rgba?|color)\([^)]*\)( [\d.]+%)?/g) ?? [];
	if (parts.length < 2) return null;
	return parts.map((part, i) => {
		const at = /\) ([\d.]+)%$/.exec(part)?.[1];
		return [at ? Number(at) / 100 : i / (parts.length - 1), toColour(part.replace(/ [\d.]+%$/, ''))];
	});
}

function along(stops: Stop[], at: number): Colour {
	const next = stops.findIndex(([p]) => p >= at);
	if (next === 0) return stops[0][1];
	if (next < 0) return stops[stops.length - 1][1];
	const [p, from] = stops[next - 1];
	const [q, to] = stops[next];
	return from.map((v, i) => v + ((to[i] - v) * (at - p)) / (q - p || 1)) as Colour;
}

/**
 * The width of the scrollbar's strip, then a background in two halves, each a column of the colours at that edge.
 */
export function edges(): string {
	// Layers that let the pointer through count too: curves, dims and scrims.
	const all = document.createElement('style');
	all.textContent = '* { pointer-events: auto !important; }';
	document.head.append(all);

	const known = new Map<Element, { colour: Colour; stops: Stop[] | null; opacity: number; top: number; height: number }>();
	const look = (el: Element) => {
		let it = known.get(el);
		if (!it) {
			const css = getComputedStyle(el);
			const r = el.getBoundingClientRect();
			let opacity = 1;
			for (let up: Element | null = el; up; up = up.parentElement) opacity *= Number(getComputedStyle(up).opacity);
			it = { colour: toColour(css.backgroundColor), stops: toStops(css.backgroundImage), opacity, top: r.top, height: r.height };
			known.set(el, it);
		}
		return it;
	};
	const canvas = toColour(getComputedStyle(document.body).backgroundColor);

	const colourAt = (x: number, y: number) => {
		const seen = [0, 0, 0];
		let left = 1;
		const under = (c: Colour, opacity: number) => {
			const a = c[3] * opacity * left;
			for (let i = 0; i < 3; i++) seen[i] += c[i] * a;
			left -= a;
		};
		for (const el of document.elementsFromPoint(x, y)) {
			if (left < 0.01) break;
			const it = look(el);
			if (it.stops) under(along(it.stops, (y - it.top) / it.height), it.opacity);
			under(it.colour, it.opacity);
		}
		under([canvas[0], canvas[1], canvas[2], 1], 1);
		return seen;
	};

	/** A few points, and closer ones only where the colour jumps; the gradient fills in the rest. */
	const column = (x: number) => {
		const stops: string[] = [];
		const add = (y: number, colour: number[]) =>
			stops.push(`rgb(${colour.map(Math.round).join(' ')}) ${((y / innerHeight) * 100).toFixed(2)}%`);
		const between = (y0: number, c0: number[], y1: number, c1: number[]) => {
			if (c0.every((v, i) => Math.abs(v - c1[i]) < 6)) return;
			if (y1 - y0 <= 1) {
				add(y1, c0);
				add(y1, c1);
				return;
			}
			const y = Math.floor((y0 + y1) / 2);
			const c = colourAt(x, y);
			between(y0, c0, y, c);
			between(y, c, y1, c1);
		};
		let y = 0;
		let colour = colourAt(x, y);
		add(y, colour);
		while (y < innerHeight - 1) {
			const next = Math.min(y + STEP, innerHeight - 1);
			const then = colourAt(x, next);
			between(y, colour, next, then);
			add(next, then);
			y = next;
			colour = then;
		}
		return `linear-gradient(${stops.join(', ')})`;
	};

	// The page's own right edge, not the scrollbar's.
	const right = Math.max(...$$('body > *').map((el) => el.getBoundingClientRect().right).filter((r) => r <= innerWidth));
	const css = `${innerWidth - right}px|${column(1)} 0 0 / 50.1% 100% no-repeat, ${column(right - 2)} 100% 0 / 50.1% 100% no-repeat`;
	all.remove();
	return css;
}
