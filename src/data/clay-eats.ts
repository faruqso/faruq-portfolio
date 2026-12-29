/** What the Clay Eats case study shows. Pictures are in /public/images/work/clay-eats. */

/** Five screens on one route. `x` and `y` place each phone in a panel 1408 wide. */
export const steps = [
	{ name: 'Pick a kitchen', src: 'home-sm', x: 50, y: 92, alt: 'The home screen: a clay city from above, with the nearest kitchen marked' },
	{ name: 'Pick your food', src: 'menu', x: 318, y: 150, alt: 'The menu of Mama Put Kitchen over its building' },
	{ name: 'Check the order', src: 'checkout', x: 586, y: 92, alt: 'Checkout: address, delivery time, the order and the card' },
	{ name: 'See the whole route', src: 'placed', x: 854, y: 150, alt: '“Order placed”, with the route across the city' },
	{ name: 'Watch it cook', src: 'cooking', x: 1122, y: 92, alt: '“Chef is cooking”, with ten minutes left' },
];

export const stages = [
	{ name: 'Chef is cooking', left: '10 min', src: 'stage-1', alt: 'The kitchen from above, warm light in its windows' },
	{ name: 'Tunde has your order', left: '9 min', src: 'stage-2', alt: 'Tunde rides away from the kitchen with an orange box' },
	{ name: 'On the way', left: '6 min', src: 'stage-3', alt: 'The camera follows Tunde along the amber route' },
	{ name: 'Nearly there', left: '1 min', src: 'stage-4', alt: 'Tunde from behind, next to a green car' },
];

export const facts = ['Minutes left, in the biggest type.', 'The step you’re on is a wave that grows as he gets closer.', 'Who is coming, with a message and a call one tap away.'];

export const made = [
	{ name: 'Figma', text: 'I started from the screens. Claude Code read them through the Figma MCP.' },
	{ name: 'Blender', text: 'The city, the rider and the kitchen photos, made through Blender MCP.' },
	{ name: 'Android', text: 'Kotlin and Jetpack Compose for the screens, SceneView for the live 3D city.' },
];

export const numbers = [
	{ value: 16, suffix: '', label: 'screens in the final design' },
	{ value: 11, suffix: '', label: 'Lagos kitchens on the map' },
	{ value: 40, suffix: ' s', label: 'for one demo order, about' },
];
