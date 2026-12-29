/**
 * Every case study in one list. The covers, titles and lines here feed "More projects",
 * so a change shows up on every page that links to that project.
 */
import { works } from './all-work';
import { links } from './home';

export type Study = {
	slug: string;
	href: string;
	title: string;
	/** "Kind · what it does", as on the Figma cards. */
	line: string;
	/** 730 × 480 cover in /public. */
	cover: string;
};

const cover = (name: string) => `/images/work/covers/${name}.webp`;

/** /work/… or /lab/…, whichever page the project is on. */
const hrefOf = (slug: string) => works.find((w) => w.href.endsWith(`/${slug}/`))!.href;

export const studies: Study[] = [
	{
		slug: 'quillo',
		href: hrefOf('quillo'),
		title: 'Quillo app',
		line: 'Mobile app · The CMS you run from your phone',
		cover: cover('quillo-app'),
	},
	{
		slug: 'quillo-website',
		href: hrefOf('quillo-website'),
		title: 'Quillo website',
		line: 'Landing page · One page that sells the app',
		cover: cover('quillo-website'),
	},
	{
		slug: 'mightyocto',
		href: hrefOf('mightyocto'),
		title: 'MightyOcto',
		line: 'Web app · Dashboard and approval workflow',
		cover: cover('mightyocto'),
	},
	{
		slug: 'mightyocto-website',
		href: hrefOf('mightyocto-website'),
		title: 'MightyOcto website',
		line: 'Website · One page to sell a tool still being built',
		cover: '/images/work/all/mightyocto-website-720.webp',
	},
	{
		slug: 'clay-eats',
		href: hrefOf('clay-eats'),
		title: 'Clay Eats',
		line: 'Android app · Watch your food arrive in 3D',
		cover: cover('clay-eats'),
	},
	{
		slug: 'tape',
		href: hrefOf('tape'),
		title: 'Tape',
		line: 'Android app · Save a thought by voice, photo or text',
		cover: '/images/work/all/tape-720.webp',
	},
	...(
		[
			['luxora-hotel', 'Luxora Hotel', '3D booking · Pick your room on the building'],
			['photora', 'Photora', 'Portfolio website · Portraits that spell the headline'],
			['power-craft', 'Power Craft', '3D customiser · Design a power bank and order it'],
			['plumbify', 'Plumbify', 'Website · One plumber, every job, no photoshoot'],
			['kujera', 'Kujera', 'Furniture shop · Products made to match'],
		] as const
	).map(([slug, title, line]) => ({ slug, href: hrefOf(slug), title, line, cover: `/images/work/all/${slug}-720.webp` })),
];

/** The first two of `slugs`. */
export function relatedStudies(slugs: string[]): Study[] {
	return slugs.slice(0, 2).map((slug) => studies.find((s) => s.slug === slug)!);
}

export const allWork = { href: links.allWork, title: 'See all work', line: 'Client products and my own →' };
