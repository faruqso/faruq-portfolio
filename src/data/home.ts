/**
 * Home page content. Layout and motion follow the Figma file "Faruq Portfolio V.Xn"
 * (chosen column + "DEV NOTES · Motion spec" cards).
 */
import { works } from './all-work';
import { email, socialLinks } from './site';

const social = (label: string) => socialLinks.find((l) => l.label === label)!;

export const links = {
	email,
	/** Every “Book a call” button. Hours and wording live in booking.ts. */
	bookCall: '/book/',
	upwork: social('Upwork').href,
	/** Every “See all work” link. */
	allWork: '/work/',
	lab: '/lab/',
	socials: ['LinkedIn', 'X', 'Upwork', 'Contra'].map(social),
};

export const nav = [
	{ label: 'Work', href: '/#work' },
	{ label: 'About', href: '/#about' },
	{ label: 'Contact', href: '#contact' },
];

/** The footer's two sitemap columns (Figma "Footer" 209:336586 and 284:42254). */
export const sitemap = [
	[
		{ label: 'Home', href: '/' },
		{ label: 'Work', href: links.allWork },
		{ label: 'Lab', href: links.lab },
		{ label: 'About', href: '/#about' },
		{ label: 'Contact', href: '#contact' },
	],
	[
		{ label: 'Résumé', href: '/resume/' },
		{ label: 'Book a call', href: links.bookCall },
		{ label: 'Website sprint', href: '/sprint/' },
		{ label: 'Free audit', href: '/audit/' },
		{ label: 'Free checklist', href: '/checklist/' },
	],
];

/** Faruq's portrait, for small faces and printed photos (Portrait.astro). */
export const portrait = '/images/hero/card-3.webp';

/** Four desktop photos in left-to-right order. Phones show the last three. */
export const photos = [
	{ src: '/images/hero/card-1.webp', alt: 'Faruq talking to the camera', kicker: '01 — ON CAMERA', label: 'Talking through a design' },
	{ src: '/images/hero/card-2.webp', alt: 'Faruq at a desk with code on the monitor', kicker: '02 — THE DESK', label: 'Late-night build sessions' },
	{ src: portrait, alt: 'Faruq smiling in a gold cap', kicker: '03 — HELLO', label: 'This is me, Faruq' },
	{ src: '/images/hero/card-4.webp', alt: 'An iPad on a keyboard showing a design in progress', kicker: '04 — IN PROGRESS', label: 'Testing a design on iPad' },
];

/** The words of the hello loader, before "Hola". `phone` is the place in the shorter phone list. Sizes are [desktop, phone] for the scripts Noto Sans draws. */
export const hellos: { word: string; language: string; lang: string; phone?: number; size?: [number, number]; gap?: string }[] = [
	{ word: 'Hello', language: 'English', lang: 'en', phone: 1 },
	{ word: 'Bonjour', language: 'French', lang: 'fr', phone: 2 },
	{ word: '你好', language: 'Chinese', lang: 'zh-Hans', size: [84, 56] },
	{ word: 'Ciao', language: 'Italian', lang: 'it', phone: 3 },
	{ word: 'नमस्ते', language: 'Hindi', lang: 'hi', phone: 5, size: [78, 52] },
	{ word: 'こんにちは', language: 'Japanese', lang: 'ja', phone: 4, size: [80, 54], gap: '-0.03em' },
	{ word: 'مرحبا', language: 'Arabic', lang: 'ar', size: [80, 53] },
];

export type WorkCard = {
	title: string;
	tag: string;
	description: string;
	href: string;
	/** Card visual in /public/images/home. Phones and tablets show part of it, larger: its width, left and top in % of the frame. */
	image: { src: string; zoom: number; left: number; top: number };
	/** Only what is known — nothing here is filled in by guesswork. */
	meta: { label: string; value: string }[];
};

