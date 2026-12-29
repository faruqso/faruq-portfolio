/**
 * Case study motion, shared by all of them (Figma "Shared note 05 to 14").
 * Without this script every block is visible and every number shows its final value.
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
	setUpLogo,
	setUpMagnets,
	setUpMenu,
} from './shared';

/* ---------- Blocks rise once as they come in ---------- */

function setUpRise(onIn: (block: HTMLElement) => void) {
	if (reduced.matches) {
		$$('[data-rise]').forEach(onIn);
		return;
	}
	// Rows go left to right, 60ms apart; from the sixth on, all at once.
	for (const group of $$('[data-group]')) {
		$$('[data-rise]', group).forEach((el, i) => el.style.setProperty('--d', String(Math.min(i, 5))));
	}
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				// Above the screen counts too: people can land halfway down.
				if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
				observer.unobserve(entry.target);
				entry.target.classList.remove('is-waiting');
				onIn(entry.target as HTMLElement);
			}
		},
		{ rootMargin: '0px 0px -15% 0px' },
	);
	const below = $$('[data-rise]').filter((el) => {
		if (el.getBoundingClientRect().top > innerHeight) return true;
		onIn(el);
		return false;
	});
	for (const el of below) {
		el.classList.add('is-waiting');
		observer.observe(el);
	}
}

/** Wraps each word and gives the words of one visual line the same number. */
function setUpLines() {
	if (reduced.matches) return;
	for (const el of $$('[data-lines]')) {
		const words = el.textContent!.trim().split(/\s+/);
		el.textContent = '';
		words.forEach((word, i) => {
			const span = document.createElement('span');
			span.className = 'l';
			span.textContent = word;
			if (i) el.append(' ');
			el.append(span);
		});
		let line = -1;
		let top = -1;
		for (const span of $$('.l', el)) {
			if (span.offsetTop !== top) {
				top = span.offsetTop;
				line++;
			}
			span.style.setProperty('--line', String(line));
		}
	}
}

/* ---------- Number cards count up once ---------- */

function countUp(card: HTMLElement) {
	const el = $('[data-count-to]', card);
	const to = Number(el?.dataset.countTo);
	if (!el || !to || reduced.matches) return;
	const start = performance.now() + Number(card.style.getPropertyValue('--d') || 0) * 60;
	const step = (now: number) => {
		const t = clamp((now - start) / 800);
		el.textContent = String(Math.round(to * easeSoft(t)));
		if (t < 1) requestAnimationFrame(step);
	};
	requestAnimationFrame(step);
}

/* ---------- Pins and their list point at each other ---------- */

function setUpPins() {
	if (!finePointer.matches) return;
	for (const part of $$('[data-pin-part]')) {
		const ends = $$('[data-pin], [data-pin-for]', part);
		const id = (el: HTMLElement) => el.dataset.pin ?? el.dataset.pinFor;
		for (const end of ends) {
			end.addEventListener('pointerenter', () => {
				part.classList.add('has-active');
				for (const other of ends) other.classList.toggle('is-active', id(other) === id(end));
			});
			end.addEventListener('pointerleave', () => {
				part.classList.remove('has-active');
				for (const other of ends) other.classList.remove('is-active');
			});
		}
	}
}

/* ---------- Header, round menu button and the curve over the footer ---------- */

function init() {
	const header = $('.hd')!;
	const button = $('[data-menu-button]')!;
	const footer = $('[data-footer]')!;
	const dome = $('[data-dome="c"]');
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

		if (dome) {
			const p = clamp((innerHeight - footer.getBoundingClientRect().top) / (innerHeight * 0.6));
			dome.style.transform = `scaleY(${reduced.matches ? 0 : 1 - easeInOut(p)})`;
		}
	}

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);

	document.documentElement.classList.add('cp-ready');
	setUpLines();
	setUpRise((block) => {
		block.classList.add('is-in');
		countUp(block);
	});
	setUpPins();
	setUpMagnets();
	setUpClock();
	document.fonts.ready.then(setUpLogo);
	update();
}

init();
