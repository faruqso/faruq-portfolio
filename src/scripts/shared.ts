/**
 * Motion shared by the home page and every case study: helpers, logo, magnetic buttons, menu, clock.
 * Values come from the Figma "DEV NOTES · Motion spec" cards and the case study "Shared note" cards.
 */

export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [
	...root.querySelectorAll<T>(s),
];

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
export const phone = matchMedia('(max-width: 767px)');

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const easeInOut = (p: number) => p * p * (3 - 2 * p);

/** Solve a CSS cubic-bezier for progress x, so JS tweens match the CSS curves. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
	const at = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
	return (x: number) => {
		// Exactly 0 and 1 at the ends, so things land where they should.
		if (x <= 0 || x >= 1) return clamp(x);
		let lo = 0;
		let hi = 1;
		for (let i = 0; i < 22; i++) {
			const mid = (lo + hi) / 2;
			if (at(mid, x1, x2) < x) lo = mid;
			else hi = mid;
		}
		return at(lo, y1, y2);
	};
}
export const easeCurve = bezier(0.76, 0, 0.24, 1);
export const easeSoft = bezier(0.22, 1, 0.36, 1);
const easeOut = bezier(0, 0, 0.58, 1);
/** power3.out, as the films draw it. */
const easeLetters = bezier(0.22, 0.61, 0.35, 1);

/* ---------- Logo: "f." opens into "faruqso." (Dev spec 14) ---------- */

/** How long the unfold takes, in seconds. */
const UNFOLD = 0.95;
/** Leaving is the same thing backwards, this much faster. */
const FOLD_SPEED = 1.4;
/** From the full stop's place to the start of the line, under the f. */
const LINE_START = { x: -76.03, y: 14.76 };

const easeStopUp = bezier(0.6, 0, 0.4, 1);

/** Draws one copy of the logo at any moment `t` of the unfold: 0 is "f.", UNFOLD is "faruqso.". */
function logoDrawer(logo: HTMLElement) {
	const line = $<SVGElement>('.logo__line', logo)!;
	const path = $<SVGPathElement>('path', line)!;
	const letters = $$('.logo__letter', logo);
	const dot = $('.logo__dot', logo)!;
	const stop = $('.logo__stop', logo)!;
	const part = (t: number, start: number, length: number) => clamp((t - start) / length);

	return (t: number) => {
		if (reduced.matches) {
			// The stylesheet fades between the two.
			logo.classList.toggle('is-open', t > 0);
			for (const el of [line, path, dot, stop, ...letters]) {
				for (const name of ['opacity', 'transform', 'stroke-dashoffset', 'animation']) el.style.removeProperty(name);
			}
			return;
		}
		logo.classList.remove('is-open');

		const own = easeOut(part(t, 0, 0.12));
		dot.style.opacity = String(1 - own);
		dot.style.transform = own ? `scale(${1 - 0.8 * own})` : '';

		// Winds back to 1.2% of its length, a dot, which the full stop then takes over.
		if (t > 0) path.style.animation = 'none';
		path.style.strokeDashoffset = String(0.988 * easeLetters(part(t, 0.1, 0.45)));
		line.style.opacity = String(1 - part(t, 0.55, 0.01));

		letters.forEach((letter, i) => {
			const p = easeLetters(part(t, 0.15 + i * 0.05, 0.4));
			letter.style.opacity = String(p);
			letter.style.transform = p < 1 ? `translateY(${6 * (1 - p)}px)` : '';
		});

		const across = easeLetters(part(t, 0.55, 0.4));
		const up = easeStopUp(part(t, 0.55, 0.35));
		stop.style.opacity = String(part(t, 0.52, 0.03));
		// No transform once it lands, so it is as sharp as the letters.
		stop.style.transform =
			across < 0.9999
				? `translate(${LINE_START.x * (1 - across)}px, ${LINE_START.y * (1 - up)}px) scale(${0.5 + 0.5 * across})`
				: '';
	};
}

