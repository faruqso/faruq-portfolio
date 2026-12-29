/**
 * The all work page (/work). Newest first, by the month the work finished, or started if it is still going.
 * Contractors Hub joins this list when its case study is ready.
 */
import { built, showHeld } from './studies';

export type Show = 'everything' | 'apps' | 'websites' | '3d' | 'client' | 'side';

export type Work = {
	id: string;
	name: string;
	/** Kind of work, as the list and small phone cards show it. */
	type: string;
	/** What it does, after the kind. */
	line: string;
	/** Shorter pair for the big cards on phones, where the full line would wrap. */
	short?: string;
	date: string;
	madeFor: string;
	shows: Exclude<Show, 'everything'>[];
	href: string;
	/** Cover file without its width. The subject sits in the middle 840 of 1400. */
	cover: string;
	/** Waiting for the client's OK. */
	held?: boolean;
};

const work = (id: string, slug: string, rest: Omit<Work, 'id' | 'href' | 'cover'>): Work => ({
	id,
	href: `/work/${slug}`,
	cover: `/images/${rest.held ? 'held' : 'work/all'}/${id}`,
	...rest,
});

const all: Work[] = [
	work('tape', 'tape', {
		name: 'Tape',
		type: 'Android app',
		line: 'Catches a thought by voice, photo or text',
		date: 'Dec 2026',
		madeFor: 'For myself',
		shows: ['apps'],
	}),
	work('clay-eats', 'clay-eats', {
		name: 'Clay Eats',
		type: 'Android app',
		line: 'Watch your food cross a tiny clay city',
		date: 'Dec 2026',
		madeFor: 'Side project',
		shows: ['apps', '3d', 'side'],
	}),
	work('quillo-app', 'quillo', {
		name: 'Quillo app',
		type: 'Mobile app',
		line: 'A CMS that fits in your pocket',
		date: 'Nov 2026',
		madeFor: 'My own startup',
		shows: ['apps'],
	}),
	work('quillo-website', 'quillo-website', {
		name: 'Quillo website',
		type: 'Landing page',
		line: 'One page that sells the app',
		short: 'Landing page · Sells the app',
		date: 'Nov 2026',
		madeFor: 'My own startup',
		shows: ['websites'],
	}),
	work('luxora-hotel', 'luxora-hotel', {
		name: 'Luxora Hotel',
		type: '3D website',
		line: 'Pick your room on the building',
		date: 'Aug 2026',
		madeFor: 'Side project',
		shows: ['websites', '3d', 'side'],
	}),
	work('plumbify', 'plumbify', {
		name: 'Plumbify',
		type: 'Website',
		line: 'One plumber, every job, no photoshoot',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites', 'side'],
	}),
	work('photora', 'photora', {
		name: 'Photora',
		type: 'Portfolio website',
		line: 'Portraits that spell the headline',
		short: 'Portfolio site · Faces as type',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites', 'side'],
	}),
	work('power-craft', 'power-craft', {
		name: 'Power Craft',
		type: '3D customiser',
		line: 'Design a power bank and order it',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites', '3d', 'side'],
	}),
	work('kujera', 'kujera', {
		name: 'Kujera',
		type: 'Furniture shop',
		line: 'Products made to match',
		date: 'Jun 2026',
		madeFor: 'Side project',
		shows: ['websites', 'side'],
	}),
	work('tafiya', 'tafiya', {
		name: 'Tafiya',
		type: 'Travel website',
		line: 'Four languages, two directions',
		short: 'Travel site · Four languages',
		date: 'Jun 2026',
		madeFor: 'Side project',
		shows: ['websites', 'side'],
	}),
	work('mightyocto-website', 'mightyocto-website', {
		name: 'MightyOcto website',
		type: 'Website',
		line: 'One page to sell a tool still being built',
		date: 'Oct 2025',
		madeFor: 'Client work',
		shows: ['websites', 'client'],
		held: true,
	}),
	work('mightyocto-app', 'mightyocto', {
		name: 'MightyOcto app',
		type: 'Web app',
		line: 'Where documents get written and approved',
		date: 'Jul 2025',
		madeFor: 'Client work',
		shows: ['apps', 'client'],
		held: true,
	}),
];

export const works = all.filter((w) => showHeld || !w.held);

/** Work without a finished page still shows, but isn't a link yet. */
export const hasPage = (w: Work) => built.has(w.href.slice('/work/'.length));

const choices: { show: Show; label: string }[] = [
	{ show: 'everything', label: 'everything' },
	{ show: 'apps', label: 'apps' },
	{ show: 'websites', label: 'websites' },
	{ show: '3d', label: '3D work' },
	{ show: 'client', label: 'client work' },
	{ show: 'side', label: 'side projects' },
];

/** The filter's choices with their counts. A choice that would show nothing is left out. */
export const filters = choices
	.map((c) => ({
		...c,
		count: works.filter((w) => c.show === 'everything' || w.shows.includes(c.show)).length,
	}))
	.filter((c) => c.count > 0);

export const intro = works.some((w) => w.madeFor === 'Client work')
	? 'Client products, my own startup and side projects, newest first.'
	: 'My own startup, personal apps and side projects, newest first.';
