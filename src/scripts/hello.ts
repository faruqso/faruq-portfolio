/**
 * The hello loader (Dev spec 12): each photo arrives with a hello, and the last one, Hola, shrinks into the hero's
 * own line. Times are seconds in the notes, milliseconds here.
 */
import { $, $$, phone } from './shared';

const pop = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const soft = 'cubic-bezier(0.22, 1, 0.36, 1)';
const curve = 'cubic-bezier(0.76, 0, 0.24, 1)';
const CAP = 6000;

/** Plays the loader if this visit gets one. `spread` opens the photos afterwards. Returns false when there is none. */
export function playHello(spread: () => void) {
	const page = document.documentElement;
	if (!page.classList.contains('is-hello')) return false;
	page.dataset.playing = 'on';

	const small = phone.matches;
	const root = $('[data-hello]')!;
	const hero = $('[data-hero]')!;
	const inner = $('.hero__inner', hero)!;
	const stage = $('[data-stage]')!;
	const hola = $('[data-hola]', root)!;
	const language = $('[data-language]', root)!;
	// Phones have a shorter list in its own order.
	const words = $$('[data-word]', root)
		.filter((word) => !small || word.dataset.phone)
		.sort((a, b) => (small ? Number(a.dataset.phone) - Number(b.dataset.phone) : 0));
	// From the back of the pile: 01, 04, 02, 03. Phones have no 01.
	const cards = (small ? [4, 2, 3] : [1, 4, 2, 3]).map((n) => $(`.photo--${n} .photo__card`, stage)!);
	const ready = cards.map((card) => {
		const img = $<HTMLImageElement>('img', card)!;
		return img.decode().catch(() => {});
	});

	const started = performance.now();
	const running: Animation[] = [];
	const move = (el: Element, frames: Keyframe[], duration: number, easing = 'linear', delay = 0) => {
		const animation = el.animate(frames, { duration, easing, delay, fill: 'both' });
		running.push(animation);
		return animation;
	};

	/* ---------- Where the pile sits: 160%, centred ---------- */

	let k = 1; // short screens get a smaller loader, so the photos and words still fit
	let big = '';
	/** `--fit` zooms the hero on short screens, and browsers disagree on whether measured boxes include it. */
	const box = (el: Element) => {
		const ratio = inner.getBoundingClientRect().width / hero.getBoundingClientRect().width || 1;
		const r = el.getBoundingClientRect();
		return { left: r.left / ratio, top: r.top / ratio, width: r.width / ratio, height: r.height / ratio };
	};
	const place = () => {
		const height = hero.clientHeight;
		k = Math.min(1, height / (small ? 480 : 680));
		root.style.setProperty('--k', String(k));
		const fit = parseFloat(inner.style.getPropertyValue('--fit')) || 1;
		const scale = (1.6 * k) / fit;
		const pile = small ? 92 : 142; // the pile's middle inside the stage
		const middle = height / 2 - k * (small ? 103 : 66);
		stage.style.transform = '';
		const top = box(stage).top - hero.getBoundingClientRect().top;
		big = `translateY(${(middle - top) / fit - pile * scale}px) scale(${scale})`;
		stage.style.transform = big;
	};
	place();

	/* ---------- Words ---------- */

	const blur = `blur(${small ? 7 : 10}px)`;
	const step = `calc(var(--k) * ${small ? 90 : 130}px)`;

	const enter = (word: HTMLElement, name: string, sharp = false) => {
		move(word, [{ transform: `translateY(${step})` }, { transform: 'none' }], 350, soft);
		move(word, [{ opacity: 0 }, { opacity: 1 }], word === hola ? 200 : 150);
		if (!sharp) {
			const focus = move(word, [{ filter: blur }, { filter: 'blur(0px)' }], 280, 'ease-out');
			// No filter once the word has landed.
			focus.onfinish = () => focus.cancel();
		}
		language.textContent = name;
		language.style.opacity = '1';
	};
	const leave = (word: HTMLElement) => {
		move(word, [{ transform: 'none' }, { transform: `translateY(calc(${step} * -1))` }], 350, soft);
		move(word, [{ opacity: 1 }, { opacity: 0 }], 220);
		const smear = move(word, [{ filter: 'blur(0px)' }, { filter: blur }], 200, 'ease-out');
		smear.onfinish = () => (word.style.visibility = 'hidden');
	};
	const land = (card: HTMLElement) => {
		landed.add(card);
		move(card, [{ transform: 'scale(0.5)' }, { transform: 'none' }], 700, pop);
		move(card, [{ opacity: 0 }, { opacity: 1 }], 700, soft);
	};
	const landed = new Set<HTMLElement>();
	let current: HTMLElement | null = null;

	/* ---------- Skip ---------- */

	let skip = () => {};
	let skipped = false;
	const skipping = new Promise<void>((resolve) => {
		skip = () => {
			skipped = true;
			resolve();
		};
	});
	const inputs = ['wheel', 'touchmove', 'scroll', 'pointerdown', 'keydown'];
	for (const name of inputs) addEventListener(name, skip, { passive: true });
	const width = innerWidth;
	const turned = () => {
		if (innerWidth !== width) finish();
		else if (!page.classList.contains('is-settling')) place();
	};
	addEventListener('resize', turned);

	const wait = (ms: number) => Promise.race([skipping, new Promise<void>((resolve) => setTimeout(resolve, ms))]);

	/* ---------- The order of things ---------- */

	async function hellos() {
		await wait(200);
		let photo = 0;
		for (const [i, word] of words.entries()) {
			// Every other word brings a photo, once that photo has loaded.
			if (i % 2 === 0 && photo < cards.length) {
				await Promise.race([ready[photo], wait(CAP + 20 - (performance.now() - started))]);
				if (skipped || performance.now() - started >= CAP) return;
				land(cards[photo++]);
			}
			if (skipped) return;
			if (current) leave(current);
			enter(word, word.dataset.word!, i === 0);
			current = word;
			await wait(i ? 450 : 700);
			if (skipped) return;
		}
	}

	async function play() {
		await hellos();
		if (done) return;
		if (current) leave(current);
		enter(hola, 'Spanish');
		if (!skipped && performance.now() - started < CAP) await wait(700);
		if (!done) settle();
	}

	function settle() {
		for (const name of inputs) removeEventListener(name, skip);
		page.classList.add('is-settling');

		// Late photos fade into their place.
		cards.forEach((card, i) => {
			if (landed.has(card)) return;
			ready[i].then(() => (done ? 0 : move(card, [{ opacity: 0 }, { opacity: 1 }], 300)));
		});

		move(stage, [{ transform: big }, { transform: 'none' }], 1100, curve);

		// Hola lands exactly on the same word in the hero's line.
		const home = $('[data-hola-home]')!;
		const to = box(home);
		const line = hola.parentElement!.getBoundingClientRect();
		const from = { left: line.left + (line.width - hola.offsetWidth) / 2, top: line.top };
		const shrink = to.width / hola.offsetWidth;
		const x = to.left - from.left;
		const y = to.top + to.height / 2 - from.top - (hola.offsetHeight * shrink) / 2;
		move(hola, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${shrink})` }], 1100, curve);
		move(language, [{ opacity: 1 }, { opacity: 0 }], 200);

		const rise = `translateY(${small ? 24 : 32}px)`;
		const arrive = (selector: string, delay: number) => {
			for (const el of $$(selector)) {
				move(el, [{ opacity: 0 }, { opacity: 1 }], 750, soft, delay);
				move(el, [{ transform: rise }, { transform: 'none' }], 750, soft, delay);
			}
		};
		move($('.hd')!, [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], 600, soft, 500);
		setTimeout(() => page.classList.add('is-header-in'), 500);
		arrive('.hero__title', 750);
		arrive('.hero__text', 850);
		arrive('.hero__ctas', 950);

		// The line itself takes over from the big Hola, then the rest of it fades in.
		move($('.hero__hi')!, [{ opacity: 1 }, { opacity: 1 }], 1);
		move(home, [{ opacity: 0 }, { opacity: 0 }], 1);
		move($('[data-faruq]')!, [{ opacity: 0 }, { opacity: 1 }], 350, 'ease-out', 950);

		for (const proof of $$('.hero__proof, .hero__proof-m')) move(proof, [{ opacity: 0 }, { opacity: 1 }], 400, 'ease-out', 1300);
		setTimeout(finish, 1700);
		setTimeout(open, 1500);
	}

	let opened = false;
	function open() {
		if (opened) return;
		opened = true;
		spread();
	}

	let done = false;
	/** Everything rests where the page's own styles put it. */
	function finish() {
		if (done) return;
		done = true;
		skip();
		for (const name of inputs) removeEventListener(name, skip);
		removeEventListener('resize', turned);
		page.classList.remove('is-hello', 'is-settling', 'is-header-in');
		delete page.dataset.playing;
		stage.style.transform = '';
		for (const animation of running) animation.cancel();
		root.remove();
		open();
	}

	play();
	return true;
}
