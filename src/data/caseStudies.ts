/**
 * Case-study page content (`/work/[slug]`).
 * Layout follows Figma "MightyOcto — Case study" (node 4042:186014).
 * Quillo lives in `src/data/quillo.ts` with a custom page template.
 * Optional `problemHeading` / `decisionHeading` / `resultHeading` should summarize the story
 * (many readers skim headings only).
 */

export type Block = {
	text: string;
	/** Shown in a "Content pending" box under the text until real content is supplied. */
	pending?: string;
};

export type GalleryImage = {
	src: string;
	alt: string;
	caption: string;
	width: number;
	height: number;
	wide?: boolean;
};

export type CaseStudy = {
	slug: string;
	title: string;
	label: string;
	summary: string;
	role: string;
	tools?: { primary: string; note?: string };
	/** Story-style section title (not generic "The context"). */
	problemHeading?: string;
	decisionHeading?: string;
	resultHeading?: string;
	problem: Block;
	decision: Block;
	/** Optional honest close — what you learned or would change. */
	reflection?: string;
	reflectionHeading?: string;
	deliverables: { title: string; description: string }[];
	/** Real project visuals shown under the deliverables. `wide` spans the full row. */
	gallery?: GalleryImage[];
	result: Block & { note?: string };
	/** Optional meta shown in the intro (client, timeline …). */
	facts?: { label: string; value: string }[];
	/** One-line descriptor used in the "Next project" band. */
	nextLine: string;
	/** Override OG image (defaults to project card image). */
	ogImage?: string;
};

const decisionPlaceholder: Block = {
	text: 'The client-specific reasoning behind the work belongs here, alongside the final design.',
	pending: '[Add the key design decision]',
};

const resultNote = 'Performance results and client-specific evidence are still to be supplied.';

