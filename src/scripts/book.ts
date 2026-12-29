/**
 * Book a call page (Figma "Book a call", Dev spec 02 to 12), request mode: visitors pick up to three times,
 * see each one on both clocks, and send them. Nothing here says "booked", because nobody has checked a calendar.
 * Without this script the page is a plain contact form.
 */
import { booking, commonZones } from '../data/booking';
import { $, $$, clamp, reduced, setUpFrame, setUpMagnets } from './shared';
import { compared, dayOf, dayText, gmt, offset, slots, timeText, wall, weekday } from './zones';

const soft = 'cubic-bezier(0.22, 1, 0.36, 1)';
const curve = 'cubic-bezier(0.76, 0, 0.24, 1)';
const small = matchMedia('(max-width: 1023px)');
const page = $('[data-book]')!;
const panel = $('[data-panel]')!;
const form = $<HTMLFormElement>('[data-details]')!;
const said = $('[data-said]')!;
const DAY = 1440;

const local = Intl.DateTimeFormat().resolvedOptions();
const earliest = Date.now() + booking.notice * 36e5;

const state = {
	zone: local.timeZone || booking.zone,
	hours: (new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 === false ? 24 : 12) as 12 | 24,
	day: 0,
	/** In the order they were picked, so a fourth can replace the oldest. */
	picks: [] as number[],
	/** Times before 8 AM and after 9 PM are out of the list until asked for. */
	all: false,
	step: 'times' as 'times' | 'details' | 'sent',
};

const city = (zone: string) =>
	commonZones.find(([z]) => z === zone)?.[1] ?? zone.split('/').pop()!.replace(/_/g, ' ').replace('Calcutta', 'Kolkata');
const mine = (at: number) => timeText(at, state.zone, state.hours);
const minutesOf = (at: number) => wall(at, state.zone).minutes;
/** Lagos time, with its day when it's already another date there. */
function his(at: number) {
	const day = dayOf(at, booking.zone);
	const other = day !== dayOf(at, state.zone) ? `, ${dayText(day, { weekday: 'short' })}` : '';
	return timeText(at, booking.zone, state.hours) + other;
}
const sorted = () => [...state.picks].sort((a, b) => a - b);
const timesOn = (day: number) => slots(day, state.zone, booking, earliest);
const monday = (day: number) => day - weekday(day) + 1;
const comfortable = (at: number) => minutesOf(at) >= 480 && minutesOf(at) <= 1260;

function firstDay() {
	const today = dayOf(Date.now(), state.zone);
	for (let d = today; d < today + 14; d++) if (weekday(d) < 6 && timesOn(d).length) return d;
	return today;
}

/* ---------- Small motions ---------- */

const move = (el: Element, frames: PropertyIndexedKeyframes, duration: number, delay = 0, easing = soft) =>
	reduced.matches ? undefined : el.animate(frames, { duration, delay, easing, fill: 'backwards' });

/** Swaps the text of a line with a 12px rise. */
function set(el: Element, text: string) {
	if (el.textContent === text) return;
	el.textContent = text;
	move(el, { opacity: [0, 1], translate: ['0 12px', '0 0'] }, 320);
}

function setLines(box: Element, lines: string[]) {
	if ([...box.children].map((c) => c.textContent).join('|') === lines.join('|')) return;
	box.replaceChildren(
		...lines.map((line, i) => {
			const span = document.createElement('span');
			span.textContent = line;
			move(span, { opacity: [0, 1], translate: ['0 24px', '0 0'] }, 500, i * 40);
			return span;
		}),
	);
}

const button = (role: string, checked: boolean, name: string, html: string) => {
	const b = document.createElement('button');
	b.type = 'button';
	b.setAttribute('role', role);
	b.setAttribute('aria-checked', String(checked));
	b.setAttribute('aria-label', name);
	b.innerHTML = html;
	return b;
};

