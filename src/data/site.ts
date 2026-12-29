import type { SocialLink, Testimonial } from '../lib/types';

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
