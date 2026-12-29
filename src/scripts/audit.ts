/** Free homepage audit: the form's states, the drawn video and the checklist sheet (Dev spec 02 to 04). */
import { setUpChecklists } from './checklist';
import { wireForms } from './forms';
import { $, $$, clamp, reduced, setUpLogo, setUpMagnets } from './shared';

/* ---------- Form (Dev spec 03) ---------- */

function setUpForm() {
	const form = $<HTMLFormElement>('[data-enquiry-form]')!;
	const sent = $('[data-sent]', form)!;
	const labels = $$('[data-send] .btn__roll > span', form);
	const label = labels[0].textContent!;
	const about = $<HTMLTextAreaElement>('textarea', form)!;

	form.addEventListener('enquiry', (e) => {
		const state = (e as CustomEvent<string>).detail;
		form.dataset.state = state;
		for (const el of labels) el.textContent = state === 'sending' ? form.dataset.sending! : label;
		if (state !== 'sent') return;
		// The panel keeps its height, so the page below does not jump.
		form.style.minHeight = `${form.offsetHeight}px`;
		$('[data-fields]', form)!.hidden = true;
		sent.hidden = false;
		sent.focus({ preventScroll: true });
	});

	// One line that grows with the answer. Return sends the form, like the other fields.
	const grow = () => {
		about.style.height = '';
		if (about.scrollHeight > about.clientHeight) about.style.height = `${about.scrollHeight + 1}px`;
	};
	about.addEventListener('input', grow);
	about.addEventListener('keydown', (e) => {
		if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
		e.preventDefault();
		form.requestSubmit();
	});
}

/* ---------- The drawn video (Dev spec 02) ---------- */

function setUpVideo() {
	const video = $('[data-video]')!;
	const chapters = $$('[data-chapter]', video);
	const length = 12_000;
	let frame = 0;
	let played = false;

	const show = (at: number) => {
		video.style.setProperty('--p', String(at));
		video.dataset.now = String(Math.min(chapters.length - 1, Math.floor(at * chapters.length)));
	};

	const stop = () => {
		played = true;
		cancelAnimationFrame(frame);
		video.classList.remove('is-playing');
	};

	new IntersectionObserver(
		([entry], watcher) => {
			if (!entry.isIntersecting) return;
			watcher.disconnect();
			if (played || reduced.matches) return;
			played = true;
			video.classList.add('is-playing');
			const start = performance.now();
			const step = (now: number) => {
				const at = clamp((now - start) / length);
				show(at);
				if (at < 1) frame = requestAnimationFrame(step);
				else video.classList.remove('is-playing');
			};
			frame = requestAnimationFrame(step);
		},
		// On a small phone the panel is taller than the window, so watch the picture there.
		{ threshold: 0.6 },
	).observe(innerHeight * 0.9 < video.offsetHeight ? $('.au-screen', video)! : video);

	chapters.forEach((chapter, i) => {
		const pick = () => {
			stop();
			show((i + 0.92) / chapters.length);
		};
		chapter.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && pick());
		chapter.addEventListener('click', pick);
	});
}

/* ---------- Checklist sheet (Dev spec 04) ---------- */

function setUpSheet() {
	const sheet = $<HTMLDialogElement>('[data-sheet]')!;
	const root = document.documentElement;
	let opener: HTMLElement | null = null;
	let closing = false;

	const open = (from: HTMLElement) => {
		if (sheet.open) return;
		opener = from;
		sheet.dispatchEvent(new Event('checklist:refresh'));
		sheet.showModal();
		root.classList.add('sheet-open');
		$('[data-sheet-body]', sheet)!.scrollTo(0, 0);
	};

	const close = (after?: () => void) => {
		if (!sheet.open || closing) return;
		closing = true;
		sheet.classList.add('is-closing');
		const finish = () => {
			sheet.close();
			sheet.classList.remove('is-closing');
			root.classList.remove('sheet-open');
			closing = false;
			if (after) after();
			else opener?.focus();
		};
		if (reduced.matches) finish();
		else setTimeout(finish, 160);
	};

	for (const b of $$('[data-sheet-open]')) b.addEventListener('click', () => open(b));
	$('[data-sheet-close]', sheet)!.addEventListener('click', () => close());
	sheet.addEventListener('cancel', (e) => {
		e.preventDefault();
		close();
	});
	// Outside the panel is the dialog itself.
	sheet.addEventListener('click', (e) => e.target === sheet && close());
	$('[data-sheet-to-form]', sheet)!.addEventListener('click', () =>
		close(() => {
			const form = $('#request')!;
			form.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
			const field = $('[data-first-field]', form)!;
			(field.checkVisibility() ? field : $('[data-sent]', form)!).focus({ preventScroll: true });
		}),
	);
}

/* ---------- Start ---------- */

wireForms();
setUpForm();
setUpVideo();
setUpChecklists();
setUpSheet();
setUpMagnets();
document.fonts.ready.then(setUpLogo);
new IntersectionObserver(
	([entry], watcher) => {
		if (!entry.isIntersecting) return;
		entry.target.classList.add('is-seen');
		watcher.disconnect();
	},
	{ threshold: 0.6 },
).observe($('[data-icon]')!);
