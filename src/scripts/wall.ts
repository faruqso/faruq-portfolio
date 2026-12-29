/** Card sizes on the all work page, shared by the server render and the script (note 01). */

/** How many cards go in each row, for a number of projects. */
const rows: Record<number, number[]> = {
	1: [1],
	2: [2],
	3: [3],
	4: [2, 2],
	5: [2, 3],
	6: [2, 2, 2],
	7: [2, 3, 2],
	8: [3, 2, 3],
	9: [2, 3, 2, 2],
	10: [2, 3, 2, 3],
	11: [3, 2, 3, 3],
	12: [2, 3, 2, 3, 2],
};

export type Size = { d: 'wide' | 'narrow' | 'third'; m: 'big' | 'half' };

export function sizes(count: number): Size[] {
	const desktop: Size['d'][] = [];
	let wideFirst = true;
	for (const row of rows[count] ?? Array(Math.ceil(count / 3)).fill(3)) {
		if (row === 3) desktop.push('third', 'third', 'third');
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
