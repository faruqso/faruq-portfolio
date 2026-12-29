/**
 * Every case study in one list. The covers, titles and lines here feed "More projects",
 * so a change shows up on every page that links to that project.
 */
import { links } from './home';

export type Study = {
	slug: string;
	href: string;
	title: string;
	/** "Kind · what it does", as on the Figma cards. */
	line: string;
	/** 730 × 480 cover in /public. */
	cover: string;
	/** Waiting for the client's OK: no links, cards or sitemap entry until this is removed. */
	held?: boolean;
};

const cover = (name: string) => `/images/work/covers/${name}.webp`;

export const studies: Study[] = [
	{
		slug: 'quillo',
		href: '/work/quillo',
		title: 'Quillo app',
		line: 'Mobile app · The CMS you run from your phone',
		cover: cover('quillo-app'),
	},
	{
		slug: 'quillo-website',
		href: '/work/quillo-website',
		title: 'Quillo website',
		line: 'Landing page · One page that sells the app',
		cover: cover('quillo-website'),
	},
	{
		slug: 'mightyocto',
		href: '/work/mightyocto',
		title: 'MightyOcto',
		line: 'Web app · Dashboard and approval workflow',
		cover: cover('mightyocto'),
		held: true,
	},
	{
		slug: 'clay-eats',
		href: '/work/clay-eats',
		title: 'Clay Eats',
		line: 'Android app · Watch your food arrive in 3D',
		cover: cover('clay-eats'),
	},
];

/** Case studies that already have a page in the new layout. Links only go to these. */
export const built = new Set(['quillo-website', 'quillo']);

/** `PUBLIC_SHOW_HELD=1 npm run build` makes a private preview that includes the held projects. */
export const showHeld = import.meta.env.PUBLIC_SHOW_HELD === '1';

/** The first two of `slugs` that may be shown. List a spare or two after the pair drawn in Figma. */
export function relatedStudies(slugs: string[]): Study[] {
	return slugs
		.map((slug) => studies.find((s) => s.slug === slug)!)
		.filter((s) => built.has(s.slug) && (showHeld || !s.held))
		.slice(0, 2);
}

export const allWork = { href: links.allWork, title: 'See all work', line: 'Every project, newest first →' };
