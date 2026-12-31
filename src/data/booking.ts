/**
 * The book a call page (/book).
 * In calendar mode Cal.com decides which times are free: change working hours there, not here.
 * The weekly rule below is only the fallback. The three parts of the call are still a first draft.
 */
export const booking = {
	/**
	 * "calendar": real free times from Cal.com, one pick, booked at once.
	 * "request": visitors pick up to three times from the weekly rule below and Faruq confirms one by email.
	 * If Cal.com can't be reached, the page falls back to "request" by itself.
	 */
	mode: 'calendar' as 'calendar' | 'request',
	/** The public booking link is cal.com/{user}/{event}. */
	cal: { api: 'https://api.cal.com/v2', user: 'faruq-so', event: '30min' },
	host: 'Faruq',
	zone: 'Africa/Lagos',
	city: 'Lagos',
	/** 1 is Monday. */
	days: [1, 2, 3, 4, 5],
	from: 10,
	to: 18,
	minutes: 30,
	place: 'Google Meet',
	/** Hours before the first time that can be picked. */
	notice: 12,
	weeksAhead: 6,
	maxPicks: 3,
} as const;

/** How the 30 minutes are spent. The minutes add up to the length of the call. */
export const callParts = [
	{ minutes: 5, title: 'You show me', text: 'The product, the way a new person sees it.' },
	{
		minutes: 15,
		title: 'We find where people get lost',
		text: 'We go through it step by step. I ask what each part is for and what people expect to happen.',
	},
	{
		minutes: 10,
		title: 'You leave with a next step',
		text: 'What I would fix first, and whether I am the right person to fix it.',
	},
];

export const beforeWeTalk = [
	'Have your product open, or a link I can click.',
	'Think of the one screen people ask you about most.',
	'Bring anyone who decides with you.',
];

/** Shown before anyone searches the time zone list. */
export const commonZones: [zone: string, city: string][] = [
	['America/New_York', 'New York'],
	['Europe/London', 'London'],
	['Europe/Berlin', 'Berlin'],
	['Asia/Dubai', 'Dubai'],
	['America/Los_Angeles', 'San Francisco'],
	['America/Chicago', 'Chicago'],
	['Africa/Lagos', 'Lagos'],
	['Africa/Nairobi', 'Nairobi'],
	['Asia/Kolkata', 'Mumbai'],
	['Asia/Singapore', 'Singapore'],
	['Australia/Sydney', 'Sydney'],
];
