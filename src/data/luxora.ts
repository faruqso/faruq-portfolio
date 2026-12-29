/** What the Luxora Hotel case study shows. Pictures are in /public/images/work/luxora-hotel. */

/** What makes it this hotel. `x` and `y` are where the pin sits on the picture, in percent. */
export const marks = [
	{ x: 51.6, y: 15, text: 'Dark central spine with the gold sign' },
	{ x: 59.1, y: 29.5, text: 'Balconies in the same rhythm on both wings' },
	{ x: 34.1, y: 50.4, text: 'Wide entrance canopy on pale columns' },
	{ x: 79.9, y: 68.4, text: 'Pool terrace with umbrellas and loungers' },
	{ x: 53.5, y: 79.5, text: 'Parking court with white bay lines' },
	{ x: 78.5, y: 78, text: 'Lit wall posts around the site' },
];

export const sides = ['Front', 'Right', 'Rear', 'Left'];

export const weather = [
	{ name: 'Sunny', bg: '#fff0c9' },
	{ name: 'Cloudy', bg: '#e8ecf1' },
	{ name: 'Rain', bg: '#d8e6f5' },
	{ name: 'Storm', bg: '#dcdaf0' },
	{ name: 'Fog', bg: '#eeeeea' },
];

export const rooms = [
	{ name: 'Bedroom', src: 'bedroom', alt: 'A bed under a warm lamp, with a balcony door beside it' },
	{ name: 'Living area', src: 'living', alt: 'A pale corner sofa and a round table' },
	{ name: 'Bathroom', src: 'bathroom', alt: 'A stone bathroom with two wall lights' },
	{ name: 'Balcony', src: 'balcony', alt: 'A chair and plants on the balcony' },
	{ name: 'View', src: 'view', alt: 'Palms, a pool and towers outside' },
];

export const options = [
	{
		name: 'Rate',
		choices: [
			{ name: 'Room only', text: 'The essentials', price: 'Included' },
			{ name: 'Flexible booking', text: 'Change your plans with more freedom', price: '+$30 a night', picked: true },
		],
	},
	{
		name: 'Meals',
		choices: [
			{ name: 'Half board', text: 'Breakfast and one daily meal', price: '+$48 each a night', picked: true },
			{ name: 'Full board', text: 'Breakfast, lunch and dinner', price: '+$74 each a night' },
		],
	},
	{ name: 'Transfer', choices: [{ name: 'Private sedan', text: 'Door to door, both ways', price: '+$95 each way', picked: true }] },
];

export const bill = [
	['Room, 3 nights', '$1,242'],
	['Flexible booking', '$90'],
	['Half board', '$288'],
	['Private sedan', '$190'],
	['Taxes', '$136'],
	['Fees', '$45'],
];
