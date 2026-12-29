/**
 * Résumé page motion (Figma page "Résumé", specs R1 to R7).
 * The lens never hides content: it changes what is lit, the order of the sheets and which file the buttons save.
 */
import { start } from '../data/resume-page';
import { $, $$, clamp, easeInOut, phone, reduced, setUpFrame, setUpMagnets } from './shared';

type Lens = 'designer' | 'engineer';
const soft = 'cubic-bezier(0.22, 1, 0.36, 1)';
const curve = 'cubic-bezier(0.76, 0, 0.24, 1)';
const page = $('[data-resume]')!;
const mouse = (e: PointerEvent) => e.pointerType !== 'touch' && !phone.matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const move = (el: Element, frames: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) =>
	reduced.matches ? undefined : el.animate(frames, { easing: soft, fill: 'backwards', ...options });

/** Something that trails the pointer with a slight lag. */
function trail(el: HTMLElement, dx: number, dy: number, pull: number) {
	let x = 0;
	let y = 0;
	let tx = 0;
	let ty = 0;
	let frame = 0;
	const tick = () => {
		x += (tx - x) * (reduced.matches ? 1 : pull);
		y += (ty - y) * (reduced.matches ? 1 : pull);
		el.style.translate = `${x}px ${y}px`;
		frame = el.classList.contains('is-on') ? requestAnimationFrame(tick) : 0;
	};
	return {
		move(e: PointerEvent) {
			tx = clamp(e.clientX + dx, 8, innerWidth - el.offsetWidth - 8);
			ty = clamp(e.clientY + dy, 8, innerHeight - el.offsetHeight - 8);
			if (!el.classList.contains('is-on')) {
				x = tx;
				y = ty;
				el.classList.add('is-on');
			}
			if (!frame) frame = requestAnimationFrame(tick);
		},
		hide: () => el.classList.remove('is-on'),
	};
}

/* ---------- The lens (R2) ---------- */

const radios = $$<HTMLInputElement>('input[name="lens"]');
const sheets = $$('[data-sheet]');
const rows = $$('[data-row]');
let lens: Lens = 'designer';

function look(next: Lens, quiet = false) {
	if (next === lens && !quiet) return;
	lens = next;
	for (const r of radios) r.checked = r.value === lens;
	if (!quiet) trade();
	// Bars change from top to bottom, 40ms apart.
	rows.forEach((row, i) => row.style.setProperty('--turn', quiet ? '0ms' : `${i * 40}ms`));
	page.dataset.as = lens;
	paintSay();
	if (quiet) return;
	for (const el of $$(`p[data-for="${lens}"], blockquote[data-for="${lens}"]`))
		move(el, { opacity: [0, 1], translate: ['0 12px', '0 0'] }, { duration: 320 });
	const name = radios.find((r) => r.value === lens)!.nextElementSibling!.textContent!.toLowerCase();
	$('[data-said]')!.textContent = `Showing the ${name} view`;
	const url = new URL(location.href);
	url.searchParams.delete('v');
	if (lens === 'engineer') url.searchParams.set('as', 'engineer');
	else url.searchParams.delete('as');
	try {
		history.replaceState(null, '', url);
	} catch {
		// A sandboxed preview can't change its address.
	}
}

/** The front sheet lifts 40px, passes over and drops behind, while the other comes forward. */
function trade() {
	if (reduced.matches) return;
	const coming = sheets.find((s) => s.dataset.sheet === lens)!;
	const going = sheets.find((s) => s.dataset.sheet !== lens)!;
	coming.style.zIndex = '1';
	going.style.zIndex = '2';
	setTimeout(() => (coming.style.zIndex = going.style.zIndex = ''), 300);
	const options = { duration: 600, easing: curve };
	$('img', going)!.animate({ translate: ['0 0', '40px -40px', '0 0'] }, options);
	$('img', coming)!.animate({ translate: ['0 0', '-40px 0', '0 0'] }, options);
}

/* ---------- Hero sheets (R1) ---------- */