/** Arrow keys move through a group; one button of the group is in the tab order. */
function arrows(group: HTMLElement, choose: boolean) {
	group.addEventListener('keydown', (e) => {
		const all = $$<HTMLButtonElement>('button:not(:disabled)', group);
		const i = all.indexOf(document.activeElement as HTMLButtonElement);
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (!step || i < 0) return;
		e.preventDefault();
		const next = all[(i + step + all.length) % all.length];
		for (const b of all) b.tabIndex = b === next ? 0 : -1;
		if (choose) next.click();
		// Choosing can redraw the group, so find the button again by its place.
		($$<HTMLButtonElement>('button:not(:disabled)', group)[(i + step + all.length) % all.length] ?? next).focus();
	});
}

/* ---------- Days ---------- */

const daysBox = $('[data-days]')!;
const earlier = $<HTMLButtonElement>('[data-earlier]')!;
const later = $<HTMLButtonElement>('[data-later]')!;

function drawDays() {
	const start = monday(state.day);
	const first = monday(firstDay());
	$('[data-month]')!.textContent = dayText(state.day, { month: 'long', year: 'numeric' });
	earlier.disabled = start <= first;
	later.disabled = start >= first + (booking.weeksAhead - 1) * 7;
	daysBox.replaceChildren(
		...[0, 1, 2, 3, 4].map((i) => {
			const day = start + i;
			const open = timesOn(day).length > 0;
			const chosen = day === state.day;
			const b = button(
				'radio',
				chosen,
				`${dayText(day, { weekday: 'long', month: 'long', day: 'numeric' })}, ${open ? 'open' : 'no times'}`,
				`<span>${dayText(day, { weekday: 'short' })}</span><b>${dayText(day, { day: 'numeric' })}</b><small>${open ? 'Open' : 'No times'}</small>`,
			);
			b.className = 'bk-day';
			b.disabled = !open;
			b.tabIndex = chosen ? 0 : -1;
			b.addEventListener('click', () => pickDay(day));
			return b;
		}),
	);
}

function pickDay(day: number) {
	if (day === state.day) return;
	const had = daysBox.contains(document.activeElement);
	state.day = day;
	state.all = false;
	drawDays();
	drawTimes(true);
	drawClocks(true);
	if (had) $<HTMLElement>('[aria-checked="true"]', daysBox)?.focus();
	said.textContent = dayText(day, { weekday: 'long', month: 'long', day: 'numeric' });
}

function pickWeek(step: number) {
	const start = monday(state.day) + step * 7;
	const day = [0, 1, 2, 3, 4].map((i) => start + i).find((d) => timesOn(d).length);
	if (day === undefined) return;
	pickDay(day);
	move(daysBox, { opacity: [0, 1], translate: [`${40 * step}px 0`, '0 0'] }, 350);
}

/* ---------- Times ---------- */

const timesBox = $('[data-times]')!;
const more = $<HTMLButtonElement>('[data-more]')!;

function drawTimes(fresh = false) {
	const open = timesOn(state.day);
	const easy = open.filter(comfortable);
	const hidden = open.filter((at) => !comfortable(at));
	const list = state.all || !easy.length ? open : easy;
	const focused = timesBox.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.at : null;
	timesBox.replaceChildren(
		...list.map((at, i) => {
			const chosen = state.picks.includes(at);
			const b = button(
				'checkbox',
				chosen,
				`${mine(at)} your time, ${his(at)} in ${booking.city}`,
				`<span>${mine(at)}</span><small>${his(at)}</small>`,
			);
			b.className = 'bk-time';
			b.dataset.at = String(at);
			b.tabIndex = i ? -1 : 0;
			b.addEventListener('click', () => toggle(at));
			if (fresh) move(b, { opacity: [0, 1], translate: ['0 8px', '0 0'] }, 300, 120 + i * 30);
			return b;
		}),
	);
	if (focused) $<HTMLElement>(`[data-at="${focused}"]`, timesBox)?.focus();
	more.hidden = state.all || !easy.length || easy.length >= 3 || !hidden.length;
	const before = hidden.some((at) => minutesOf(at) < 480);
	const after = hidden.some((at) => minutesOf(at) > 1260);
	more.textContent = `Show ${before && after ? 'early and late' : before ? 'earlier' : 'later'} times`;
}

function toggle(at: number) {
	const had = state.picks.includes(at);
	if (had) state.picks = state.picks.filter((p) => p !== at);
	else state.picks = [...state.picks, at].slice(-booking.maxPicks);
	afterPicks();
	said.textContent = `${dayText(dayOf(at, state.zone), { weekday: 'long', month: 'long', day: 'numeric' })}, ${mine(at)} ${had ? 'removed' : 'chosen'}. ${state.picks.length} of ${booking.maxPicks}.`;
}

