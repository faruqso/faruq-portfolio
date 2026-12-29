/** Free homepage audit: the form's states and the drawn video (Dev spec 02 and 03). */
import { wireForms } from './forms';
import { $, $$, clamp, reduced, setUpFrame, setUpMagnets } from './shared';

/* ---------- Form (Dev spec 03) ---------- */

function setUpForm() {
	const form = $<HTMLFormElement>('[data-enquiry-form]')!;
	const sent = $('[data-sent]', form)!;
	const labels = $$('[data-send] .btn__roll > span', form);
	const label = labels[0].textContent!;
	const about = $<HTMLTextAreaElement>('textarea', form)!;
	if (matchMedia('(max-width: 599px)').matches) about.placeholder = about.dataset.short!;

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

/* ---------- Start ---------- */

wireForms();
setUpForm();
setUpVideo();
setUpFrame();
setUpMagnets();
new IntersectionObserver(
	([entry], watcher) => {
		if (!entry.isIntersecting) return;
		entry.target.classList.add('is-seen');
		watcher.disconnect();
	},
	{ threshold: 0.6 },
).observe($('[data-icon]')!);
