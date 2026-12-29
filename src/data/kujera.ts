/** What the Kujera case study shows. Pictures are in /public/images/work/kujera. */

/** Price labels on the room: label and dot on desktop (panel 1408 wide), then the label on phones (374), if it shows there. */
export const labels = [
	{ name: 'Mushroom Table Lamp', price: '$149', x: 911, y: 464, dot: [1161, 560] },
	{ name: 'Eucalyptus Vase', price: '$89', x: 701, y: 690, dot: [641, 760], mx: 150, my: 520 },
	{ name: 'Round Ottoman Pouf', price: '$199', x: 1060, y: 960, dot: [1210, 900] },
	{ name: 'Marble Coffee Table', price: '$499', x: 140, y: 875, dot: [470, 835], mx: 24, my: 770 },
];

/** Four chairs that don't belong together. Numbers inside a frame are parts of 202 by 259. */
export const mixed = [
	{ src: 'stellar', bg: 'linear-gradient(90deg, #c9dbe6, #fff)', x: 38, y: 46, w: 109, shade: [72, 206, 111], drop: 70, mdrop: 0, tilt: -5 },
	{ src: 'galactic', bg: 'linear-gradient(#f0d9a8, #f7e9c8)', x: 42, y: 25, w: 163, shade: [5, 233, 167], drop: 110, mdrop: 16, tilt: 7, flip: true },
	{ src: 'nebula', bg: 'linear-gradient(#d9c3cf, #efe2e8)', x: 86, y: 139, w: 75, shade: [49, 241, 76], drop: 60, mdrop: 0, tilt: -8, flip: true },
	{ src: 'stellar', bg: '#33383d', x: 32, y: 20, w: 138, shade: [32, 224, 141], drop: 100, mdrop: 16, tilt: 4, flip: true },
];

export const products = [
	'Cloud Bed',
	'Nest Bed',
	'Haven Bed',
	'Serenity Bed',
	'Velvet Tub Chair',
	'Marble Coffee Table',
	'Round Ottoman Pouf',
	'Fluted Coffee Table',
	'Mushroom Table Lamp',
	'Eucalyptus Vase',
	'Potted Olive Tree',
	'Velvet Throw Pillow',
];

/** The two files that make it another shop. A colour gets a dot. */
export const tokens = [
	['--color-brand', '#cda200'],
	['--color-text', '#1a1a1a'],
	['--color-surface', '#ffffff'],
	['fonts, spacing', 'one place'],
	['shadows', 'one place'],
];

export const settings = [
	['brandName', '"kujera"'],
	['navLinks', 'Shop, About Us'],
	['currency', 'USD, $'],
	['footer, SEO', 'one place'],
];

export const file = (name: string) => `/images/work/kujera/${name.toLowerCase().replaceAll(' ', '-')}.webp`;
