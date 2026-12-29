/**
 * All work page (Figma page "All work", notes 02 to 07). The same cards make the pictures, the list,
 * the fan of cards put away and the deck you arrive with, so nothing is ever removed and added back.
 * Without this script the page is a plain wall of pictures in colour.
 */
import { $, $$, clamp, phone, reduced, setUpFrame, setUpMagnets } from './shared';
import { sizes } from './wall';

const soft = 'cubic-bezier(0.22, 1, 0.36, 1)';
const root = document.documentElement;
const room = $('[data-room]')!;
const stage = $('[data-stage]')!;
const wall = $('[data-wall]')!;
const items = $$('[data-item]', wall);
const frames = items.map((item) => $('[data-frame]', item)!);
const what = $<HTMLButtonElement>('[data-what]')!;
const view = $<HTMLButtonElement>('[data-view]')!;
const filter = $('[data-filter]')!;
const options = $$<HTMLButtonElement>('[data-show]', filter);
const away = $('[data-away]')!;

type State = { show: string; list: boolean };
let state: State = { show: 'everything', list: false };

const matches = (item: HTMLElement, show: string) => show === 'everything' || item.dataset.shows!.split(' ').includes(show);
const isAway = (item: HTMLElement) => item.classList.contains('is-away');
const label = (show: string) => $(`[data-show="${show}"] span`, filter)!.textContent!;

/* ---------- Colour follows the pointer, or the middle of the screen ---------- */

/** Phones and touch screens have nothing to point with. */
const hover = matchMedia('(any-hover: hover)');
const pointing = () => hover.matches && !phone.matches;
let leaving = 0;

function light(lit: HTMLElement[], preview = false) {
	clearTimeout(leaving);
	wall.classList.toggle('has-point', lit.length > 0);
	wall.classList.toggle('is-preview', preview);
	for (const item of items) item.classList.toggle('is-lit', lit.includes(item));
}

function setUpPointing() {
	items.forEach((item, i) => {
		const on = () => {
			if (isAway(item) || !pointing()) return;
			light([item]);
			if (state.list) float.show(i);
		};
		const off = () => {
			if (!pointing()) return;
			// Straight from one card to the next must not flash.
			clearTimeout(leaving);
			leaving = window.setTimeout(() => {
				light([]);
				float.hide();
			}, 80);
		};
		item.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && on());
		item.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && off());
		item.addEventListener('focusin', (e) => (e.target as Element).matches(':focus-visible') && on());
		item.addEventListener('focusout', off);
	});
}

/** Touch screens: exactly one row has its colour, the one at the middle line. */
function lightMiddle() {
	if (pointing()) return;
	const rows = new Map<number, HTMLElement[]>();
	for (const item of items) {
		if (isAway(item)) continue;
		rows.set(item.offsetTop, [...(rows.get(item.offsetTop) ?? []), item]);
	}
	const middle = innerHeight / 2;
	let best: HTMLElement[] = [];
	let distance = Infinity;
	for (const row of rows.values()) {
		const r = frames[items.indexOf(row[0])].getBoundingClientRect();
		const d = Math.max(r.top - middle, middle - r.bottom, 0);
		if (d < distance) [best, distance] = [row, d];
	}
	for (const item of items) item.classList.toggle('is-lit', (scrollY < 40 ? [...rows.values()][0] : best)?.includes(item));
	wall.classList.remove('has-point', 'is-preview');
}

/* ---------- The cover that floats beside a row of the list ---------- */

const float = (() => {
	const box = $('[data-float]')!;
	let images: HTMLImageElement[] = [];
	let x = 0;
	let target = 0;
	let frame = 0;
	const tick = () => {
		// About 0.3s behind the pointer.
		x += (target - x) * 0.12;
		box.style.translate = `${x}px 0`;
		frame = box.classList.contains('is-on') || Math.abs(target - x) > 0.5 ? requestAnimationFrame(tick) : 0;
	};
	wall.addEventListener('pointermove', (e) => {
		if (!state.list || reduced.matches || e.pointerType === 'touch') return;
		const r = stage.getBoundingClientRect();
		target = clamp(e.clientX - (r.left + r.width * 0.675), -120, 120);
		if (!frame) frame = requestAnimationFrame(tick);
	});
	return {
		show(i: number) {
			if (!images.length) {
				images = frames.map((f) => {
					const img = new Image();
					img.alt = '';
					const cover = $<HTMLImageElement>('img', f)!;
					img.src = cover.currentSrc || cover.src;
					box.append(img);
					return img;
				});
			}
			images.forEach((img, n) => img.classList.toggle('is-on', n === i));
			const top = `${items[i].offsetTop - 285 + 10}px`;
			if (!box.classList.contains('is-on')) {
				// Opens where it belongs instead of sliding there from the last row.
				box.style.transitionProperty = 'opacity, scale';
				box.style.top = top;
				void box.offsetWidth;
				box.style.transitionProperty = '';
			}
			box.style.top = top;
			box.classList.add('is-on');
		},
		hide: () => box.classList.remove('is-on'),
	};
})();

