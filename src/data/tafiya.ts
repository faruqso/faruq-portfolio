/** What the Tafiya case study shows. Pictures are in /public/images/work/tafiya, one per language. */

export const languages = [
	{ code: 'en', name: 'English', colour: '#f6d8c2', line: 'Travel, enjoy and live a new and full life' },
	{ code: 'fr', name: 'Français', colour: '#fbdb9d', line: 'Voyagez, profitez et vivez une vie nouvelle et pleine' },
	{ code: 'de', name: 'Deutsch', colour: '#dbe1d2', line: 'Reisen, genießen und ein neues, erfülltes Leben' },
	{ code: 'ar', name: 'العربية', colour: '#e0d4d8', line: 'سافر و استمتع وعِش حياة جديدة ومليئة' },
];

/** What changes sides. Centre of each pin in the panel (1408 wide): where it starts in English, where it lands in Arabic. */
export const moves = [
	{ name: 'Logo and menu', from: [142, 125], to: [1219, 318], drawn: true },
	{ name: 'Headline and buttons', from: [85, 205], to: [1293, 511], drawn: true },
	{ name: 'Traveller', from: [560, 330], to: [640, 638] },
	{ name: 'Planes', from: [411, 243], to: [849, 635] },
];

/** Phones: the same things as pairs, English above and Arabic below. */
export const pairs = [
	{ name: 'Logo and menu', file: 'menu', w: 805, h: 118 },
	{ name: 'Buttons', file: 'buttons', w: 805, h: 140 },
	{ name: 'Traveller and planes', file: 'traveller', w: 805, h: 400 },
];