function setUpSheets() {
	const box = $('[data-sheets]')!;
	const tag = $('[data-tag]')!;
	const follow = trail(tag, 18, 18, 0.22);
	// Two frames, so the browser has painted the straight stack before it turns.
	requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-set')));
	addEventListener(
		'pointermove',
		(e) => {
			if (!mouse(e) || reduced.matches || scrollY > innerHeight) return;
			const r = box.getBoundingClientRect();
			box.style.setProperty('--px', clamp((e.clientX - r.left - r.width / 2) / (innerWidth / 2), -1, 1).toFixed(3));
			box.style.setProperty('--py', clamp((e.clientY - r.top - r.height / 2) / (innerHeight / 2), -1, 1).toFixed(3));
		},
		{ passive: true },
	);
	for (const sheet of sheets) {
		const isBack = () => sheet.dataset.sheet !== lens;
		sheet.addEventListener('pointermove', (e) => {
			sheet.classList.toggle('is-out', mouse(e) && isBack());
			if (!mouse(e) || !isBack()) return follow.hide();
			$('span', tag)!.textContent = sheet.dataset.tagText!;
			follow.move(e);
		});
		sheet.addEventListener('pointerleave', () => {
			sheet.classList.remove('is-out');
			follow.hide();
		});
		sheet.addEventListener('click', () => {
			if (!isBack()) return;
			follow.hide();
			sheet.classList.remove('is-out');
			look(sheet.dataset.sheet as Lens);
		});
	}
}

/* ---------- Timeline (R3) ---------- */

/** Months since the start of the timeline, so a bar marked "now" keeps growing. */
function months(date = new Date()) {
	const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
	return (date.getFullYear() - start.year) * 12 + date.getMonth() + 1 - start.month + date.getDate() / days;
}

function setUpTimeline() {
	const line = $('[data-time-line]')!;
	const head = $('[data-playhead]')!;
	const tag = $('span', head)!;
	const total = months();
	page.style.setProperty('--total', total.toFixed(3));

	const runs = (row: HTMLElement, month: number) => {
		const spans: [number, number][] = [[Number(row.dataset.from), row.dataset.to ? Number(row.dataset.to) : Infinity]];
		for (const b of row.dataset.before?.split(' ') ?? []) spans.push(b.split('-').map(Number) as [number, number]);
		return spans.some(([a, b]) => month >= a && month < b);
	};

	let x = 0;
	let target = 0;
	let frame = 0;
	const tick = () => {
		x += (target - x) * (reduced.matches ? 1 : 0.28);
		head.style.setProperty('--x', `${x.toFixed(1)}px`);
		frame = line.classList.contains('has-head') ? requestAnimationFrame(tick) : 0;
	};
	const leave = () => line.classList.remove('has-head');
	line.addEventListener('pointermove', (e) => {
		const track = $('.rs-track', line)!.getBoundingClientRect();
		const first = rows[0].getBoundingClientRect().top;
		if (!mouse(e) || innerWidth < 1024 || e.clientX < track.left || e.clientX > track.right || e.clientY < first) return leave();
		target = e.clientX - track.left;
		const month = Math.min(Math.floor((target / track.width) * total), Math.ceil(total) - 1);
		const running = rows.filter((row) => runs(row, month));
		for (const row of rows) row.classList.toggle('is-running', running.includes(row));
		const date = new Date(start.year, start.month - 1 + month, 1);
		tag.textContent = `${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} · ${running.length} at once`;
		if (!line.classList.contains('has-head')) x = target;
		line.classList.add('has-head');
		if (!frame) frame = requestAnimationFrame(tick);
	});
	line.addEventListener('pointerleave', leave);

	const set = (row: HTMLElement, open: boolean) => {
		row.classList.toggle('is-open', open);
		$('button', row)!.setAttribute('aria-expanded', String(open));
		$('[data-did]', row)!.inert = !open;
	};
	for (const row of rows) {
		$('button', row)!.addEventListener('click', () => {
			const open = !row.classList.contains('is-open');
			for (const other of rows) set(other, other === row && open);
		});
		set(row, row.classList.contains('is-open'));
	}

	// Bars draw once, when the first row is 70% up the screen.
	if (reduced.matches) return;
	line.classList.add('is-waiting');
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
			observer.disconnect();
			line.classList.replace('is-waiting', 'is-drawn');
		},
		{ rootMargin: '0px 0px -30% 0px' },
	);
	observer.observe(rows[0]);
}

/* ---------- The toolbox sentence fills on scroll, but only the half that fits the lens (R5) ---------- */

const say = $('[data-say]')!;
let filled = 0;
function paintSay() {
	for (const half of $$('[data-half]', say)) {
		const words = $$('.w', half);
		const n = half.dataset.half === lens ? Math.round(filled * words.length) : 0;
		words.forEach((w, i) => w.classList.toggle('is-filled', i < n));
	}
}

/* ---------- Things I started: a tilted cover follows the pointer ---------- */

