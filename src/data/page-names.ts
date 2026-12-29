import { works } from './all-work';

/** The colour at the top of a page: the curve that brings the page in has the same one. */
type Top = 'white' | 'grey' | 'dark';

/**
 * For the page transition: what a page is called when it is slow to load, and its top colour. Projects use their card's name.
 * Addresses here have no slash at the end: scripts/move.ts takes it off before it looks a page up.
 */
export const pageNames: Record<string, [name: string, top: Top]> = {
	'/': ['Home', 'grey'],
	'/#about': ['About', 'white'],
	'/#work': ['Work', 'dark'],
	'/work': ['Work', 'dark'],
	'/lab': ['Lab', 'dark'],
	'/resume': ['Résumé', 'grey'],
	'/book': ['Book a call', 'grey'],
	'/sprint': ['Website sprint', 'grey'],
	'/audit': ['Free audit', 'grey'],
	'/checklist': ['Free checklist', 'grey'],
	...Object.fromEntries(works.map((work): [string, [string, Top]] => [work.href.replace(/\/$/, ''), [work.name, 'white']])),
};