/* ---------- Cards travel from where they were to where they belong ---------- */

type Place = { x: number; y: number; w: number; h: number; turn: number; round: string; opacity: string };

/** Position without the turn: the middle of a box stays put when it is turned. */
function place(frame: HTMLElement): Place {
	const r = frame.getBoundingClientRect();
	const css = getComputedStyle(frame);
	const w = frame.offsetWidth;
	const h = frame.offsetHeight;
	return {
		x: r.left + r.width / 2 - w / 2,
		y: r.top + r.height / 2 - h / 2,
		w,
		h,
		turn: parseFloat(css.rotate) || 0,
		round: css.borderTopLeftRadius,
		opacity: css.opacity,
	};
}

const keyframe = (p: Place, home: Place): Keyframe => ({
	translate: `${p.x - home.x}px ${p.y - home.y}px`,
	width: `${p.w}px`,
	height: `${p.h}px`,
	rotate: `${p.turn}deg`,
	borderRadius: p.round,
	opacity: p.opacity,
});

let running: Animation[] = [];

function travel(change: () => void, duration: number, swapView: boolean) {
	const cards = items.map((item) => $('.aw-name', item)!);
	const spot = (el: HTMLElement) => el.getBoundingClientRect();
	const before = frames.map(place);
	const wereAway = items.map(isAway);
	const words = cards.map(spot);
	running.forEach((a) => a.cancel());
	running = [];
	change();
	if (reduced.matches) {
		wall.animate({ opacity: [0, 1] }, 150);
		return;
	}
	const after = frames.map(place);
	items.forEach((item, i) => {
		const going = isAway(item);
		const moved = going || wereAway[i];
		// Cards that leave or come back go one after the other, from the last to the first.
		const delay = moved && going !== wereAway[i] ? (items.length - 1 - i) * 30 : 0;
		running.push(
			frames[i].animate([keyframe(before[i], after[i]), keyframe(after[i], after[i])], {
				duration,
				delay,
				easing: soft,
				fill: 'backwards',
			}),
		);
		if (going) return;
		const texts = $$('.aw-link > :not(.aw-cover)', item);
		if (wereAway[i] || swapView) {
			for (const text of texts)
				text.animate(
					{ opacity: [0, 1], translate: [swapView && state.list ? '-24px 0' : '0 0', '0 0'] },
					{ duration: 600, delay: swapView ? i * 20 : 300, easing: soft, fill: 'backwards' },
				);
		} else {
			const now = spot(cards[i]);
			const from = `${words[i].left - now.left}px ${words[i].top - now.top}px`;
			for (const text of texts) text.animate({ translate: [from, '0 0'] }, { duration, easing: soft });
		}
	});
}

/** The old word slides up and out, the new one comes in from below. */
function roll(box: HTMLElement, text: string) {
	const old = box.lastElementChild as HTMLElement;
	if (old.textContent === text) return;
	const from = box.offsetWidth;
	const next = document.createElement('span');
	next.textContent = text;
	box.replaceChildren(next);
	if (reduced.matches) return;
	const to = box.offsetWidth;
	box.prepend(old);
	old.setAttribute('aria-hidden', 'true');
	const options = { duration: 450, easing: soft };
	next.animate({ translate: ['0 100%', '0 0'] }, options);
	box.animate({ width: [`${from}px`, `${to}px`] }, options);
	const out = old.animate({ translate: ['0 0', '0 -100%'] }, { ...options, fill: 'forwards' });
	out.onfinish = () => old.remove();
}

/* ---------- What is shown, and how ---------- */

function arrange(next: State) {
	state = next;
	room.dataset.as = state.list ? 'list' : 'pictures';
	const shown = items.filter((item) => matches(item, state.show));
	const put = items.filter((item) => !matches(item, state.show));
	const size = sizes(shown.length);
	shown.forEach((item, i) => {
		item.classList.remove('is-away');
		item.dataset.d = size[i].d;
		item.dataset.m = size[i].m;
	});
	put.forEach((item, i) => {
		item.classList.add('is-away');
		item.style.setProperty('--k', String(i));
		item.style.setProperty('--c', String(i - (put.length - 1) / 2));
	});
	const gaps = Math.max(put.length - 1, 1);
	wall.style.setProperty('--deg', String(Math.min(29.4 / gaps, 9)));
	wall.style.setProperty('--deg-wide', String(Math.min(33.4 / gaps, 11)));
	for (const item of items) {
		const link = $('.aw-link', item)!;
		link.tabIndex = isAway(item) ? -1 : 0;
		if (!link.hasAttribute('href')) link.removeAttribute('tabindex');
		if (isAway(item)) item.setAttribute('aria-hidden', 'true');
		else item.removeAttribute('aria-hidden');
	}
	room.classList.toggle('has-away', put.length > 0);
	away.hidden = !put.length;
	$('[data-away-count]', away)!.textContent = `${put.length} put away.`;
	light([]);
	float.hide();
}

