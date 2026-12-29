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

/* ---------- Logo: measure how far the full stop and the dot travel ---------- */

export function setUpLogo() {
	const logo = $('[data-logo]')!;
	const letters = $$('.logo__letter', logo);
	const stop = $('.logo__stop', logo)!;
	const dot = $('.logo__dot', logo)!;
	const width = letters.reduce((sum, el) => sum + el.offsetWidth, 0);
	const word = stop.parentElement!;
	logo.style.setProperty('--dx', `${-width}px`);
	// Centre of the full stop in its hovered place, relative to the dot's resting spot.
	const x = word.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2;
	const y = word.offsetTop + word.offsetHeight * 0.71;
	logo.style.setProperty('--gx', `${x - (dot.offsetLeft + 1.2)}px`);
	logo.style.setProperty('--gy', `${y - (dot.offsetTop + 1.2)}px`);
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
	let open = false;
	let progress = 0; // 0 = off screen, 1 = landed
	let frame = 0;

	/** `bulge` is the curve point of the panel's left edge: 170 bowed, 0 straight. */
	const draw = (p: number, bulge: number) => {
		if (!reduced.matches) panel.style.transform = `translateX(calc((100% + 170px) * ${1 - p}))`;
		const h = panel.clientHeight;
		bow.setAttribute('viewBox', `0 0 171 ${h}`);
		path.setAttribute('d', `M171 0H170Q${170 - bulge} ${h / 2} 170 ${h}H171Z`);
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
		if (open) {
			menu.hidden = false;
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
		if (open) {
			menu.hidden = false;
			// The wordmark sits over the page, so match whatever is behind it.
			const behind = document.elementsFromPoint(100, 56).find((el) => !menu.contains(el));
			menu.classList.toggle('on-dark', !!behind?.closest('[data-dark]'));
			draw(progress, 170 * (1 - progress));
			void menu.offsetWidth;
			menu.classList.add('is-open');
			tween(1, 800);
			$<HTMLElement>('.menu__link', menu)!.focus({ preventScroll: true });
		} else {
			menu.classList.remove('is-open');
			const finish = () => (menu.hidden = true);
			if (reduced.matches) setTimeout(finish, 150);
			else tween(0, 600, finish);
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

	return { isOpen: () => open };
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

/** For pages other than home: everything around the content. */
export function setUpFrame() {
	const header = $('.hd')!;
	const button = $('[data-menu-button]')!;
	const dark = $$('[data-dark]');
	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	const menu = setUpMenu(schedule);

	function update() {
		queued = false;
		const show = phone.matches || scrollY > header.offsetHeight || menu.isOpen();
		if (show !== button.classList.contains('is-shown')) {
			button.classList.toggle('was-shown', !show);
			button.classList.toggle('is-shown', show);
		}
		// White over dark or strong panels, dark over the rest.
		const cy = button.offsetTop + button.offsetWidth / 2;
		const over = dark.some((el) => {
			const r = el.getBoundingClientRect();
			return cy > r.top && cy < r.bottom;
		});
		button.classList.toggle('is-light', menu.isOpen() || over);

		straightenCurve();
	}

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	setUpClock();
	document.fonts.ready.then(setUpLogo);
	update();
}