export const work: WorkCard[] = [
	{
		title: 'MightyOcto dashboard',
		tag: 'AI · SaaS',
		description: 'A web app where AI agents help teams write software docs, with the AI beside the writer, not in their place.',
		href: '/work/mightyocto/',
		image: { src: '/images/home/mightyocto.webp', zoom: 122.4, left: -1.3, top: -1.5 },
		meta: [
			{ label: 'ROLE', value: 'Product design' },
			{ label: 'YEAR', value: '2025' },
			{ label: 'RESULT', value: 'Shipped as MVP' },
		],
	},
	{
		title: 'Tape',
		tag: 'Voice · Android app',
		description: 'A pocket tape recorder for raw ideas. It catches a thought by voice, photo or text, then helps plan a month of posts.',
		href: '/work/tape/',
		image: { src: '/images/home/tape.webp', zoom: 160, left: -30, top: -1.4 },
		meta: [
			{ label: 'ROLE', value: 'Product direction' },
			{ label: 'YEAR', value: '2026' },
			{ label: 'STAGE', value: 'In testing' },
		],
	},
	{
		title: 'Quillo website',
		tag: 'Mobile CMS · Website',
		description: 'The landing page for Quillo, a mobile app for editing a headless-CMS website from your phone.',
		href: '/work/quillo-website/',
		image: { src: '/images/home/quillo-website.webp', zoom: 157.9, left: -28.8, top: -14.7 },
		meta: [
			{ label: 'ROLE', value: 'Web design' },
			{ label: 'YEAR', value: '2026' },
			{ label: 'STAGE', value: 'Concept' },
		],
	},
	{
		title: 'Quillo app',
		tag: 'Mobile · App',
		description: 'Edit a headless-CMS website from your phone. Strategy, brand and 24 iOS screens, designed from zero.',
		href: '/work/quillo/',
		image: { src: '/images/home/quillo.webp', zoom: 157, left: -28.5, top: 0 },
		meta: [
			{ label: 'ROLE', value: 'Product + brand' },
			{ label: 'YEAR', value: '2026' },
			{ label: 'STAGE', value: 'Concept' },
		],
	},
];

const side = (id: string, tag: string, place: [x: number, y: number, turn: number]) => {
	const w = works.find((x) => x.id === id)!;
	return { title: w.name, tag, href: w.href, cover: `${w.cover}-720.webp`, place };
};

/** The fan of cards under the selected work. Each opens its case study. The place is the card's middle on desktop, from the middle of the fan, and its turn. */
export const sideProjects = [
	side('luxora-hotel', 'EXPLORATION', [-354, 45, -9]),
	side('photora', 'SIDE PROJECT', [-118, 7, -3]),
	side('kujera', 'SIDE PROJECT', [130, 0, 3]),
	side('clay-eats', '3D · ANDROID', [390, 23, 9]),
];

/** Big rotating quotes — from contra.com/faruq_so_qqpt2w2u/reviews, word for word. “…” marks a shortened quote. `logoFills`: the logo has its own colour to the edge of its box. */
export const featuredQuotes: { quote: string; name: string; role: string; logo: string; logoFills?: boolean }[] = [
	{
		quote: 'Faruq was excellent to work with – highly professional, communicative, and reliable, delivering high-quality product design for our AI film editing software on time, and even under tight deadlines.',
		name: 'Khaldun Nombamba',
		role: 'IPMG Global Ltd',
		logo: '/images/logos/client-ipmg.webp',
	},
	{
		quote: 'Faruq is truly one of a kind. His UX and UI designs for Mentra were thoughtful, intuitive, and genuinely beautiful. …',
		name: 'Adenike Omo',
		role: 'Mentra',
		logo: '/images/logos/client-mentra.webp',
	},
	{
		quote: 'Faruq pays attention to details, also always does his best to give you the best work, he enjoys what he does. He asks a lot of questions until he’s sure he gets you.',
		name: 'Mutiu Oyekunle',
		role: 'Reedo Technologies Limited',
		logo: '/images/logos/client-reedo.webp',
		logoFills: true,
	},
	{
		quote: '… He has been simply amazing, extremely responsive, and more importantly, has become somewhat of a design consultant guiding the company through design best practices and standards. …',
		name: 'Tom Kebbie',
		role: 'Fataba',
		logo: '/images/logos/client-fataba.webp',
	},
];

export const upworkReviews = [
	{
		review: 'Faruq is extremely knowledgeable and very professional, super easy to communicate and collaborate with him. Would definitely work with him again.',
		job: 'Paid research interview',
		date: 'JAN 2026',
	},
	{
		review: 'Faruq is an exceptional designer who goes above and beyond to support the team. … His combination of design excellence and development capability is rare and valuable.',
		job: 'Landing page project',
		date: '2025',
	},
	{
		review: 'Maintaining creativity and accuracy at the speed at which he works is commendable. …',
		job: 'Admin panel and workspace',
		date: 'JAN 2025',
	},
];

export const stats = [
	{ value: 100, suffix: '%', label: 'Job Success Score on Upwork' },
	{ value: 40, suffix: '+', label: 'Businesses worked with' },
	{ value: 5, suffix: '+', label: 'Years designing products' },
];

/** `preview` is the picture on the card that follows the pointer (256 × 150, at 2x). */
export const bio: { text: string; href?: string; preview?: string }[] = [
	{ text: 'I’m Faruq, a product designer in Lagos. For five years I’ve helped startups and growing teams ship products people understand on first use. Now I’m focused on AI, turning confusing AI products into clear ones, and building ' },
	{ text: 'Quillo', href: '/work/quillo/', preview: '/images/home/preview-quillo.webp' },
	{ text: ' and ' },
	{ text: 'Tape', href: '/work/tape/', preview: '/images/home/preview-tape.webp' },
	{ text: ' on the side.' },
];
