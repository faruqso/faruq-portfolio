/**
 * Home page motion. Values come from the Figma "DEV NOTES · Motion spec" cards.
 * Scroll effects only read the scroll position — nothing hijacks it.
 */
import {
	$,
	$$,
	clamp,
	easeInOut,
	easeSoft,
	finePointer,
	phone,
	reduced,
	setUpClock,
	setUpFooterMark,
	setUpLogo,
	setUpMagnets,
	setUpMenu,
	straightenCurve,
} from './shared';
import { playHello } from './hello';
import { playStack } from './stack';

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

	// Short viewports: shrink the whole composition so it still fits one screen. Hero.astro does the same sum before the first paint.
	const fit = () => {
		inner.style.setProperty('--fit', '1');
		const needed = inner.scrollHeight + 32;
		inner.style.setProperty('--fit', String(Math.min(1, hero.clientHeight / needed)));
	};
	fit();
	addEventListener('resize', fit);

	const spread = () => stage.classList.add('is-spread', 'can-hover');
	// From another page the photos arrive stacked and open once the page has landed.
	const arriving = 'arrive' in document.documentElement.dataset;
	if (!playHello(spread) && !playStack(spread)) setTimeout(spread, reduced.matches ? 0 : arriving ? 1000 : 500);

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
			// Only the contents shrink; the hero's own colour stays at the screen's edges.
			inner.style.scale = p && !reduced.matches ? String(1 - 0.04 * p) : '';
			$('.hero__dim', hero)!.style.opacity = String(0.28 * p);
			hero.classList.toggle('is-covered', p >= 1);
			const hoverable = p < 0.2 && stage.classList.contains('is-spread');
			stage.classList.toggle('can-hover', hoverable);
			if (!hoverable || (p > 0 && !finePointer.matches)) follow.hide();
		},
	};
}

/* ---------- See all work: the room goes dark, then the next page deals the cards (All work note 06) ---------- */

function setUpAllWork() {
	const link = $<HTMLAnchorElement>('[data-all-work] a')!;
	link.addEventListener('click', (e) => {
		if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced.matches) return;
		e.preventDefault();
		try {
			sessionStorage.setItem('deal', '1');
		} catch {}
		const curtain = document.createElement('div');
		curtain.className = 'wk__curtain';
		document.body.append(curtain);
		setTimeout(() => (location.href = link.href), 250);
		// Coming back with the browser's Back button can restore this page as it was left.
		addEventListener('pageshow', () => curtain.remove(), { once: true });
	});
}

/* ---------- Kind words (Dev spec 08) ---------- */

function setUpQuotes() {
	const root = $('[data-quote]')!;
	const slides = $$('.quote__slide', root);
	const bars = $$('.quote__bars i', root);
	let index = 0;
	let elapsed = 0;
	let paused = false;
	let stopped = false;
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
	// The pause button, or an arrow, stops the reviews until play is pressed.
	const pause = $('[data-pause]', root)!;
	const stop = (next: boolean) => {
		stopped = next;
		pause.setAttribute('aria-label', stopped ? 'Play reviews' : 'Pause reviews');
		pause.classList.toggle('is-stopped', stopped);
	};
	pause.addEventListener('click', () => stop(!stopped));
	const turn = (by: number) => {
		show(index + by);
		stop(true);
	};
	$('[data-prev]', root)!.addEventListener('click', () => turn(-1));
	$('[data-next]', root)!.addEventListener('click', () => turn(1));
	const slideArea = $('.quote__slides', root)!;
	slideArea.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && (paused = true));
	slideArea.addEventListener('pointerleave', () => (paused = false));
	new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.4 }).observe(root);

	const tick = (now: number) => {
		const delta = Math.min(now - (last || now), 100);
		last = now;
		if (visible && !paused && !stopped && !reduced.matches) {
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
			for (const view of $$('[data-for]', card)) view.hidden = view.dataset.for !== link.dataset.name;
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

/* ---------- One scroll pass for everything tied to scroll position ---------- */

function init() {
	const header = $('.hd')!;
	const button = $('[data-menu-button]')!;
	const work = $('[data-work]')!;
	const kw = $('[data-kw]')!;
	const domes = { a: $('[data-dome="a"]')!, b: $('[data-dome="b"]')! };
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

		/* B · work into kind words: flat after 60% of a screen */
		const bulge = (next: HTMLElement) => 1 - easeInOut(clamp((vh - next.getBoundingClientRect().top) / (vh * 0.6)));
		domes.b.style.transform = `scaleY(${still ? 0 : bulge(kw)})`;
		straightenCurve();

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
		const show = phone.matches || scrollY > header.offsetHeight || menu.covers();
		if (show !== button.classList.contains('is-shown')) {
			button.classList.toggle('was-shown', !show);
			button.classList.toggle('is-shown', show);
		}

		/* White over the dark panel, dark over light sections. */
		const size = button.offsetWidth;
		const cy = button.offsetTop + size / 2;
		const panel = work.getBoundingClientRect();
		button.classList.toggle('is-light', menu.covers() || (cy > panel.top && cy < panel.bottom));
	}

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	// The hover rule must not fight the fan's opening delay.
	fan.addEventListener('pointerenter', () => fanItems.forEach((item) => item.style.setProperty('--delay', '0s')));

	setUpMagnets();
	setUpAllWork();
	setUpQuotes();
	setUpMarquee();
	setUpStats();
	setUpClock();
	setUpLogo();
	setUpFooterMark();
	document.fonts.ready.then(() => dispatchEvent(new Event('resize')));
	update();
}

init();