/** The header's F, on hover. Phones have no hover; there the menu moves it. */
export function setUpLogo() {
	const logo = $('[data-logo]')!;
	const draw = logoDrawer(logo);
	let over = false;
	let t = 0;
	let last = 0;
	let frame = 0;

	const step = (now: number) => {
		const passed = Math.max(now - last, 0) / 1000;
		last = now;
		t = reduced.matches ? (over ? UNFOLD : 0) : clamp(t + (over ? passed : -passed * FOLD_SPEED), 0, UNFOLD);
		draw(t);
		frame = t === (over ? UNFOLD : 0) ? 0 : requestAnimationFrame(step);
	};
	const turn = (next: boolean) => {
		if (next === over) return;
		over = next;
		if (frame) return;
		last = performance.now();
		frame = requestAnimationFrame(step);
	};
	// Ask the pointer itself, as the magnetic buttons do.
	logo.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && !phone.matches && turn(true));
	logo.addEventListener('pointerleave', () => turn(false));
}

/** The menu's name: the same F, moved by the menu opening and closing. All times count from the tap, in seconds. */
function setUpMenuName(menu: HTMLElement) {
	const logo = $('[data-menu-logo]', menu)!;
	const header = $('[data-logo]')!;
	const drawName = logoDrawer(logo);
	const drawHeader = logoDrawer(header);
	const easeLift = bezier(0.64, 0, 0.78, 0);
	const ABOVE = -80;
	let t = 0; // the unfold
	let y = 0; // how far the logo is from its place
	let from = 0; // where it began
	let shared = false; // phones, F in view: the page's copy moves too
	let frame = 0;

	/** Where the header's F is now, seen from the menu's place for it. */
	const home = () => {
		if (!phone.matches) return ABOVE;
		const r = header.getBoundingClientRect();
		return r.bottom <= 0 ? ABOVE : Math.min(r.top - logo.offsetTop, 0);
	};

	const draw = () => {
		drawName(t);
		logo.style.transform = y ? `translateY(${y}px)` : '';
		if (!shared) return;
		drawHeader(t);
		header.style.transform = y !== from ? `translateY(${y - from}px)` : '';
	};

	const run = (tick: (at: number, passed: number) => boolean) => {
		cancelAnimationFrame(frame);
		const start = performance.now();
		let last = start;
		const step = (now: number) => {
			const more = tick(Math.max(now - start, 0) / 1000, Math.max(now - last, 0) / 1000);
			last = Math.max(now, last);
			draw();
			if (more) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
	};

	return {
		/** `fresh` is false when the menu was still closing: then it goes on from where it is. */
		open(fresh: boolean) {
			if (fresh) {
				header.style.transform = '';
				t = 0;
				y = from = reduced.matches ? 0 : home();
				shared = !reduced.matches && phone.matches && from > ABOVE;
			}
			if (reduced.matches) {
				cancelAnimationFrame(frame);
				t = UNFOLD;
				y = 0;
				return draw();
			}
			draw();
			const gone = from === ABOVE;
			const dropAt = fresh && gone ? 0.4 : 0;
			const unfoldAt = !fresh ? 0 : gone ? 0.65 : 0.2;
			const y0 = y;
			run((at, passed) => {
				y = y0 * (1 - easeSoft(clamp((at - dropAt) / 0.55)));
				// Only the part of this frame after the start counts.
				t = clamp(t + Math.min(passed, Math.max(at - unfoldAt, 0)), 0, UNFOLD);
				return t < UNFOLD || y !== 0;
			});
		},
		/** Folds, then goes back up. Returns how long the sheet waits, in ms, so the fold is seen. */
		close(): number {
			if (reduced.matches) return 0;
			const wait = 550 * (t / UNFOLD);
			let y0 = y;
			let to = 0;
			let liftAt = -1;
			run((at, passed) => {
				t = clamp(t - passed * FOLD_SPEED, 0, UNFOLD);
				if (t > 0) return true;
				if (liftAt < 0) {
					liftAt = at;
					y0 = y;
					// A link to a part of this page may have scrolled the header away.
					to = home() === ABOVE ? ABOVE : from;
				}
				const p = clamp((at - liftAt) / 0.4);
				y = y0 + (to - y0) * easeLift(p);
				if (p < 1) return true;
				// Both copies rest again, wherever the page is now.
				y = from;
				return false;
			});
			return wait;
		},
	};
}

/* ---------- Magnetic buttons (Dev spec 02) ---------- */

export function setUpMagnets(selector = '[data-magnetic]') {
	if (!$(selector)) return;
	const items = $$(selector).map((el) => ({
		el,
		inner: $('[data-mag-inner]', el) ?? $('span', el) ?? document.createElement('span'),
		round: el.dataset.magnetic === 'round',
		x: 0,
		y: 0,
		ix: 0,
		iy: 0,
		tx: 0,
		ty: 0,
		tix: 0,
		tiy: 0,
		inside: false,
		timer: 0,
	}));
	let frame = 0;
	let last = 0;

	const tick = (now: number) => {
		// Roughly a 0.2s power3.out follow.
		// A frame's timestamp can be a little older than `last`; without the clamp the button first jumps away.
		const k = 1 - Math.exp(-clamp(now - last, 0, 50) / 55);
		last = now;
		let moving = false;
		for (const m of items) {
			m.x += (m.tx - m.x) * k;
			m.y += (m.ty - m.y) * k;
			m.ix += (m.tix - m.ix) * k;
			m.iy += (m.tiy - m.iy) * k;
			if (Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) + Math.abs(m.tix - m.ix) > 0.05) moving = true;
			m.el.style.translate = m.tx || m.ty || moving ? `${m.x}px ${m.y}px` : '';
			m.inner.style.translate = m.tix || m.tiy || moving ? `${m.ix}px ${m.iy}px` : '';
		}
		frame = moving ? requestAnimationFrame(tick) : 0;
	};

	const enter = (m: (typeof items)[number]) => {
		m.inside = true;
		clearTimeout(m.timer);
		m.el.classList.remove('is-out');
		m.el.classList.add('is-in');
	};

	const leave = (m: (typeof items)[number]) => {
		m.inside = false;
		m.tx = m.ty = m.tix = m.tiy = 0;
		m.el.classList.remove('is-in');
		m.el.classList.add('is-out');
		// Once the fill has left through the top, it resets below.
		m.timer = window.setTimeout(() => m.el.classList.remove('is-out'), 400);
	};

	addEventListener(
		'pointermove',
		(e) => {
			// Ask the pointer itself, not the device: laptops with a touch screen often report
			// `pointer: coarse` even while a mouse or trackpad is in use.
			if (e.pointerType === 'touch') return;
			for (const m of items) {
				const r = m.el.getBoundingClientRect();
				const left = r.left - m.x;
				const top = r.top - m.y;
				const hit =
					r.width > 0 &&
					m.el.checkVisibility({ visibilityProperty: true }) &&
					e.clientX > left - 16 &&
					e.clientX < left + r.width + 16 &&
					e.clientY > top - 16 &&
					e.clientY < top + r.height + 16;
				if (hit) {
					if (!m.inside) enter(m);
					if (!reduced.matches) {
						const dx = e.clientX - (left + r.width / 2);
						const dy = e.clientY - (top + r.height / 2);
						const [outer, inner] = m.round ? [0.5, 0.8] : [0.3, 0.5];
						m.tx = dx * outer;
						m.ty = dy * outer;
						// The label sits inside the button, so it only needs the difference.
						m.tix = dx * (inner - outer);
						m.tiy = dy * (inner - outer);
					}
				} else if (m.inside) leave(m);
			}
			if (!frame) {
				last = performance.now();
				frame = requestAnimationFrame(tick);
			}
		},
		{ passive: true },
	);

	// The pointer left the window: let go of whatever it was holding.
	document.documentElement.addEventListener('pointerleave', () => {
		for (const m of items) if (m.inside) leave(m);
		if (!frame) {
			last = performance.now();
			frame = requestAnimationFrame(tick);
		}
	});

	// Keyboard users get the same fill on focus.
	for (const m of items) {
		m.el.addEventListener('focus', () => m.el.matches(':focus-visible') && enter(m));
		m.el.addEventListener('blur', () => m.inside && leave(m));
	}
}