function afterPicks() {
	for (const b of $$('.bk-time', timesBox)) b.setAttribute('aria-checked', String(state.picks.includes(Number(b.dataset.at))));
	drawClocks();
	drawTicket();
}

/* ---------- The two clocks: one bar for each day, moved by the difference ---------- */

const bars = $('[data-bars]')!;
const slotsBox = $('[data-slots]', bars)!;
const handlesBox = $('[data-handles]', bars)!;
const ghost = $('[data-ghost]', bars)!;
const handles = new Map<number, HTMLElement>();
const half = booking.minutes / 2;

function drawClocks(fresh = false) {
	const open = timesOn(state.day);
	$('[data-you]')!.textContent = `You, ${city(state.zone)}`;
	const noon = open[0] ?? state.day * 864e5 + 432e5;
	const ahead = offset(noon, booking.zone) - offset(noon, state.zone);
	$('[data-his]', bars)!.style.translate = `${(-(1 + ahead / DAY) / 3) * 100}% 0`;
	for (const label of $$('[data-hour]', bars)) {
		const h = Number(label.dataset.hour);
		label.textContent = state.hours === 24 ? String(h).padStart(2, '0') : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
	}
	if (fresh || slotsBox.childElementCount !== open.length) {
		slotsBox.replaceChildren(
			...open.map((at, i) => {
				const el = document.createElement('i');
				el.style.setProperty('--m', String(minutesOf(at)));
				if (!comfortable(at)) el.className = 'is-odd';
				move(el, { scale: ['1 0', '1 1'] }, 400, i * 20);
				return el;
			}),
		);
	} else [...slotsBox.children].forEach((el, i) => {
		(el as HTMLElement).style.setProperty('--m', String(minutesOf(open[i])));
		el.className = comfortable(open[i]) ? '' : 'is-odd';
	});

	const order = sorted();
	const here = order.filter((at) => dayOf(at, state.zone) === state.day);
	for (const [at, el] of handles) {
		if (here.includes(at)) continue;
		handles.delete(at);
		el.remove();
	}
	for (const at of here) {
		let el = handles.get(at);
		if (!el) {
			el = document.createElement('div');
			el.className = 'bk-handle';
			handles.set(at, el);
			handlesBox.append(el);
			move(el, { opacity: [0, 1], scale: ['1 0.6', '1 1'] }, 350);
		}
		el.dataset.at = String(at);
		el.textContent = String(order.indexOf(at) + 1);
		el.style.setProperty('--m', String(minutesOf(at) + half));
	}
}

