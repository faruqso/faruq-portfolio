/** What the Quillo app case study shows. Pictures are in /public/images/work/quillo-app. */

export const people = [
	{ who: 'The café owner', what: 'Has a new menu', src: 'owner', w: 832, h: 1080, alt: 'A baker in an apron checking a phone between shelves of bread' },
	{ who: 'The agent', what: 'Has fresh listing photos', src: 'agent', w: 832, h: 1080, alt: 'A man outside a white house, taking a photo with his phone' },
	{ who: 'The marketer', what: 'Approves a post between meetings', src: 'marketer', w: 678, h: 880, alt: 'A woman at a desk, smiling at her phone' },
];

export const jobs: [string, string][] = [
	['Fix a word', 'Quick text edits'],
	['Add a photo', 'Straight from the camera'],
	['Approve a change', 'Or send it back'],
	['Pick a time', 'Publish now or later'],
	['Work offline', 'Drafts wait on the phone'],
];

export const desk: [string, string][] = [
	['Content types', 'Adding or changing fields'],
	['Big restructures', 'Moving pages around'],
	['Custom fields', 'Readable on the phone, not editable'],
];

/** What each kind of key can do: read, draft, publish. */
export const roles: { name: string; note: string; can: [boolean, boolean, boolean] }[] = [
	{ name: 'Editor', note: 'What most phones get', can: [true, true, true] },
	{ name: 'Contributor', note: 'When someone approves', can: [true, true, false] },
	{ name: 'Viewer', note: 'Look, don’t touch', can: [true, false, false] },
	{ name: 'Developer', note: 'More than a phone needs', can: [true, true, true] },
];

/** `y` is how far down each phone stands in the panel. */
export const loop = [
	{ step: 'Open your site', src: 'home', w: 600, h: 1301, y: 116, alt: 'The home screen: the site’s numbers, quick actions and an edit waiting for review' },
	{ step: 'Change a field', src: 'editor', w: 496, h: 1075, y: 84, alt: 'A menu item open in the editor, with its photo, title and price' },
	{ step: 'Snap the photo', src: 'camera', w: 560, h: 1214, y: 60, alt: 'The camera, pointed at a plate of pastries' },
	{ step: 'Pick a time', src: 'publish', w: 496, h: 1075, y: 84, alt: '“Ready to go live?” Publish now, or schedule for Friday at nine' },
	{ step: 'It’s live', src: 'live', w: 560, h: 1214, y: 116, alt: '“It’s live!” with a picture of the published page' },
];

export const rule = [
	{ title: '12 above the keyboard', text: 'The buttons always sit just above whatever is at the bottom: the keyboard, or the phone’s own safe area.' },
	{ title: '52 tall, every time', text: 'One button height across the app, so nothing feels harder to hit.' },
	{ title: 'The field stays in view', text: 'You can always see the words you’re changing.' },
];

export const moments = [
	{ title: 'The camera is off', text: 'One button turns it on.', src: 'camera-off', fill: '#dcebff', w: 600, h: 1301, alt: '“Quillo needs the camera to scan the QR code”, with an Allow camera button' },
	{ title: 'A photo is still going up', text: 'Publishing waits until it’s there.', src: 'uploading', fill: '#c8f25a', w: 600, h: 1301, alt: 'A photo at “Uploading… 72%” while the publish button waits' },
	{ title: 'You can draft but not publish', text: 'The screen says so in plain words.', src: 'cant', fill: '#ffe1d8', w: 680, h: 1474, alt: '“Can’t publish. This connection can only save drafts”' },
];

export const works: [string, string][] = [
	['Connect', 'Scan the code'],
	['Read', 'Every page and post'],
	['Edit and publish', 'Words and headings'],
	['Add a photo', 'Camera or library'],
];

export const next: [string, string][] = [
	['Formatted text', 'In testing now'],
	['Approvals', 'A second pair of eyes'],
	['Scheduling', 'Go live on Friday at 9'],
	['Offline drafts', 'For trains and dead zones'],
];
