/** What the Power Craft case study shows. Prices and sizes are from the live site. */

export const layers = ['MagSafe back', 'Edge and ports', 'Body colour', 'Face and gloss', 'Ring and lights', 'Your name'];

/** Size in mAh, price, height of the front, and how far each of the five plates behind it moves. */
export const sizes: [mah: string, price: string, height: number, depth: number][] = [
	['5,000', '£14.50', 294, 13],
	['10,000', '£20.50', 320, 16],
	['20,000', '£27.50', 334, 19],
	['40,000', '£38.50', 360, 22],
	['60,000', '£49.50', 394, 26],
	['120,000', '£74.50', 427, 30],
];

/** The four finishes in the opening: place, width and tilt on desktop, then on phones. */
export const four = [
	{ finish: 'sand', name: 'Your café', at: '--x:99;--y:444;--w:300;--dx:455;--dy:-25;--tilt:-12deg;--mx:-203;--my:462.5;--mw:180;--mdx:300;--mdy:0' },
	{ finish: 'silver', name: 'Your school', at: '--x:361.5;--y:412.3;--w:330;--dx:177.5;--dy:0;--tilt:-5deg;--mx:-45;--my:444;--mw:198;--mdx:133;--mdy:0' },
	{ finish: 'blue', name: 'Your team', at: '--x:1010.5;--y:490.4;--w:310;--dx:-461.5;--dy:-60;--tilt:14deg;--mx:344;--my:490;--mw:186;--mdx:-250;--mdy:-30' },
	{ finish: 'graphite', name: 'Your brand', at: '--x:661;--y:403.2;--w:372;--dx:-143;--dy:0;--tilt:3deg;--mx:134;--my:437.4;--mw:223;--mdx:-58.5;--mdy:0' },
] as const;
