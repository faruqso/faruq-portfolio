/** Card sizes and places on the Work and Lab pages, shared by the server render and the script. */

/** How many cards go in each row, for a number of projects. */
const rows: Record<number, number[]> = {
	1: [1],
	2: [2],
	3: [3],
	4: [2, 2],
	5: [2, 1, 2],
	6: [2, 2, 2],
	7: [2, 3, 2],
	8: [3, 2, 3],
	9: [2, 3, 2, 2],
	10: [2, 3, 2, 3],
	11: [3, 2, 3, 3],
	12: [2, 3, 2, 3, 2],
};

export type Size = { d: 'full' | 'wide' | 'narrow' | 'third'; m: 'big' | 'half' };

export function sizes(count: number): Size[] {
	const desktop: Size['d'][] = [];
	let wideFirst = true;
	for (const row of rows[count] ?? Array(Math.ceil(count / 3)).fill(3)) {
		if (row === 3) desktop.push('third', 'third', 'third');
		else if (row === 1) desktop.push('full');
		else {
			desktop.push(...(wideFirst ? (['wide', 'narrow'] as const) : (['narrow', 'wide'] as const)));
			wideFirst = !wideFirst;
		}
	}
	// Phones: one big card, then a pair, and again. A card left alone goes big.
	return Array.from({ length: count }, (_, i) => ({
		d: desktop[i],
		m: i % 3 === 0 || (i % 3 === 1 && i === count - 1) ? 'big' : 'half',
	}));
}

/** How the Lab's prints lie, copied from Figma (frames 360:4034 and 360:4959). Places are in all-work.css. */
export const prints = [
	{ turn: -2.5, phoneTurn: -2, phoneX: 0 },
	{ turn: 2.5, phoneTurn: 2.5, phoneX: 8 },
	{ turn: 2, phoneTurn: -2, phoneX: -8 },
	{ turn: -2, phoneTurn: 2, phoneX: 6 },
	{ turn: -2, phoneTurn: -2.5, phoneX: -6 },
	{ turn: 3, phoneTurn: 1.5, phoneX: 4 },
];

/** The middle of each print when the fan lands on the table, on a 1440 × 900 screen (frame 361:4493). */
export const landing = [
	{ x: 266, y: 688, turn: -9 },
	{ x: 486, y: 638, turn: -5 },
	{ x: 656, y: 688, turn: -2 },
	{ x: 866, y: 688, turn: 3 },
	{ x: 1026, y: 738, turn: 7 },
	{ x: 1206, y: 828, turn: 12 },
];
