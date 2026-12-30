import { works } from './all-work';

/** The colour at the top of a page: the curve that brings the page in has the same one. */
type Top = 'white' | 'grey' | 'dark';

/**
 * For the page transition: each page's top colour.
 * Addresses here have no slash at the end: scripts/move.ts takes it off before it looks a page up.
 */
export const pageTops: Record<string, Top> = {
	'/': 'grey',
	'/#about': 'white',
	'/#work': 'dark',
	'/work': 'dark',
	'/lab': 'dark',
	'/resume': 'grey',
	'/book': 'grey',
	'/sprint': 'grey',
	'/audit': 'grey',
	'/checklist': 'grey',
	...Object.fromEntries(works.map((work): [string, Top] => [work.href.replace(/\/$/, ''), 'white'])),
};
