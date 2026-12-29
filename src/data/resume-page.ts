/**
 * The résumé page (/resume). Two ways to read it: product designer or design engineer.
 * Dates and contract counts were checked on Faruq's Upwork account on 29 Dec 2026.
 */
import { showHeld } from './studies';

export type Lens = 'designer' | 'engineer';

export const updated = 'Dec 2026';

export const lenses: Record<Lens, { label: string; subline: string; quote: string; file: string; saveAs: string; pages: number; sheet: string }> = {
	designer: {
		label: 'Product designer',
		subline: 'Product designer with a computer engineering degree. I take AI and SaaS products from brand and user flows to finished screens.',
		quote: 'His combination of design excellence and development capability is rare and valuable.',
		// These two files are already on the site. Replace them here when new versions are ready.
		file: '/resume/faruq-so-resume-product-designer.pdf',
		saveAs: 'Faruq-Soremekun-Product-Designer.pdf',
		pages: 1,
		sheet: '/images/resume/sheet-designer.webp',
	},
	engineer: {
		label: 'Design engineer',
		subline: 'Design engineer with a computer engineering degree. I take products from Figma to working front ends in React, Next.js and Framer.',
		quote: 'He’s equally skilled at building landing pages himself, making him a truly flexible one-stop solution.',
		file: '/resume/faruq-so-resume-design-engineer.pdf',
		saveAs: 'Faruq-Soremekun-Design-Engineer.pdf',
		pages: 2,
		sheet: '/images/resume/sheet-engineer.webp',
	},
};

export const proof = ['5+ years', '40+ businesses', '42 Upwork contracts', '100% Job Success Score'];

/** The timeline counts months from here. */
export const start = { year: 2023, month: 9 };
const at = (year: number, month: number) => (year - start.year) * 12 + month - start.month;

export type Client = {
	name: string;
	what: string;
	/** First month, and the month after the last one. No end means it still runs. */
	from: number;
	to?: number;
	/** Earlier, separate contracts, drawn darker. */
	before?: [from: number, to: number][];
	dates: string;
	/** Shorter dates for inside a short bar. */
	inBar?: string;
	/** Too short a bar for any words: they stand to its left. */
	outside?: boolean;
	contracts: number;
	lit: Lens[];
	did: string[];
	picture?: string;
	study?: string;
};

export const clients: Client[] = [
	{
		name: 'Global insurance provider',
		what: 'Underwriting platform, via IPMG Global',
		from: at(2023, 9),
		to: at(2026, 1),
		dates: 'Sept 2023 to Dec 2025',
		contracts: 5,
		lit: ['designer'],
		did: [
			'Core UX/UI designer on a ground-up rebuild of an enterprise underwriting platform.',
			'Turned complex underwriting rules into dashboards and workflows.',
			'Started with a short dashboard contract, was rehired four times, and it grew into a two-year part-time role.',
		],
	},
	{
		name: 'Infrastructure startup',
		what: 'SaaS platform and website, in stealth',
		from: at(2024, 1),
		to: at(2026, 8),
		dates: 'Jan 2024 to Jul 2026',
		contracts: 7,
		lit: ['designer'],
		did: [
			'Seven contracts with the same founder.',
			'A full SaaS platform redesign, a marketplace MVP, an enterprise-grade SaaS interface and a website in Framer.',
		],
	},
	{
		name: 'SWME Global',
		what: 'Websites, from Figma to Framer',
		from: at(2024, 10),
		dates: 'Oct 2024 to now',
		contracts: 3,
		lit: ['engineer'],
		did: [
			'Built responsive websites from Figma in Framer, for phone, tablet and desktop.',
			'Now on a design retainer of 16 hours a month.',
		],
	},
	{
		name: 'MightyOcto',
		what: 'AI documentation SaaS, Amsterdam',
		from: at(2025, 2),
		dates: 'Feb 2025 to now',
		contracts: 2,
		lit: ['designer', 'engineer'],
		did: [
			'Built the brand from scratch, with an 80+ page guideline for logo, type, colour and mascot.',
			'Designed the web app for the client’s developers, then designed and built the website in Framer.',
			'Asked back to plan version 1.5 of the web app and the landing page.',
		],
		// The mascot and the case study wait for the client's OK, like the MightyOcto pages.
		picture: showHeld ? '/images/held/octopus.webp' : undefined,
		study: showHeld ? '/work/mightyocto' : undefined,
	},
	{
		name: 'DotTut',
		what: 'Security dashboard, from Figma to code',
		from: at(2025, 10),
		to: at(2025, 11),
		dates: 'Oct 2025',
		outside: true,
		contracts: 2,
		lit: ['designer', 'engineer'],
		did: ['Designed a dark dashboard and its workflows in Figma, then built it in semantic HTML, CSS and JavaScript.'],
	},
	{
		name: 'AI product for a founder',
		what: 'Front end in React and Next.js',
		from: at(2026, 3),
		to: at(2026, 8),
		before: [
			[at(2025, 1), at(2025, 2)],
			[at(2026, 1), at(2026, 3)],
		],
		dates: 'Mar to Jul 2026',
		inBar: 'Mar to Jul',
		contracts: 3,
		lit: ['engineer'],
		did: [
			'Designed and built the front end of an AI product in React, Next.js and shadcn/ui.',
			'Came back after I designed their admin, workspace and super-admin panels in January 2025.',
		],
	},
];

export const also =
	'A newspaper games site for Arkadium, a loyalty rewards iOS app, a padel club website in Belgium, and the shop, booking website and admin dashboards for Ishasplace, a spa in Lagos.';

export const toolbox = {
	designer: 'I start in Figma with user flows, wireframes and prototypes, then shape the brand around them.',
	engineer: 'I build it in React, Next.js, Framer or Webflow, with Claude Code, Codex and Cursor beside me.',
	lists: [
		{
			title: 'Design',
			items: ['User flows and wireframes', 'Prototyping', 'SaaS dashboards', 'Mobile UI', 'UX audits', 'Brand identity and guidelines'],
		},
		{
			title: 'Build',
			items: ['React and Next.js', 'TypeScript and JavaScript', 'HTML and CSS', 'Node', 'shadcn/ui and Astro', 'Framer and Webflow'],
		},
		{
			title: 'AI and shipping',
			items: ['Claude and Claude Code', 'Codex', 'Cursor', 'Figma AI', 'Cloudflare and Vercel', 'Git and GitHub'],
		},
	],
};

/** `work` is the id in all-work.ts, which gives the link and the cover. */
export const started = [
	{ name: 'Quillo', line: 'A CMS that fits in your pocket. My own startup.', type: 'Mobile app', work: 'quillo-app' },
	{ name: 'Clay Eats', line: 'Watch your food cross a tiny clay city.', type: 'Android app', work: 'clay-eats' },
	{ name: 'Tape', line: 'A pocket tape recorder for raw ideas.', type: 'Android app', work: 'tape' },
	{ name: 'Luxora Hotel', line: 'A hotel you walk around before you book it.', type: '3D website', work: 'luxora-hotel' },
	{ name: 'Photora', line: 'A photographer’s site made without opening Figma.', type: 'Website', work: 'photora' },
];

export const more = [
	{ label: 'Education', title: 'BEng Computer Engineering', text: 'Federal University Oye-Ekiti, 2017 to 2022' },
	{ label: 'Languages', title: 'English, Yoruba, Hausa', text: 'Native in all three, plus basic Arabic' },
	{
		label: 'Also',
		title: 'Paid AI design research',
		text: 'Interviewed by an S&P 500 web company about designing and building with AI, in January 2026',
	},
];