/** Pointer over the bars: a free time answers with a faint handle and both clocks. Handles can be dragged. */
function setUpBars() {
	let dragged: { el: HTMLElement; at: number; moved: boolean } | null = null;
	const minuteAt = (e: PointerEvent) => {
		const r = bars.getBoundingClientRect();
		return clamp((e.clientX - r.left) / r.width) * DAY;
	};
	const nearest = (minute: number, reach: number) => {
		let best: number | undefined;
		for (const at of timesOn(state.day)) {
			const d = Math.abs(minutesOf(at) + half - minute);
			if (d <= reach && (best === undefined || d < Math.abs(minutesOf(best) + half - minute))) best = at;
		}
		return best;
	};
	const show = (minute: number, at: number) => {
		ghost.style.setProperty('--m', String(minute));
		const [top, bottom] = $$('b', ghost);
		top.textContent = mine(at);
		bottom.textContent = his(at);
		ghost.classList.add('is-on');
	};
	const hide = () => ghost.classList.remove('is-on', 'is-drag');

	bars.addEventListener('pointermove', (e) => {
		if (small.matches || e.pointerType === 'touch') return;
		const minute = minuteAt(e);
		if (dragged) {
			dragged.moved ||= Math.abs(minute - minutesOf(dragged.at) - half) > 6;
			if (!dragged.moved) return;
			dragged.el.style.setProperty('--m', String(minute));
			dragged.el.classList.add('is-drag');
			const free = nearest(minute, half);
			dragged.el.classList.toggle('is-off', free === undefined);
			// The labels count through five minutes at a time.
			const exact = dragged.at + (Math.round((minute - half) / 5) * 5 - minutesOf(dragged.at)) * 60000;
			ghost.classList.add('is-drag');
			show(minute, exact);
			return;
		}
		const at = nearest(minute, half);
		bars.style.cursor = at === undefined ? '' : 'pointer';
		if (at === undefined || state.picks.includes(at)) hide();
		else show(minutesOf(at) + half, at);
	});
	bars.addEventListener('pointerleave', () => !dragged && hide());
	bars.addEventListener('pointerdown', (e) => {
		if (small.matches || e.button) return;
		const el = (e.target as Element).closest<HTMLElement>('.bk-handle');
		if (!el) return;
		dragged = { el, at: Number(el.dataset.at), moved: false };
		bars.setPointerCapture(e.pointerId);
	});
	bars.addEventListener('pointerup', (e) => {
		if (small.matches) return;
		if (!dragged) {
			const at = nearest(minuteAt(e), half);
			if (at !== undefined) toggle(at);
			return hide();
		}
		const { el, at, moved } = dragged;
		dragged = null;
		el.classList.remove('is-drag', 'is-off');
		hide();
		if (!moved) return toggle(at);
		const to = nearest(minuteAt(e), half);
		if (to === undefined || (to !== at && state.picks.includes(to))) return el.style.setProperty('--m', String(minutesOf(at) + half));
		state.picks = state.picks.map((p) => (p === at ? to : p));
		// Same handle, new time: it slides the last few pixels.
		handles.delete(at);
		handles.set(to, el);
		afterPicks();
	});
	bars.addEventListener('pointercancel', () => {
		dragged = null;
		hide();
		drawClocks();
	});
}

/* ---------- Ticket and the bar at the bottom of phones ---------- */

const nexts = $$<HTMLButtonElement>('[data-next]');
const count = ['', 'One time', 'Two times', 'Three times'];

function drawTicket() {
	const picks = sorted();
	const n = picks.length;
	const works = n === 1 ? 'that works' : 'that work';
	setLines($('[data-when]')!, state.step === 'sent' ? ['Waiting', 'for Faruq'] : n ? [count[n], works] : ['Pick a day', 'and a time']);
	page.classList.toggle('has-picks', n > 0);
	$$('[data-rows] > div').forEach((row, i) => {
		const at = picks[i];
		set($('dt', row)!, at ? `${i + 1}  ${dayText(dayOf(at, state.zone), { weekday: 'short', month: 'short', day: 'numeric' })}` : String(i + 1));
		set($('dd', row)!, at ? `${mine(at)} · ${his(at)} ${booking.city}` : i ? 'If you like' : 'Not set yet');
		row.classList.toggle('is-empty', !at);
	});
	const details = state.step === 'details';
	$('[data-next-label]')!.textContent = !n ? 'Pick a time first' : details ? 'Send my times' : 'Next: your details';
	set($('[data-next-note]')!, n ? 'I confirm one by email' : 'No account needed');
	set($('[data-dock-line]')!, n ? `${count[n]} picked` : 'Pick a time');
	set($('[data-dock-note]')!, n ? 'I confirm one by email' : 'You see it on both clocks');
	$('[data-dock] button')!.textContent = details ? 'Send' : 'Next';
	for (const b of nexts) {
		const wasOff = b.getAttribute('aria-disabled') === 'true';
		b.setAttribute('aria-disabled', String(!n));
		if (wasOff && n) move(b, { scale: ['1', '1.03', '1'] }, 300);
	}
}

/* ---------- Steps ---------- */

const steps = { times: $('[data-times-step]')!, details: form as HTMLElement, sent: $('[data-sent]')! };

