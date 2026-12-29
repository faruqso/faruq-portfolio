/**
 * Every project on the Work (/work) and Lab (/lab) pages. Newest first, by the month the work finished,
 * or started if it is still going. To move a project across: change its `kind`, move its page between
 * src/pages/work and src/pages/lab, and add a redirect in public/_redirects.
 */
export type Kind = 'work' | 'lab';
export type Show = 'everything' | 'apps' | 'websites' | '3d' | 'client' | 'own';

export type Work = {
	id: string;
	/** Real work, or an exploration for the Lab. */
	kind: Kind;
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
};

const work = (id: string, slug: string, rest: Omit<Work, 'id' | 'href' | 'cover'>): Work => ({
	id,
	href: `/${rest.kind}/${slug}`,
	cover: `/images/work/all/${id}`,
	...rest,
});

export const works: Work[] = [
	work('tape', 'tape', {
		kind: 'work',
		name: 'Tape',
		type: 'Android app',
		line: 'Catches a thought by voice, photo or text',
		date: 'Dec 2026',
		madeFor: 'For myself',
		shows: ['apps', 'own'],
	}),
	work('clay-eats', 'clay-eats', {
		kind: 'lab',
		name: 'Clay Eats',
		type: 'Android app',
		line: 'Watch your food cross a tiny clay city',
		short: 'Android app · A tiny clay city',
		date: 'Dec 2026',
		madeFor: 'Side project',
		shows: ['apps', '3d'],
	}),
	work('quillo-app', 'quillo', {
		kind: 'work',
		name: 'Quillo app',
		type: 'Mobile app',
		line: 'A CMS that fits in your pocket',
		date: 'Nov 2026',
		madeFor: 'My own startup',
		shows: ['apps', 'own'],
	}),
	work('quillo-website', 'quillo-website', {
		kind: 'work',
		name: 'Quillo website',
		type: 'Landing page',
		line: 'One page that sells the app',
		short: 'Landing page · Sells the app',
		date: 'Nov 2026',
		madeFor: 'My own startup',
		shows: ['websites', 'own'],
	}),
	work('luxora-hotel', 'luxora-hotel', {
		kind: 'lab',
		name: 'Luxora Hotel',
		type: '3D website',
		line: 'Pick your room on the building',
		short: '3D website · Pick your room',
		date: 'Aug 2026',
		madeFor: 'Side project',
		shows: ['websites', '3d'],
	}),
	work('plumbify', 'plumbify', {
		kind: 'lab',
		name: 'Plumbify',
		type: 'Website',
		line: 'One plumber, every job, no photoshoot',
		short: 'Website · One plumber',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites'],
	}),
	work('photora', 'photora', {
		kind: 'lab',
		name: 'Photora',
		type: 'Portfolio website',
		line: 'Portraits that spell the headline',
		short: 'Portfolio site · Faces as type',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites'],
	}),
	work('power-craft', 'power-craft', {
		kind: 'lab',
		name: 'Power Craft',
		type: '3D customiser',
		line: 'Design a power bank and order it',
		short: '3D customiser · Power banks',
		date: 'Jul 2026',
		madeFor: 'Side project',
		shows: ['websites', '3d'],
	}),
	work('kujera', 'kujera', {
		kind: 'lab',
		name: 'Kujera',
		type: 'Furniture shop',
		line: 'Products made to match',
		short: 'Shop · Made to match',
		date: 'Jun 2026',
		madeFor: 'Side project',
		shows: ['websites'],
	}),
	work('mightyocto-website', 'mightyocto-website', {
		kind: 'work',
		name: 'MightyOcto website',
		type: 'Website',
		line: 'One page to sell a tool still being built',
		short: 'Website · Sells a tool still being built',
		date: 'Oct 2025',
		madeFor: 'Client work',
		shows: ['websites', 'client'],
	}),
	work('mightyocto-app', 'mightyocto', {
		kind: 'work',
		name: 'MightyOcto app',
		type: 'Web app',
		line: 'Where documents get written and approved',
		short: 'Web app · Documents written and approved',
		date: 'Jul 2025',
		madeFor: 'Client work',
		shows: ['apps', 'client'],
	}),
];

export const only = (kind: Kind) => works.filter((w) => w.kind === kind);

const choices: Record<Kind, [Show, string][]> = {
	work: [
		['everything', 'everything'],
		['apps', 'apps'],
		['websites', 'websites'],
		['client', 'client work'],
		['own', 'my own products'],
	],
	lab: [
		['everything', 'everything'],
		['websites', 'websites'],
		['3d', '3D work'],
		['apps', 'apps'],
	],
};

/** The filter's choices with their counts. */
export const filters = (kind: Kind) =>
	choices[kind].map(([show, label]) => ({
		show,
		label,
		count: only(kind).filter((w) => show === 'everything' || w.shows.includes(show)).length,
	}));

/** The words on each page, and the words on the door that leads to it from the other page. */
export const rooms: Record<Kind, { name: string; description: string; intro: string; point: string; scroll: string; door: string; enter: string }> = {
	work: {
		name: 'Work',
		description: 'Client products and my own, newest first.',
		intro: 'Client products and my own, newest first.',
		point: 'Point at one and it gets its colour back.',
		scroll: 'Each one gets its colour as it reaches the middle of your screen.',
		door: 'Client products and my own, made for people to use.',
		enter: 'Back to Work',
	},
	lab: {
		name: 'Lab',
		description: 'Explorations. Things I make to try an idea, with no client behind them.',
		intro: 'Explorations, with no client behind them.',
		point: 'Point at one and it straightens up and gets its colour back.',
		scroll: 'Each one straightens up and gets its colour as it reaches the middle of your screen.',
		door: 'Explorations. Things I make to try an idea, with no client behind them.',
		enter: 'Open the Lab',
	},
};