export const caseStudies: CaseStudy[] = [
	{
		slug: 'mightyocto',
		title: 'MightyOcto dashboard',
		label: 'AI-powered document management for teams',
		summary: 'The web app for an AI documentation startup, with AI as co-pilot beside the writer.',
		role: 'The full SaaS dashboard UI in Figma.',
		tools: {
			primary: 'Figma',
			note: 'Web app UI designed by Faruq and built by MightyOcto’s developers.',
		},
		facts: [
			{ label: 'Client', value: 'MightyOcto, bootstrapped SaaS' },
			{ label: 'Timeline', value: 'Feb – Aug 2025' },
			{ label: 'Engagement', value: 'Upwork, ongoing' },
		],
		problemHeading: 'A founder validating AI docs had designs but no brand trust',
		decisionHeading: 'AI as co-pilot beside the writer',
		resultHeading: 'Shipped MVP, returned for v1.5 — no invented metrics',
		problem: {
			text: 'MightyOcto uses AI agents to write and maintain software documentation. The founder came to me while the team was still validating the market, with early designs and developers already in Slack. The product needed an interface that made writing with AI feel like the writer’s own work.',
		},
		decision: {
			text: 'AI is a co-pilot, not a takeover. The interface uses Inter and one seed colour, Mighty Aqua, from the brand system. The dashboard offers “Start from scratch” right next to “Start with Octo AI”, and the assistant lives in a side panel instead of in the editor.',
		},
		reflection:
			'If I repeated the engagement, I would push for earlier engineering pairing on the editor — a few layout assumptions shifted once real data hit the UI.',
		deliverables: [
			{
				title: 'Web app UI',
				description: 'Dashboard, projects and sub-projects, a rich-text document editor, approval workflows, team invites and sharing.',
			},
		],
		gallery: [
			{
				src: '/images/case/mightyocto/app-dashboard.webp',
				alt: 'MightyOcto dashboard with “Start from scratch” and “Start with Octo AI” actions, project stats and the Octo AI chat panel',
				caption: 'Web app · Dashboard with the Octo AI side panel',
				width: 1441,
				height: 1024,
			},
			{
				src: '/images/case/mightyocto/app-editor.webp',
				alt: 'MightyOcto document editor with a formatting toolbar and work suggestions',
				caption: 'Web app · Document editor with work suggestions',
				width: 1440,
				height: 1024,
			},
		],
		result: {
			text: 'MightyOcto’s developers shipped the MVP on these designs, and the founder came back for the design work for version 1.5. I don’t have usage numbers yet, so I won’t invent any.',
			note: 'Development was handled by MightyOcto’s own team. Version 1.5 is in planning.',
		},
		nextLine: 'AI-powered document management · Web app design',
	},
	{
		slug: 'mightyocto-website',
		title: 'MightyOcto website',
		label: 'AI-powered document management for teams',
		summary: 'A brand and a launch site for an AI documentation startup.',
		role: 'Branding, then the website, designed in Figma and built in Framer.',
		tools: { primary: 'Figma · Framer · Canva', note: 'Website designed and built by Faruq.' },
		facts: [
			{ label: 'Client', value: 'MightyOcto, bootstrapped SaaS' },
			{ label: 'Timeline', value: 'Feb – Aug 2025' },
		],
		problemHeading: 'Early designs, but no brand the founder believed in',
		decisionHeading: 'Brand first, then the site',
		problem: {
			text: 'MightyOcto uses AI agents to write and maintain software documentation. Logo, fonts and colours were all open, and the product needed a face and a launch page.',
		},
		decision: {
			text: 'I started with the brand, because every page after it depended on it. The guideline maps the user journey (Discover, Activate, Elevate) onto the system: Outfit for marketing headlines, Inter for the product and Roboto Slab for story moments, all rooted in one seed colour, Mighty Aqua.',
		},
		deliverables: [
			{ title: 'Brand guideline', description: 'Logo system, colour, type, voice, photography and an Octo mascot. 80+ slides from strategy to mockups.' },
			{ title: 'Website design + build', description: 'Home, about, blog, contact and a “first 100 pioneers” waitlist, designed in Figma and built in Framer.' },
			{ title: 'Social templates', description: 'Canva templates for LinkedIn, Facebook, Instagram and Google Business, in light and dark.' },
		],
		gallery: [
			{
				src: '/images/case/mightyocto/brand-logo.webp',
				alt: 'MightyOcto logo on light, neutral and dark backgrounds',
				caption: 'Brand · Logo system',
				width: 1600,
				height: 900,
			},
			{
				src: '/images/case/mightyocto/brand-mockups.webp',
				alt: 'MightyOcto logo on a laptop, t-shirt and swing tag',
				caption: 'Brand · Applications',
				width: 1600,
				height: 900,
			},
			{
				src: '/images/case/mightyocto/brand-mascots.webp',
				alt: 'Five Octo mascot options: Sentinel, Spark, Guide, Phantom and Analyst',
				caption: 'Brand · Octo mascot explorations',
				width: 1920,
				height: 1080,
				wide: true,
			},
				],
		result: {
			text: 'The brand, the website and the social templates were delivered, and the founder came back for more design work. I don’t have traffic or waitlist numbers, so I won’t invent any.',
		},
		nextLine: 'AI-powered document management · Brand and website',
	},
	{
		slug: 'quillo-website',
		title: 'Quillo website',
		label: 'Self-initiated · Startup concept',
		summary: 'The landing page for Quillo, a mobile app for editing a headless-CMS website from your phone.',
		role: 'Landing page design for desktop and mobile.',
		problem: {
			text: 'Editors of headless-CMS websites are tied to a desktop studio for small changes. The page has to explain that and the fix quickly.',
		},
		decision: {
			text: 'One main action, joining the waitlist, with a separate demo request for agencies only.',
		},
		deliverables: [
			{ title: 'Desktop landing page', description: 'The full page designed for large screens.' },
			{ title: 'Mobile landing page', description: 'The same story laid out for phones.' },
		],
		result: {
			text: 'Quillo is a concept and has not launched, so there are no results to report yet.',
		},
		nextLine: 'Self-initiated concept · Landing page',
	},
	{
		slug: 'contractors-hub',
		title: 'Contractors Hub',
		label: 'Team project',
		summary: 'A product I worked on as part of a team.',
		role: 'Team project.',
		problem: { text: 'The story of this project is still being written.', pending: '[Add the challenge and what the product does]' },
		decision: { text: 'My part in the team belongs here.', pending: '[Add your exact role and the key design decision]' },
		deliverables: [{ title: 'Design contribution', description: 'To be described.' }],
		result: { text: 'No outcome to report yet.', pending: '[Add a verified outcome]' },
		nextLine: 'Team project',
	},
	{
		slug: 'ishasplace',
		title: 'Ishasplace',
		label: 'Spa & beauty',
		summary: 'A brand, an online shop, appointment booking and the dashboards behind them.',
		role: 'Branding (2021), then the full ecommerce and appointment-booking website and admin dashboards, designed and built in Code.',
		problem: {
			text: 'Ishasplace is a spa and beauty business. The project covered the brand, the ecommerce and appointment-booking website, and the admin dashboards.',
			pending: '[Add the original challenge]',
		},
		decision: decisionPlaceholder,
		deliverables: [
			{ title: 'Branding', description: 'Brand design for Ishasplace (2021).' },
			{ title: 'Ecommerce + booking website', description: 'An online shop with appointment booking, designed and built.' },
			{ title: 'Admin dashboards', description: 'The dashboards behind the shop and bookings.' },
		],
		result: {
			text: 'The delivered scope spans branding, an ecommerce and appointment-booking website, and its admin dashboards. No quantified performance outcome has been supplied.',
			pending: '[Add a verified outcome]',
			note: resultNote,
		},
		nextLine: 'Spa & beauty · Brand, ecommerce and appointment booking',
	},
	{
		slug: 'padel-peer',
		title: 'Padel Peer',
		label: 'Padel club business in Belgium',
		summary: 'A redesigned website and product interface, with implementation by the client’s team.',
		role: 'Website redesign and product design. The client’s team built it.',
		problem: {
			text: 'Padel Peer is a padel club business in Belgium. The project covered a website redesign and product design.',
			pending: '[Add the original challenge]',
		},
		decision: decisionPlaceholder,
		deliverables: [
			{ title: 'Website redesign', description: 'A redesigned website, implemented by the client’s team.' },
			{ title: 'Product design', description: 'The product interface, implemented by the client’s team.' },
		],
		result: {
			text: 'The delivered scope spans a website redesign and product design, built by the client’s team. No quantified performance outcome has been supplied.',
			pending: '[Add a verified outcome]',
			note: resultNote,
		},
		nextLine: 'Padel club business in Belgium · Website and product design',
	},
	{
		slug: 'reedo',
		title: 'Reedo',
		label: 'Digital payments',
		summary: 'A redesigned website and product interface, with implementation by the client’s team.',
		role: 'Website redesign and product design. The client’s team built it.',
		problem: {
			text: 'Reedo is a digital payments product. The project covered a website redesign and product design.',
			pending: '[Add the original challenge]',
		},
		decision: decisionPlaceholder,
		deliverables: [
			{ title: 'Website redesign', description: 'A redesigned website, implemented by the client’s team.' },
			{ title: 'Product design', description: 'The product interface, implemented by the client’s team.' },
		],
		result: {
			text: 'The delivered scope spans a website redesign and product design, built by the client’s team. No quantified performance outcome has been supplied.',
			pending: '[Add a verified outcome]',
			note: resultNote,
		},
		nextLine: 'Digital payments · Website and product design',
	},
];