function setUpStarted() {
	const list = $('[data-started]')!;
	const peek = $('[data-peek]')!;
	const follow = trail(peek, 24, -104, 0.16);
	const covers = new Map<string, HTMLImageElement>();
	for (const link of $$('a', list)) {
		link.addEventListener('pointermove', (e) => {
			if (!mouse(e)) return;
			const src = link.dataset.cover!;
			let img = covers.get(src);
			if (!img) {
				img = new Image();
				img.alt = '';
				img.src = src;
				covers.set(src, img);
				peek.append(img);
			}
			for (const other of covers.values()) other.classList.toggle('is-on', other === img);
			follow.move(e);
		});
	}
	list.addEventListener('pointerleave', follow.hide);
}

/* ---------- The printer (R6) ---------- */

function setUpPrinter() {
	for (const slot of $$('[data-slot]')) {
		const button = $<HTMLAnchorElement>('.rs-slot__btn', slot)!;
		const sheet = $('img', slot)!;
		const labels = $$('.btn__roll > span', button);
		const rest = labels.map((l) => l.innerHTML);
		const say = (text: string) => labels.forEach((l) => (l.textContent = text));
		let busy = false;
		// The browser saves the file by itself on the click. This is only the show.
		button.addEventListener('click', async () => {
			if (busy) return;
			busy = true;
			if (reduced.matches) {
				say('Saved');
				await wait(1600);
			} else {
				say('Printing');
				slot.classList.add('is-printing');
				const window = sheet.parentElement!.getBoundingClientRect();
				// Up by the part still inside the machine, then 24px clear of the slot.
				const inside = sheet.getBoundingClientRect().bottom - window.bottom;
				const travel = Math.max(inside, 0) + 24;
				for (let i = 0; i < 5; i++) {
					const steps = [(-travel * i) / 5, (-travel * (i + 1)) / 5].map((y) => `0 ${y}px`);
					await sheet.animate({ translate: steps }, { duration: 90, fill: 'forwards' }).finished;
					await wait(40);
				}
				say('Saved');
				await wait(1600);
				await sheet.animate({ translate: [`0 ${-travel}px`, `0 ${-travel - 60}px`], opacity: [1, 0] }, { duration: 250, fill: 'forwards' }).finished;
				for (const a of sheet.getAnimations()) a.cancel();
				slot.classList.remove('is-printing');
				move(sheet, { translate: [`0 ${window.height}px`, '0 0'] }, { duration: 700 });
			}
			labels.forEach((l, i) => (l.innerHTML = rest[i]));
			busy = false;
		});
	}
}

/* ---------- Everything tied to scroll ---------- */

function setUpScroll() {
	const hero = $('[data-hero]')!;
	const inner = $('.rs-hero__inner', hero)!;
	const dim = $('.hero__dim', hero)!;
	const ex = $('[data-ex]')!;
	const tools = $('[data-tools]')!;
	const domes = { a: $('[data-dome="a"]')!, b: $('[data-dome="b"]')! };
	let queued = false;
	const update = () => {
		queued = false;
		const vh = innerHeight;
		const still = reduced.matches;
		const pinned = getComputedStyle(hero).position === 'sticky';
		const climb = clamp(1 - ex.getBoundingClientRect().top / vh);
		// Only the contents shrink; the hero's own colour stays at the screen's edges.
		inner.style.scale = pinned && climb && !still ? String(1 - 0.04 * climb) : '';
		dim.style.opacity = pinned ? String(0.28 * climb) : '0';
		domes.a.style.transform = `scaleY(${still ? 0 : 1 - easeInOut(climb)})`;
		ex.style.setProperty('--radius', `${(phone.matches ? 24 : 40) * (1 - climb)}px`);
		const next = clamp((vh - tools.getBoundingClientRect().top) / (vh * 0.6));
		domes.b.style.transform = `scaleY(${still ? 0 : 1 - easeInOut(next)})`;

		const r = say.getBoundingClientRect();
		const from = vh * 0.9;
		const to = vh * 0.5 - r.height / 2;
		filled = still ? 1 : clamp((from - r.top) / Math.max(from - to, 1));
		paintSay();
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	reduced.addEventListener('change', schedule);
	update();
}

const q = new URLSearchParams(location.search);
// ?v=engineer is how the old résumé page did it, and links to it are out there.
look(q.get('as') === 'engineer' || q.get('v') === 'engineer' ? 'engineer' : 'designer', true);
for (const r of radios) r.addEventListener('change', () => look(r.value as Lens));
setUpSheets();
setUpTimeline();
setUpStarted();
setUpPrinter();
setUpScroll();
setUpFrame();
setUpMagnets();
