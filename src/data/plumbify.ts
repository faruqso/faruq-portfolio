/** What the Plumbify case study shows. Every picture of the plumber is AI-made. */

/** Twelve pictures from the site: scene-1 to scene-12. */
export const scenes = [
	'with his arms folded in a boiler room',
	'holding a tablet in a bathroom',
	'clearing a drain in a garden',
	'standing in a kitchen',
	'working on pipes behind a wall',
	'in a back garden with a drain camera',
	'in a living room',
	'fixing a dishwasher',
	'checking a drain outside',
	'under a kitchen sink',
	'fitting a kitchen tap',
	'reading a meter in a garden',
];

export const faces = [
	['boiler-room', 'Boiler room'],
	['back-garden', 'Back garden'],
	['kitchen', 'Kitchen'],
	['living-room', 'Living room'],
];

/** One page became 21: Home, then each group's own page and the pages under it. */
export const groups: [name: string, count: string, pages: number, colour: string][] = [
	['Services', '7 services', 7, '#3188ff'],
	['Projects', '4 projects', 4, '#191f33'],
	['Blog', '6 articles', 6, '#e6532d'],
];
