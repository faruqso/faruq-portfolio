import { works } from './all-work';

/** What the page transition calls a page when it is slow to load. Projects use their card's name. */
export const pageNames: Record<string, string> = {
	'/': 'Home',
	'/work': 'Work',
	'/lab': 'Lab',
	'/resume': 'Résumé',
	'/book': 'Book a call',
	'/sprint': 'Website sprint',
	'/audit': 'Free audit',
	'/checklist': 'Free checklist',
	...Object.fromEntries(works.map((work) => [work.href, work.name])),
};