/* ---------- Menu (Dev spec 04) ---------- */

export function setUpMenu(onToggle: () => void) {
	const button = $<HTMLButtonElement>('[data-menu-button]')!;
	const menu = $('[data-menu]')!;
	const panel = $('.menu__panel', menu)!;
	const bow = $<SVGSVGElement>('.menu__bow', menu)!;
	const path = $<SVGPathElement>('path', bow)!;
	const outside = $$('.home > :not([data-menu]):not([data-menu-button]), .skip-link');
	const clip = $('[data-menu-name]', menu)!;
	const name = setUpMenuName(menu);
	let open = false;
	let progress = 0; // 0 = off screen, 1 = landed
	let frame = 0;
	let timer = 0;
	let covers = false; // the sheet is behind the round button

	/** `bulge` is the curve point of the panel's left edge: 170 bowed, 0 straight. */
	const draw = (p: number, bulge: number) => {
		const h = panel.clientHeight;
		const width = menu.clientWidth;
		const edge = width - panel.offsetWidth + (panel.offsetWidth + 170) * (1 - p);
		const covering = open || (progress > 0 && edge < button.offsetLeft + button.offsetWidth / 2);
		if (!reduced.matches) panel.style.transform = `translateX(calc((100% + 170px) * ${1 - p}))`;
		bow.setAttribute('viewBox', `0 0 171 ${h}`);
		path.setAttribute('d', `M171 0H170Q${170 - bulge} ${h / 2} 170 ${h}H171Z`);
		// The name is cut to the same shape, so it changes colour exactly at the sheet's edge.
		clip.style.clipPath = reduced.matches ? '' : `path('M${width + 200} 0H${edge}Q${edge - bulge} ${h / 2} ${edge} ${h}H${width + 200}Z')`;
		if (covering !== covers) {
			covers = covering;
			onToggle();
		}
	};

	const tween = (to: number, duration: number, done?: () => void) => {
		cancelAnimationFrame(frame);
		const from = progress;
		const start = performance.now();
		const step = (now: number) => {
			const t = reduced.matches ? 1 : clamp((now - start) / duration);
			const e = easeCurve(t);
			progress = from + (to - from) * e;
			// Bowed while travelling in, straight on landing; bows again on the way out.
			draw(progress, 170 * (1 - progress));
			if (t < 1) frame = requestAnimationFrame(step);
			else done?.();
		};
		frame = requestAnimationFrame(step);
	};

	function set(next: boolean) {
		if (next === open) return;
		open = next;
		button.setAttribute('aria-expanded', String(open));
		$('.sr-only', button)!.textContent = open ? 'Close menu' : 'Menu';
		document.documentElement.classList.toggle('is-locked', open);
		for (const el of outside) el.inert = open;
		clearTimeout(timer);
		if (open) {
			const fresh = menu.hidden;
			menu.hidden = false;
			name.open(fresh);
			draw(progress, 170 * (1 - progress));
			void menu.offsetWidth;
			menu.classList.remove('is-leaving');
			menu.classList.add('is-open');
			tween(1, 800);
			$<HTMLElement>('.menu__link', menu)!.focus({ preventScroll: true });
		} else {
			const landed = progress === 1;
			const wait = name.close();
			const finish = () => {
				menu.hidden = true;
				menu.classList.remove('is-open', 'is-leaving');
			};
			if (reduced.matches) {
				cancelAnimationFrame(frame);
				progress = 0;
				covers = false;
				menu.classList.remove('is-open');
				timer = window.setTimeout(finish, 150);
			} else {
				const leave = () => {
					menu.classList.add('is-leaving');
					tween(0, 600, finish);
				};
				// The name folds first. A sheet still on its way in turns back at once.
				if (landed) timer = window.setTimeout(leave, wait);
				else leave();
			}
			button.focus({ preventScroll: true });
		}
		onToggle();
	}

	button.addEventListener('click', () => set(!open));
	// Capture runs before the browser follows the link, so scrolling is unlocked first.
	menu.addEventListener('click', (e) => {
		if ((e.target as Element).closest('[data-menu-close]')) set(false);
	});
	document.addEventListener('keydown', (e) => {
		if (!open) return;
		if (e.key === 'Escape') set(false);
		if (e.key !== 'Tab') return;
		const focusable = [button, ...$$<HTMLElement>('a[href]', menu)];
		const i = focusable.indexOf(document.activeElement as HTMLElement);
		e.preventDefault();
		focusable[(i + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
	});

	/** `covers` stays true while the closing sheet is still behind the round button. */
	return { covers: () => open || covers };
}

/* ---------- Footer F: "f." opens onto "faruq" and "so." (Dev spec 15) ---------- */

/** How long it takes to open, in seconds. Closing runs FOLD_SPEED times faster. */
const MARK_OPEN = 1.05;
/** Where the end of the line waits under the f, and the middle of the full stop it turns into. */
const MARK_LINE = { x: 15.83, y: 42.6 };
const MARK_STOP = { x: 39.53, y: 43.69 };

const easeGlide = bezier(0.5, 0, 0.2, 1);

export function setUpFooterMark() {
	const button = $('[data-footer-mark]')!;
	const mark = $<SVGElement>('[data-mark]', button)!;
	const path = $<SVGPathElement>('path', mark)!;
	const dot = $<SVGElement>('[data-mark-dot]', mark)!;
	const stop = $<SVGElement>('[data-mark-stop]', mark)!;
	const letters = $$<SVGElement>('[data-mark-letter]', mark);
	const starts = [0.15, 0.2, 0.25, 0.3, 0.6, 0.68];

	/** Any moment of the opening: 0 is "f.", MARK_OPEN is the name. */
	const draw = (t: number) => {
		const part = (start: number, length: number) => clamp((t - start) / length);

		// The whole mark moves, so the name ends in the middle.
		const glide = easeGlide(part(0.1, 0.7));
		mark.setAttribute('transform', `translate(${-18.9 * glide} ${-7.7 * glide})`);

		const own = easeOut(part(0, 0.12));
		dot.style.opacity = String(1 - own);
		dot.setAttribute('transform', `translate(25.5 27.2) scale(${1 - 0.8 * own}) translate(-25.5 -27.2)`);

		path.style.strokeDashoffset = String(0.988 * easeLetters(part(0.1, 0.45)));
		path.style.opacity = t < 0.555 ? '1' : '0';

		letters.forEach((letter, i) => {
			const below = i > 3; // "so", on the second line
			const p = easeLetters(part(starts[i], below ? 0.35 : 0.4));
			letter.style.opacity = String(p);
			letter.setAttribute('transform', `translate(0 ${(below ? 3 : 6) * (1 - p)})`);
		});

		const left = 1 - easeLetters(part(0.55, 0.45));
		const x = MARK_STOP.x + (MARK_LINE.x - MARK_STOP.x) * left;
		const y = MARK_STOP.y + (MARK_LINE.y - MARK_STOP.y) * left;
		stop.style.opacity = String(part(0.52, 0.03));
		stop.setAttribute(
			'transform',
			`translate(${x} ${y}) scale(${1 - 0.5 * left}) translate(${-MARK_STOP.x} ${-MARK_STOP.y})`,
		);
	};

	let open = false;
	let t = 0;
	let last = 0;
	let frame = 0;

	const step = (now: number) => {
		const passed = Math.max(now - last, 0) / 1000;
		last = now;
		t = clamp(t + (open ? passed : -passed * FOLD_SPEED), 0, MARK_OPEN);
		// With reduced motion the stylesheet fades between the two.
		draw(reduced.matches ? 0 : t);
		frame = t === (open ? MARK_OPEN : 0) ? 0 : requestAnimationFrame(step);
	};
	const turn = (next: boolean) => {
		if (next === open) return;
		open = next;
		button.setAttribute('aria-expanded', String(open));
		if (frame) return;
		last = performance.now();
		frame = requestAnimationFrame(step);
	};
	reduced.addEventListener('change', () => draw(reduced.matches ? 0 : t));

	// Go by the pointer, not the screen: a mouse opens it by hovering, a finger, a pen or a key by pressing.
	let pressedBy = '';
	button.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && turn(true));
	button.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && turn(false));
	button.addEventListener('pointerdown', (e) => (pressedBy = e.pointerType));
	button.addEventListener('click', (e) => {
		// `detail` is 0 for Enter and Space.
		if (pressedBy !== 'mouse' || e.detail === 0) turn(!open);
		pressedBy = '';
	});

	// A tap leaves it open, until the footer has left the screen.
	new IntersectionObserver(([entry]) => !entry.isIntersecting && turn(false)).observe($('[data-footer]')!);
}