function go(next: State, remember = true) {
	if (next.show === state.show && next.list === state.list) return;
	const swapView = next.list !== state.list;
	travel(() => arrange(next), swapView ? 600 : 700, swapView);
	const shown = items.filter((item) => !isAway(item)).length;
	const word = state.list ? 'a list' : 'pictures';
	roll($('.aw__word', what)!, label(state.show));
	roll($('.aw__word', view)!, word);
	view.setAttribute('aria-label', state.list ? 'a list, switch to pictures' : 'pictures, switch to a list');
	$('[data-count]')!.textContent = String(shown);
	$('[data-said]')!.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}, as ${word}`;
	for (const o of options) o.setAttribute('aria-checked', String(o.dataset.show === state.show));
	if (remember) {
		const url = new URL(location.href);
		if (state.show === 'everything') url.searchParams.delete('show');
		else url.searchParams.set('show', state.show);
		if (state.list) url.searchParams.set('as', 'list');
		else url.searchParams.delete('as');
		try {
			history.pushState(null, '', url);
		} catch {
			// Inside a sandboxed preview the address can't change. The page still works.
		}
	}
	lightMiddle();
}

const fromAddress = (): State => {
	const q = new URLSearchParams(location.search);
	const show = q.get('show') ?? '';
	return { show: options.some((o) => o.dataset.show === show) ? show : 'everything', list: q.get('as') === 'list' };
};

/* ---------- The menu under the first word, a sheet on phones ---------- */

function setUpFilter() {
	let open = false;
	let closing = 0;

	function set(next: boolean, focus = true) {
		if (next === open) return;
		open = next;
		what.setAttribute('aria-expanded', String(open));
		room.classList.toggle('is-sheet', open && phone.matches);
		root.classList.toggle('is-locked', open && phone.matches);
		clearTimeout(closing);
		if (open) {
			filter.hidden = false;
			void filter.offsetWidth;
			filter.classList.add('is-open');
			options.find((o) => o.dataset.show === state.show)!.focus({ preventScroll: true });
			// Opening isn't pointing yet: nothing changes until you move to another choice.
			unlight();
		} else {
			filter.classList.remove('is-open');
			closing = window.setTimeout(() => (filter.hidden = true), phone.matches ? 400 : 250);
			unlight();
			if (focus) what.focus({ preventScroll: true });
		}
	}
	const unlight = () => {
		light([]);
		lightMiddle();
	};

	what.addEventListener('click', () => set(!open));
	document.addEventListener('pointerdown', (e) => {
		if (open && !(e.target as Element).closest('.aw__menu, [data-what]')) set(false, false);
	});
	filter.addEventListener('keydown', (e) => {
		const i = options.indexOf(document.activeElement as HTMLButtonElement);
		const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: options.length - 1 }[e.key];
		if (to !== undefined) {
			e.preventDefault();
			options[(to + options.length) % options.length].focus();
		} else if (e.key === 'Tab') set(false, false);
	});
	document.addEventListener('keydown', (e) => open && e.key === 'Escape' && set(false));

	for (const option of options) {
		// Pointing at a choice shows which projects it would keep.
		const preview = () => {
			if (!open || !pointing()) return;
			const show = option.dataset.show!;
			if (show === state.show) light([]);
			else light(items.filter((item) => !isAway(item) && matches(item, show)), true);
		};
		option.addEventListener('pointerenter', (e) => {
			if (e.pointerType === 'touch') return;
			option.focus({ preventScroll: true });
			preview();
		});
		option.addEventListener('focus', preview);
		option.addEventListener('click', () => {
			set(false);
			go({ ...state, show: option.dataset.show! });
		});
	}

	// Swipe the sheet down to close it.
	let from = 0;
	let drag = 0;
	filter.addEventListener('pointerdown', (e) => {
		if (phone.matches) from = e.clientY;
	});
	addEventListener('pointermove', (e) => {
		if (!from) return;
		drag = Math.max(0, e.clientY - from);
		filter.classList.toggle('is-dragged', drag > 0);
		filter.style.setProperty('--drag', `${drag}px`);
	});
	const release = () => {
		if (!from) return;
		from = 0;
		filter.classList.remove('is-dragged');
		filter.style.removeProperty('--drag');
		if (drag > 70) set(false, false);
		drag = 0;
	};
	addEventListener('pointerup', release);
	addEventListener('pointercancel', release);
}

function setUpFan() {
	const back = () => go({ ...state, show: 'everything' });
	$('[data-back]', away)!.addEventListener('click', () => {
		back();
		what.focus({ preventScroll: true });
	});
	wall.addEventListener('click', (e) => {
		const item = (e.target as Element).closest<HTMLElement>('[data-item]');
		if (!item) return;
		if (isAway(item)) {
			e.preventDefault();
			back();
		} else if (!phone.matches) light([item]); // Keeps its colour while the case study loads.
	});
	wall.addEventListener('pointerover', (e) => {
		wall.classList.toggle('is-wide', e.pointerType !== 'touch' && !!(e.target as Element).closest('.is-away'));
	});
	wall.addEventListener('pointerleave', () => wall.classList.remove('is-wide'));
}

/* ---------- Arriving from See all work: a deck, a fan, then every card to its place (note 06) ---------- */

const deckTurns = [-3, 4, -2, 3, -5, 2, -4, 5, -1, 1, -3, 0];

function deal() {
	root.classList.replace('aw-deal', 'aw-dealt');
	stage.classList.add('is-dealing');
	const homes = frames.map(place);
	const last = Math.max(items.length - 1, 1);
	const scale = Math.min(innerWidth / 1440, 1);
	const middle = { x: innerWidth / 2, y: Math.min(538, innerHeight * 0.6) };
	const at = (x: number, y: number, w: number, h: number, turn: number, opacity = '1'): Place => ({
		x: x - w / 2,
		y: y - h / 2,
		w,
		h,
		turn,
		round: '13px',
		opacity,
	});
	const size = Math.max(scale, 0.5);
	running = frames.map((frame, i) => {
		const step = i / last - 0.5;
		const arc = (step * 11) ** 2 * 4.17;
		const deck = at(middle.x, middle.y, 300 * size, 380 * size, deckTurns[i % 12]);
		const fan = at(middle.x + step * 1144 * scale, middle.y + (arc - 1) * scale, 240 * size, 304 * size, step * 33);
		const home = homes[i];
		const seen = home.y < innerHeight;
		items[i].style.zIndex = String(i + 1);
		const wait = seen ? Math.min(i, 6) * 40 : 0;
		const total = 120 + 520 + 800 + wait;
		const steps: Keyframe[] = [
			{ ...keyframe(deck, home), offset: 0, easing: 'linear' },
			{ ...keyframe(deck, home), offset: 120 / total, easing: soft },
			{ ...keyframe(fan, home), offset: 640 / total, easing: 'linear' },
			{ ...keyframe(fan, home), offset: (640 + wait) / total, easing: soft },
		];
		// Only the first screen flies home. The rest fade from the fan and wait further down.
		if (seen) steps.push({ ...keyframe(home, home), offset: 1 });
		else steps.push({ ...keyframe(fan, home), opacity: '0', offset: 900 / total }, { ...keyframe(fan, home), opacity: '0', offset: 1 });
		return frame.animate(steps, { duration: total, fill: 'backwards' });
	});
	// The first frames are in place, so the cards can be seen now. Words come in with the fan.
	requestAnimationFrame(() => root.classList.add('aw-words'));
	const edge = window.setTimeout(() => stage.classList.remove('is-dealing'), 760);
	const finish = () => running.forEach((a) => a.finish());
	const events = ['wheel', 'keydown', 'touchmove', 'pointerdown', 'resize'];
	for (const e of events) addEventListener(e, finish, { once: true, passive: true });
	Promise.allSettled(running.map((a) => a.finished)).then(() => {
		clearTimeout(edge);
		stage.classList.remove('is-dealing');
		for (const item of items) item.style.zIndex = '';
		for (const e of events) removeEventListener(e, finish);
	});
}

function init() {
	setUpFrame();
	setUpMagnets();
	setUpPointing();
	setUpFilter();
	setUpFan();
	view.addEventListener('click', () => go({ ...state, list: !state.list }));
	addEventListener('popstate', () => go(fromAddress(), false));

	const start = fromAddress();
	if (start.show !== 'everything' || start.list) {
		// A shared link opens as it was, with nothing flying about.
		const still = running;
		go(start, false);
		running.forEach((a) => a.finish());
		running = still;
	}
	if (root.classList.contains('aw-deal')) deal();

	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(() => {
			queued = false;
			lightMiddle();
		});
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	lightMiddle();
	// Back from a case study: nothing stays lit.
	addEventListener('pageshow', (e) => e.persisted && light([]));
}

init();