function goTo(step: typeof state.step) {
	const forward = step !== 'times';
	// The panel keeps its height, so nothing below it jumps.
	if (!small.matches) panel.style.minHeight = `${panel.offsetHeight}px`;
	const from = steps[state.step];
	const to = steps[step];
	const out = move(from, { opacity: [1, 0], translate: ['0 0', `${forward ? -40 : 40}px 0`] }, 200, 0, curve);
	const swap = () => {
		state.step = step;
		page.dataset.step = step;
		from.hidden = true;
		to.hidden = false;
		move(to, { opacity: [0, 1], translate: [`${forward ? 40 : -40}px 0`, '0 0'] }, 450, 0, curve);
		drawTicket();
		if (step === 'details') $<HTMLElement>('#bk-name')!.focus({ preventScroll: true });
		if (step === 'times') $<HTMLElement>('[tabindex="0"]', timesBox)?.focus({ preventScroll: true });
		if (small.matches && step !== 'sent') scrollTo({ top: scrollY + panel.getBoundingClientRect().top - 12, behavior: reduced.matches ? 'auto' : 'smooth' });
	};
	if (out) out.onfinish = swap;
	else swap();
}

for (const b of nexts) {
	b.addEventListener('click', () => {
		if (b.getAttribute('aria-disabled') === 'true') {
			if (!state.picks.length) $<HTMLElement>('.bk-time', timesBox)?.focus();
			return;
		}
		if (state.step === 'times') goTo('details');
		else if (state.step === 'details') form.requestSubmit();
	});
}
$('[data-back]')!.addEventListener('click', () => goTo('times'));

/* ---------- Details (Dev spec 08) ---------- */

const nameField = $<HTMLInputElement>('#bk-name')!;
const emailField = $<HTMLInputElement>('#bk-email')!;
const about = $<HTMLTextAreaElement>('#bk-about')!;
const first = () => nameField.value.trim().split(/\s+/)[0];

function problem(field: HTMLInputElement) {
	const value = field.value.trim();
	if (field === nameField) return value ? '' : 'I need a name, so I know who I am meeting.';
	if (!value) return 'I need an address to send the invite to.';
	if (!value.includes('@')) return 'An email address has an @ in it.';
	return /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value) ? '' : 'This address looks cut short. Check the end of it.';
}

function check(field: HTMLInputElement) {
	const text = problem(field);
	field.setAttribute('aria-invalid', String(!!text));
	$('[data-help]', field.parentElement!)!.textContent = text;
	return !text;
}

for (const field of [nameField, emailField]) {
	field.addEventListener('blur', () => (field.value || field.getAttribute('aria-invalid') === 'true') && check(field));
	field.addEventListener('input', () => field.getAttribute('aria-invalid') === 'true' && check(field));
}

nameField.addEventListener('input', () => {
	const words = nameField.value.trim().split(/\s+/).filter(Boolean);
	const letters = [words[0], words.length > 1 ? words[words.length - 1] : '']
		.map((w) => [...(w ?? '')][0] ?? '')
		.join('')
		.toUpperCase();
	const card = $('[data-guest-card]')!;
	if (letters) $('[data-initials]')!.textContent = letters;
	card.classList.toggle('has-name', !!letters);
});

const grow = () => {
	about.style.height = 'auto';
	about.style.height = `${about.scrollHeight}px`;
};
about.addEventListener('input', grow);

let sending = false;
form.addEventListener('submit', async (e) => {
	e.preventDefault();
	if (sending) return;
	const wrong = [nameField, emailField].filter((f) => !check(f));
	if (wrong.length) return wrong[0].focus();
	if (!state.picks.length) return goTo('times');

	sending = true;
	const label = $('[data-next-label]')!;
	const dock = $('[data-dock] button')!;
	const note = $('[data-note]')!;
	label.textContent = dock.textContent = 'Sending';
	for (const b of nexts) b.setAttribute('aria-disabled', 'true');

	const data = new FormData(form);
	const who = city(state.zone);
	sorted().forEach((at, i) => {
		const day = dayText(dayOf(at, booking.zone), { weekday: 'long', month: 'long', day: 'numeric' });
		data.set(`Time ${i + 1}`, `${day}, ${timeText(at, booking.zone, 12)} in ${booking.city} (${mine(at)} in ${who})`);
	});
	data.set('Time zone', `${who}, ${gmt(offset(sorted()[0], state.zone))}`);
	data.set('subject', `Call request from ${nameField.value.trim()}`);
	if (!about.value.trim()) data.set('message', 'Nothing written.');

	let ok = false;
	try {
		const response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
		const result = await response.json().catch(() => ({}));
		ok = response.ok && result.success;
	} catch {
		// No connection. Handled below, with the answers kept.
	}
	sending = false;
	if (ok) return sent();
	drawTicket();
	note.textContent = 'That didn’t send. Your answers are still here, so try once more, or use Email me below.';
	note.classList.add('is-error');
	said.textContent = note.textContent;
});

