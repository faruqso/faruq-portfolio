import type { Project, SocialLink, Testimonial } from '../lib/types';

export const site = {
	name: 'Faruq So',
	wordmark: 'faruq so',
	title: 'Websites that help startups look credible and convert',
	description:
		'UI/UX product designer with 5+ years of experience. I design and build your website, from the first idea to launch.',
	url: 'https://faruqso.com',
	tagline: 'Clear ideas. Considered design.',
	availability: 'Open for work',
} as const;

/** Global SEO defaults — referenced by `src/lib/seo.ts` and `Layout.astro`. */
export const seo = {
	locale: 'en_US',
	language: 'en',
	twitterHandle: '@faruq_so',
	jobTitle: 'UI/UX Product Designer',
	defaultOgImage: '/images/og/default.png',
	profileImage: '/images/faruq.jpg',
	themeColor: '#fafaf8',
	themeColorDark: '#181a1b',
	keywords: [
		'UI/UX designer',
		'product designer',
		'startup website',
		'website design',
		'Framer developer',
		'Figma designer',
		'landing page design',
		'Faruq So',
	],
} as const;

export const primaryCta = { label: 'Start a project', href: '/#contact' } as const;

export const email = 'faruq.soremekun@gmail.com';

/**
 * Web3Forms access key — sends enquiries straight to `email`, no server needed.
 * Get one free at https://web3forms.com: enter the address above, and the key
 * arrives by email. Paste it here. It is meant to be public (it only allows
 * sending to the address it was issued for), so committing it is fine.
 * While this is empty the form falls back to opening the visitor's email app.
 */
export const formAccessKey = 'f879fc0f-af20-4ac0-ae30-2a8a21d0faba';

export const socialLinks: SocialLink[] = [
	{ label: 'Email', href: `mailto:${email}` },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/faruq-so' },
	{ label: 'X', href: 'https://x.com/faruq_so' },
	{ label: 'Upwork', href: 'https://www.upwork.com/freelancers/~01b79af6022dec159d' },
	{ label: 'Contra', href: 'https://contra.com/faruq_so_qqpt2w2u/reviews' },
];

export const projects: Project[] = [
	{
		category: 'AI-powered document management for teams',
		slug: 'mightyocto',
		title: 'MightyOcto dashboard',
		outcome: 'The web app: dashboard, document editor and approvals, with AI beside the writer.',
		scope:
			'The full SaaS dashboard UI in Figma.',
		image: '/images/work/mightyocto.png',
		imageMobile: '/images/work/mightyocto-mobile.png',
		href: '/work/mightyocto',
	},
	{
		category: 'Self-initiated · Startup concept',
		slug: 'quillo-website',
		title: 'Quillo website',
		outcome: 'The landing page for a mobile CMS app.',
		scope: 'Landing page design for desktop and mobile.',
		image: '',
		imageMobile: '',
		href: '/work/quillo-website',
	},
	{
		category: 'AI-powered document management for teams',
		slug: 'mightyocto-website',
		title: 'MightyOcto website',
		outcome: 'A launch site and waitlist for a new AI documentation product.',
		scope: 'Designed in Figma and built in Framer.',
		image: '',
		imageMobile: '',
		href: '/work/mightyocto-website',
	},
	{
		category: 'Self-initiated · Startup concept',
		slug: 'quillo',
		title: 'Quillo app',
		outcome: 'A mobile app for editing a headless-CMS website from your phone, designed from zero.',
		scope:
			'Product strategy, brand, 24 iOS app screens, the landing page and the Sanity Studio connect flow. Concept stage, not built yet.',
		image: '/images/work/quillo.webp',
		imageMobile: '/images/work/quillo-mobile.webp',
		href: '/work/quillo',
	},
	{
		category: 'Team project',
		slug: 'contractors-hub',
		title: 'Contractors Hub',
		outcome: 'A product I worked on as part of a team.',
		scope: 'Team project.',
		image: '',
		imageMobile: '',
		href: '/work/contractors-hub',
	},
	{
		category: 'Spa & beauty',
		archived: true,
		slug: 'ishasplace',
		title: 'Ishasplace',
		outcome: 'A brand, an online shop, appointment booking and the dashboards behind them.',
		scope:
			'Branding (2021), then the full ecommerce and appointment-booking website and admin dashboards, designed and built in Code.',
		image: '/images/work/ishasplace.png',
		imageMobile: '/images/work/ishasplace-mobile.png',
		href: '/work/ishasplace',
	},
	{
		category: 'Padel club business in Belgium',
		archived: true,
		slug: 'padel-peer',
		title: 'Padel Peer',
		outcome: 'A redesigned website and product interface, with implementation by the client’s team.',
		scope: 'Website redesign and product design. The client’s team built it.',
		image: '/images/work/padel-peer.png',
		imageMobile: '/images/work/padel-peer-mobile.png',
		href: '/work/padel-peer',
	},
	{
		category: 'Digital payments',
		archived: true,
		slug: 'reedo',
		title: 'Reedo',
		outcome: 'A redesigned website and product interface, with implementation by the client’s team.',
		scope: 'Website redesign and product design. The client’s team built it.',
		image: '/images/work/reedo.png',
		imageMobile: '/images/work/reedo-mobile.png',
		href: '/work/reedo',
	},
];

export const testimonials = {
	eyebrow: 'Client perspectives',
	title: 'What clients say',
	items: [
		{
			source: 'Upwork enterprise client · Paid research interview · Jan 2026',
			quote:
				'Faruq is extremely knowledgeable and very professional, super easy to communicate and collaborate with him. Would definitely work with him again.',
		},
		{
			source: 'Upwork client · Landing page project · 2025',
			quote:
				'Faruq is an exceptional designer who goes above and beyond to support the team. … He’s equally skilled at building landing pages himself, making him a truly flexible one-stop solution. His combination of design excellence and development capability is rare and valuable.',
		},
		{
			source: 'Founder · Admin panel and workspace design · Upwork, Jan 2025',
			quote:
				'Maintaining creativity and accuracy at the speed at which he works is commendable. Especially impactful for cases where confused founders like me don’t always know what they want. Faruq will guide you not just to the design, but occasionally to assets that your Brand can own for a long time.',
		},
	] satisfies Testimonial[],
} as const;
