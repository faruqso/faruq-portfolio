/**
 * Home page motion. Values come from the Figma "DEV NOTES · Motion spec" cards.
 * Scroll effects only read the scroll position — nothing hijacks it.
 */

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [
	...root.querySelectorAll<T>(s),
];

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const phone = matchMedia('(max-width: 767px)');

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeInOut = (p: number) => p * p * (3 - 2 * p);

/** Solve a CSS cubic-bezier for progress x, so JS tweens match the CSS curves. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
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
const easeCurve = bezier(0.76, 0, 0.24, 1);
const easeSoft = bezier(0.22, 1, 0.36, 1);

/* ---------- Logo: measure how far the full stop and the dot travel ---------- */

function setUpLogo() {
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

function setUpMagnets() {
	const items = $$('[data-magnetic]').map((el) => ({
		el,
		inner: $('[data-mag-inner]', el)!,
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
		const k = 1 - Math.exp(-Math.min(now - last, 50) / 55);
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
			if (!finePointer.matches || e.pointerType === 'touch') return;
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

	// Keyboard users get the same fill on focus.
	for (const m of items) {
		m.el.addEventListener('focus', () => m.el.matches(':focus-visible') && enter(m));
		m.el.addEventListener('blur', () => m.inside && leave(m));
	}
}

/* ---------- Pointer tags ---------- */

/** A tag that trails the pointer 18px right and down with a slight lag. */
function follower(tag: HTMLElement) {
	let x = 0;
	let y = 0;
	let tx = 0;
	let ty = 0;
	let frame = 0;
	const tick = () => {
		x += (tx - x) * 0.22;
		y += (ty - y) * 0.22;
		tag.style.translate = `${x}px ${y}px`;
		frame = tag.classList.contains('is-on') ? requestAnimationFrame(tick) : 0;
	};
	return {
		move(e: PointerEvent) {
			tx = Math.min(e.clientX + 18, innerWidth - tag.offsetWidth - 8);
			ty = Math.min(e.clientY + 18, innerHeight - tag.offsetHeight - 8);
			if (!tag.classList.contains('is-on')) {
				x = tx;
				y = ty;
				tag.classList.add('is-on');
			}
			if (!frame) frame = requestAnimationFrame(tick);
		},
		hide() {
			tag.classList.remove('is-on');
		},
	};
}

/* ---------- Hero (Dev spec 06) ---------- */

function setUpHero() {
	const hero = $('[data-hero]')!;
	const inner = $('.hero__inner', hero)!;
	const stage = $('[data-stage]')!;
	const tag = $('[data-tag]')!;
	const photos = $$('.photo', stage);
	const follow = follower(tag);
	const fill = (photo: HTMLElement) => {
		$('small', tag)!.textContent = photo.dataset.kicker!;
		$('span', tag)!.textContent = photo.dataset.label!;
	};

	// Short viewports: shrink the whole composition so it still fits one screen.
	const fit = () => {
		inner.style.setProperty('--fit', '1');
		const needed = inner.scrollHeight + 32;
		inner.style.setProperty('--fit', String(Math.min(1, hero.clientHeight / needed)));
	};
	fit();
	addEventListener('resize', fit);

	setTimeout(() => stage.classList.add('is-spread', 'can-hover'), reduced.matches ? 0 : 500);

	for (const photo of photos) {
		photo.addEventListener('pointermove', (e) => {
			if (!finePointer.matches || !stage.classList.contains('can-hover')) return follow.hide();
			fill(photo);
			follow.move(e);
		});
		photo.addEventListener('pointerleave', () => finePointer.matches && follow.hide());
		// Phones: a tap shows the tag under that photo.
		photo.addEventListener('click', () => {
			if (finePointer.matches) return;
			fill(photo);
			const r = photo.getBoundingClientRect();
			tag.classList.add('is-on');
			const left = clamp(r.left + r.width / 2 - tag.offsetWidth / 2, 8, innerWidth - tag.offsetWidth - 8);
			tag.style.translate = `${left}px ${r.bottom + 8}px`;
		});
	}
	document.addEventListener('click', (e) => {
		if (!finePointer.matches && !stage.contains(e.target as Node)) follow.hide();
	});

	return {
		/** p = how far the work panel has climbed over the pinned hero (0–1). */
		cover(p: number) {
			hero.style.scale = p && !reduced.matches ? String(1 - 0.04 * p) : '';
			$('.hero__dim', hero)!.style.opacity = String(0.28 * p);
			hero.classList.toggle('is-covered', p >= 1);
			const hoverable = p < 0.2 && stage.classList.contains('is-spread');
			stage.classList.toggle('can-hover', hoverable);
			if (!hoverable || (p > 0 && !finePointer.matches)) follow.hide();
		},
	};
}

/* ---------- Menu (Dev spec 04) ---------- */

function setUpMenu(onToggle: () => void) {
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

/* ---------- Kind words (Dev spec 08) ---------- */

function setUpQuotes() {
	const root = $('[data-quote]')!;
	const slides = $$('.quote__slide', root);
	const bars = $$('.quote__bars i', root);
	let index = 0;
	let elapsed = 0;
	let paused = false;
	let visible = false;
	let last = 0;

	for (const quote of $$('[data-split]', root)) {
		const text = quote.textContent!.trim();
		quote.textContent = '';
		text.split(/\s+/).forEach((word, i) => {
			const span = document.createElement('span');
			span.className = 'q';
			span.textContent = word;
			if (i) quote.append(' ');
			quote.append(span);
		});
	}

	/** Words on the same visual line share a delay. */
	const setLines = () => {
		let line = -1;
		let top = -1;
		for (const span of $$('.q', slides[index])) {
			if (span.offsetTop !== top) {
				top = span.offsetTop;
				line++;
			}
			span.style.setProperty('--line', String(line));
		}
	};

	const show = (next: number) => {
		slides[index].classList.remove('is-active');
		index = (next + slides.length) % slides.length;
		elapsed = 0;
		slides[index].classList.add('is-active');
		setLines();
		$('[data-count]', root)!.textContent = String(index + 1).padStart(2, '0');
		paint();
	};
	const paint = () =>
		bars.forEach((bar, i) => {
			bar.style.transform = `scaleX(${i < index ? 1 : i > index ? 0 : reduced.matches ? 1 : elapsed / 6000})`;
		});

	setLines();
	paint();
	$('[data-prev]', root)!.addEventListener('click', () => show(index - 1));
	$('[data-next]', root)!.addEventListener('click', () => show(index + 1));
	const slideArea = $('.quote__slides', root)!;
	slideArea.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && (paused = true));
	slideArea.addEventListener('pointerleave', () => (paused = false));
	new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.4 }).observe(root);

	const tick = (now: number) => {
		const delta = Math.min(now - (last || now), 100);
		last = now;
		if (visible && !paused && !reduced.matches) {
			elapsed += delta;
			if (elapsed >= 6000) show(index + 1);
			else paint();
		}
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
}

function setUpMarquee() {
	const marquee = $('[data-marquee]')!;
	const track = $('.marquee__track', marquee)!;
	const originals = $$('.review', track);
	const follow = follower($('.ptag--paused', marquee)!);
	const dots = $$('.dots i');
	let offset = 0;
	let setWidth = 0;
	let paused = false;
	let visible = false;
	let last = 0;

	const auto = () => !phone.matches && !reduced.matches;

	// Enough copies to loop without a gap on wide screens; phones swipe the originals.
	const build = () => {
		$$('[data-clone]', track).forEach((el) => el.remove());
		track.style.translate = '';
		offset = 0;
		if (!auto()) return;
		setWidth = originals.reduce((w, el) => w + el.offsetWidth + 20, 0);
		const copies = Math.ceil((innerWidth + setWidth) / setWidth);
		for (let c = 0; c < copies; c++) {
			for (const el of originals) {
				const clone = el.cloneNode(true) as HTMLElement;
				clone.dataset.clone = '';
				clone.setAttribute('aria-hidden', 'true');
				track.append(clone);
			}
		}
	};
	build();
	phone.addEventListener('change', build);
	reduced.addEventListener('change', build);
	addEventListener('resize', () => auto() && build());

	// Reduced motion on a wide screen: no autoplay, so the row scrolls by hand.
	if (reduced.matches) marquee.style.overflowX = 'auto';

	marquee.addEventListener('pointermove', (e) => {
		if (!finePointer.matches) return;
		paused = !!(e.target as Element).closest('.review');
		if (paused && auto()) follow.move(e);
		else follow.hide();
	});
	marquee.addEventListener('pointerleave', () => {
		paused = false;
		follow.hide();
	});

	marquee.addEventListener(
		'scroll',
		() => {
			if (!phone.matches) return;
			const max = marquee.scrollWidth - marquee.clientWidth;
			const i = Math.round((marquee.scrollLeft / Math.max(max, 1)) * (dots.length - 1));
			dots.forEach((dot, n) => dot.classList.toggle('is-on', n === i));
		},
		{ passive: true },
	);

	new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(marquee);
	const tick = (now: number) => {
		const delta = Math.min(now - (last || now), 100);
		last = now;
		if (visible && !paused && auto() && setWidth) {
			offset = (offset + delta * 0.03) % setWidth; // 30px a second
			track.style.translate = `${-offset}px 0`;
		}
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
}

/** The three numbers count up once, over 800ms. */
function setUpStats() {
	const list = $('[data-stats]')!;
	const numbers = $$('[data-to]', list);
	if (reduced.matches) return;
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			const start = performance.now();
			const step = (now: number) => {
				const t = clamp((now - start) / 800);
				for (const n of numbers) n.textContent = String(Math.round(Number(n.dataset.to) * easeSoft(t)));
				if (t < 1) requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		},
		{ threshold: 0.6 },
	);
	observer.observe(list);
}

/* ---------- About (Dev spec 09) and footer ---------- */

function setUpBio() {
	const bio = $('[data-bio]')!;
	const card = $('[data-preview-card]')!;
	const follow = follower(card);

	new IntersectionObserver(([entry]) => entry.isIntersecting && bio.classList.add('is-in-view'), {
		threshold: 0.1,
	}).observe(bio);

	for (const link of $$('.ab__link', bio)) {
		link.addEventListener('pointermove', (e) => {
			if (!finePointer.matches) return;
			$('small', card)!.textContent = link.dataset.name!;
			$('span', card)!.textContent = link.dataset.preview!;
			follow.move(e);
		});
		link.addEventListener('pointerleave', follow.hide);
	}

	const words = $$('.w', bio);
	return {
		fill() {
			const r = bio.getBoundingClientRect();
			// Starts as the paragraph enters, done when it reaches the middle of the screen.
			const start = innerHeight * 0.9;
			const end = innerHeight * 0.5 - r.height / 2;
			const p = reduced.matches ? 1 : clamp((start - r.top) / Math.max(start - end, 1));
			const count = Math.round(p * words.length);
			words.forEach((word, i) => word.classList.toggle('is-filled', i < count));
		},
	};
}

function setUpClock() {
	const el = $('[data-time]')!;
	const format = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Lagos', hour: 'numeric', minute: '2-digit' });
	const tick = () => (el.textContent = format.format(new Date()));
	tick();
	setInterval(tick, 20_000);
}

/* ---------- One scroll pass for everything tied to scroll position ---------- */

function init() {
	const header = $('.hd')!;
	const button = $('[data-menu-button]')!;
	const work = $('[data-work]')!;
	const kw = $('[data-kw]')!;
	const footer = $('[data-footer]')!;
	const domes = { a: $('[data-dome="a"]')!, b: $('[data-dome="b"]')!, c: $('[data-dome="c"]')! };
	const cards = $$('[data-case]');
	const fan = $('[data-fan]')!;
	const fanItems = $$('.fan__item', fan);
	const maxC = (fanItems.length - 1) / 2;

	const hero = setUpHero();
	const bio = setUpBio();
	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	const menu = setUpMenu(schedule);

	function update() {
		queued = false;
		const vh = innerHeight;
		const still = reduced.matches;

		/* A · hero into selected work */
		const panelTop = work.getBoundingClientRect().top;
		const climb = clamp(1 - panelTop / vh);
		hero.cover(climb);
		domes.a.style.transform = `scaleY(${still ? 0 : 1 - easeInOut(climb)})`;
		work.style.setProperty('--radius', `${(phone.matches ? 24 : 32) * (1 - climb)}px`);

		/* B · work into kind words, C · about into footer: flat after 60% of a screen */
		const bulge = (next: HTMLElement) => 1 - easeInOut(clamp((vh - next.getBoundingClientRect().top) / (vh * 0.6)));
		domes.b.style.transform = `scaleY(${still ? 0 : bulge(kw)})`;
		domes.c.style.transform = `scaleY(${still ? 0 : bulge(footer)})`;

		/* Stacked cards: the covered one steps back to 94% and 45%. */
		// offsetHeight/computed top ignore the scale we apply, so the maths stays stable.
		const covered = cards.map((card) => {
			const stick = parseFloat(getComputedStyle(card).top);
			return clamp((vh - card.getBoundingClientRect().top) / Math.max(vh - stick, 1));
		});
		cards.forEach((card, i) => {
			const depth = covered.slice(i + 1).reduce((a, b) => a + b, 0);
			const scale = depth <= 1 ? 1 - 0.06 * depth : 0.94 - 0.03 * (depth - 1);
			const opacity = depth <= 1 ? 1 - 0.55 * depth : 0.45 * 0.8 ** (depth - 1);
			card.style.scale = depth ? String(scale) : '';
			card.style.opacity = depth ? String(opacity) : '';
		});

		/* Side projects fan out of a closed deck over about 40% of a screen. */
		const open = still ? 1 : clamp((vh * 0.85 - fan.getBoundingClientRect().top) / (vh * 0.4));
		for (const item of fanItems) {
			const distance = Math.abs(Number(item.dataset.c));
			item.style.setProperty('--o', String(easeSoft(open)));
			item.style.setProperty('--delay', `${Math.round(distance) * 60}ms`);
			item.style.zIndex = String(10 - Math.round((distance / Math.max(maxC, 1)) * 5));
		}

		bio.fill();

		/* The round button takes over once the header has scrolled away. */
		const show = phone.matches || scrollY > header.offsetHeight || menu.isOpen();
		if (show !== button.classList.contains('is-shown')) {
			button.classList.toggle('was-shown', !show);
			button.classList.toggle('is-shown', show);
		}

		/* White over the dark panel, dark over light sections. */
		const size = button.offsetWidth;
		const cy = button.offsetTop + size / 2;
		const panel = work.getBoundingClientRect();
		button.classList.toggle('is-light', menu.isOpen() || (cy > panel.top && cy < panel.bottom));
	}

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	// The hover rule must not fight the fan's opening delay.
	fan.addEventListener('pointerenter', () => fanItems.forEach((item) => item.style.setProperty('--delay', '0s')));

	setUpMagnets();
	setUpQuotes();
	setUpMarquee();
	setUpStats();
	setUpClock();
	document.fonts.ready.then(() => {
		setUpLogo();
		dispatchEvent(new Event('resize'));
	});
	update();
}

init();