/* ---------- Request sent ---------- */

function sent() {
	const n = state.picks.length;
	const headline = $('[data-headline]')!;
	headline.innerHTML = '<span></span><br /><span></span>';
	const [top, bottom] = $$('span', headline);
	top.className = 'is-first';
	top.textContent = `Got it, ${first()}.`;
	bottom.textContent = 'I will write back.';
	[top, bottom].forEach((line, i) => move(line, { opacity: [0, 1], translate: ['0 40px', '0 0'] }, 500, i * 60));
	set($('[data-lead]')!, `I check your ${n === 1 ? 'time' : `${count[n].split(' ')[0].toLowerCase()} times`} against my calendar first.`);
	const which = n === 1 ? 'check your time' : `pick one${small.matches ? '' : ' of your times'}`;
	$('[data-sent-line]')!.textContent = `I will ${which} and send a ${booking.place} link to ${emailField.value.trim()}.`;
	goTo('sent');
	page.classList.add('is-sent');
	if (small.matches) scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
	headline.focus({ preventScroll: true });
}

/* ---------- Time zone ---------- */

function setUpZones() {
	const pill = $<HTMLButtonElement>('[data-zone]')!;
	const box = $('[data-zones]')!;
	const list = $('[data-zone-list]')!;
	const search = $<HTMLInputElement>('[data-zone-search]')!;
	const hours = $$<HTMLButtonElement>('[data-hours]');
	let open = false;
	let closing = 0;
	let every: [string, string][] = [];

	const label = () => (pill.firstElementChild!.textContent = `${city(state.zone)}, ${gmt(offset(state.day * 864e5 + 432e5, state.zone))}`);
	const drawHours = () => hours.forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.hours) === state.hours)));

	function draw() {
		const words = search.value.trim().toLowerCase();
		if (words && !every.length) {
			const known = new Set(commonZones.map(([z]) => z));
			every = [
				...commonZones,
				...(Intl.supportedValuesOf?.('timeZone') ?? [])
					.filter((z) => z.includes('/') && !z.startsWith('Etc/') && !known.has(z))
					.map((z): [string, string] => [z, city(z)]),
			];
		}
		const now = state.day * 864e5 + 432e5;
		const found = words
			? every.filter(([z, c]) => c.toLowerCase().includes(words) || z.toLowerCase().includes(words.replace(/ /g, '_')))
			: [[state.zone, city(state.zone)] as [string, string], ...commonZones.filter(([z]) => z !== state.zone)];
		list.replaceChildren(
			...found.slice(0, 12).map(([zone, name]) => {
				const li = document.createElement('li');
				const b = document.createElement('button');
				b.type = 'button';
				if (zone === state.zone) b.setAttribute('aria-current', 'true');
				const strong = document.createElement('strong');
				strong.textContent = name;
				const span = document.createElement('span');
				span.textContent = compared(offset(now, zone) - offset(now, booking.zone), booking.city);
				b.append(strong, span);
				b.addEventListener('click', () => {
					set(false);
					change(zone);
				});
				li.append(b);
				return li;
			}),
		);
		if (!found.length) {
			const li = document.createElement('li');
			li.className = 'is-none';
			li.textContent = 'No city by that name. Try the nearest big one.';
			list.append(li);
		}
	}

	function change(zone: string) {
		state.zone = zone;
		// Stay on the first chosen time if there is one, so its new clock reading is in view.
		state.day = state.picks.length ? dayOf(sorted()[0], zone) : timesOn(state.day).length ? state.day : firstDay();
		if (weekday(state.day) > 5) state.day = firstDay();
		label();
		redraw();
		said.textContent = `Times are now in ${city(zone)} time`;
	}

	function set(next: boolean, back = true) {
		if (next === open) return;
		open = next;
		pill.setAttribute('aria-expanded', String(open));
		page.classList.toggle('is-sheet', open);
		document.documentElement.classList.toggle('is-locked', open && small.matches);
		clearTimeout(closing);
		if (open) {
			search.value = '';
			draw();
			box.hidden = false;
			void box.offsetWidth;
			box.classList.add('is-open');
			// On phones the keyboard would cover the list, so the search waits for a tap.
			(small.matches ? $<HTMLElement>('button', list)! : search).focus({ preventScroll: true });
		} else {
			box.classList.remove('is-open');
			closing = window.setTimeout(() => (box.hidden = true), small.matches ? 500 : 250);
			if (back) pill.focus({ preventScroll: true });
		}
	}

	pill.addEventListener('click', () => set(!open));
	search.addEventListener('input', draw);
	document.addEventListener('keydown', (e) => open && e.key === 'Escape' && set(false));
	document.addEventListener('pointerdown', (e) => {
		if (open && !(e.target as Element).closest('[data-zones], [data-zone]')) set(false, false);
	});
	box.addEventListener('focusout', (e) => {
		if (open && e.relatedTarget && !box.contains(e.relatedTarget as Node) && e.relatedTarget !== pill) set(false, false);
	});
	for (const b of hours) {
		b.addEventListener('click', () => {
			state.hours = Number(b.dataset.hours) as 12 | 24;
			drawHours();
			redraw();
		});
	}

	// Drag the sheet down to close it.
	let from = 0;
	let drag = 0;
	box.addEventListener('pointerdown', (e) => {
		if (small.matches && !(e.target as Element).closest('ul, input')) from = e.clientY;
	});
	addEventListener('pointermove', (e) => {
		if (!from) return;
		drag = Math.max(0, e.clientY - from);
		box.classList.toggle('is-dragged', drag > 0);
		box.style.setProperty('--drag', `${drag}px`);
	});
	const release = () => {
		if (!from) return;
		from = 0;
		box.classList.remove('is-dragged');
		box.style.removeProperty('--drag');
		if (drag > 80) set(false, false);
		drag = 0;
	};
	addEventListener('pointerup', release);
	addEventListener('pointercancel', release);

	label();
	drawHours();
	return label;
}