/* ---------- Footer clock ---------- */

export function setUpClock() {
	const el = $('[data-time]')!;
	const format = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Lagos', hour: 'numeric', minute: '2-digit' });
	const tick = () => (el.textContent = format.format(new Date()));
	tick();
	setInterval(tick, 20_000);
}

/* ---------- The curve before the footer ---------- */

/** Full bulge as the footer comes in, flat after 60% of a screen. Flat from the start with reduced motion. */
export function straightenCurve() {
	const curve = $('[data-curve]')!;
	const p = clamp((innerHeight - curve.parentElement!.getBoundingClientRect().top) / (innerHeight * 0.6));
	curve.style.transform = `scaleY(${reduced.matches ? 0 : 1 - easeInOut(p)})`;
}

/* ---------- Header and round menu button ---------- */

/** Hiding starts after this many pixels down, showing after this many up. */
const AWAY_AFTER = 24;
const BACK_AFTER = 8;

/** The round button on every page: when it shows, and its colour. `covers`: the menu's sheet is behind it. */
export function setUpMenuButton(covers: () => boolean) {
	const header = $('.hd')!;
	const button = $('[data-menu-button]')!;
	let turn = scrollY; // where the visitor last turned round
	let away = false;

	return {
		/** The height of its middle on the screen. */
		middle: () => button.offsetTop + button.offsetWidth / 2,
		update(overDark: boolean) {
			const show = phone.matches || scrollY > header.offsetHeight || covers();
			if (show !== button.classList.contains('is-shown')) {
				button.classList.toggle('was-shown', !show);
				button.classList.toggle('is-shown', show);
			}

			// Phones: it leaves while you read down, and is back as soon as you scroll up. site.css keeps it for keyboard focus.
			// iPhones scroll a little past both ends and back; that is not a turn.
			const y = clamp(scrollY, 0, document.documentElement.scrollHeight - innerHeight);
			turn = away ? Math.max(turn, y) : Math.min(turn, y);
			if (!phone.matches || covers() || y <= AWAY_AFTER || (away && turn - y >= BACK_AFTER)) {
				if (away) turn = y;
				away = false;
			} else if (!away && y - turn > AWAY_AFTER) {
				away = true;
				turn = y;
			}
			if (covers()) turn = y;
			button.classList.toggle('is-away', away);
			button.classList.toggle('is-light', covers() || overDark);
		},
	};
}

/** For pages other than home: everything around the content. */
export function setUpFrame() {
	const dark = $$('[data-dark]');
	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	const menu = setUpMenu(schedule);
	const button = setUpMenuButton(menu.covers);

	function update() {
		queued = false;
		// White over dark or strong panels, dark over the rest.
		const cy = button.middle();
		button.update(
			dark.some((el) => {
				const r = el.getBoundingClientRect();
				return cy > r.top && cy < r.bottom;
			}),
		);

		straightenCurve();
	}

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	setUpClock();
	setUpLogo();
	setUpFooterMark();
	update();
}