/* ---------- Everything tied to scroll: the bar on phones, and the 30 minutes ---------- */

function setUpScroll() {
	const dock = $('[data-dock]')!;
	const ruler = $('[data-ruler]')!;
	const handle = $('[data-ruler-handle]')!;
	const parts = $$('[data-part]', ruler);
	const total = Number(getComputedStyle(ruler).getPropertyValue('--total')) || booking.minutes;
	let last = scrollY;
	let up = false;
	let queued = false;

	const update = () => {
		queued = false;
		const vh = innerHeight;
		const p = panel.getBoundingClientRect();
		if (Math.abs(scrollY - last) > 4) {
			up = scrollY < last;
			last = scrollY;
		}
		dock.classList.toggle('is-on', small.matches && state.step !== 'sent' && p.top < vh * 0.75);
		// The round menu button would sit on the week arrows.
		page.classList.toggle('hides-menu', small.matches && state.step !== 'sent' && !up && p.top < 80 && p.bottom > 120);

		const r = ruler.getBoundingClientRect();
		const at = reduced.matches ? 0 : clamp((vh * 0.78 - r.top) / (vh * 0.24 + r.height));
		handle.style.setProperty('--p', String(at));
		const minute = at * total;
		let now = 0;
		parts.forEach((part, i) => Number(part.dataset.part) <= minute && (now = i));
		parts.forEach((part, i) => part.classList.toggle('is-now', reduced.matches || i === now));
	};
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	update();
}

/* ---------- Start ---------- */

function redraw() {
	drawDays();
	drawTimes();
	drawClocks();
	drawTicket();
}

state.day = firstDay();
form.hidden = true;
earlier.addEventListener('click', () => pickWeek(-1));
later.addEventListener('click', () => pickWeek(1));
more.addEventListener('click', () => {
	state.all = true;
	drawTimes(true);
	$<HTMLElement>('.bk-time', timesBox)?.focus();
});
arrows(daysBox, true);
arrows(timesBox, false);
setUpZones();
redraw();
setUpBars();
setUpScroll();
setUpFrame();
setUpMagnets();
page.classList.add('is-ready');
