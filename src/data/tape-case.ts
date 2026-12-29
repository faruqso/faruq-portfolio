/** What the Tape case study shows. Screens are in /public/images/work/tape. */

export const reels = [
	{ when: '1 December', what: 'An empty tape', full: 0 },
	{ when: 'Halfway', what: 'Ideas from any day', full: 0.5 },
	{ when: '31 December', what: 'A full tape', full: 1 },
];

/** The first plan's 18 screens. The ones with a `now` moved into another screen or wait. */
export const screens: { name: string; now?: string }[] = [
	{ name: 'Welcome', now: 'Now the empty home screen' },
	{ name: 'How it works', now: 'Credit moved to Settings' },
	{ name: 'Permissions', now: 'Asked on the first tap to record' },
	{ name: 'Quick setup', now: 'Now in Settings' },
	{ name: 'Capture home' },
	{ name: 'Recording' },
	{ name: 'Photo' },
	{ name: 'The note' },
	{ name: 'Saved' },
	{ name: 'Share into Tape' },
	{ name: 'Month list' },
	{ name: 'Note detail', now: 'Same page as the note' },
	{ name: 'Search', now: 'Later' },
	{ name: 'Past months', now: 'Now a shelf of tapes' },
	{ name: 'Plan my month' },
	{ name: 'Sent' },
	{ name: 'Settings' },
	{ name: 'Sorting prompt', now: 'Now a sheet inside Plan' },
];

export const looks = [
	{ name: 'Modern reel', text: 'Clean, but plain.', src: 'look-reel', bg: '#dfe3e9', ink: '#4f5d75', alt: 'A pale home screen with a big plastic reel around a red record button' },
	{ name: 'Full cassette deck', text: 'All the charm, and too many parts.', src: 'look-deck', bg: '#c9d8ec', ink: '#3d5474', alt: 'A home screen drawn as a real cassette deck, with a needle, a counter and big keys' },
	{ name: 'Paper journal', text: 'Calm, but recording felt less special in it.', src: 'look-paper', bg: '#efe6d2', ink: '#665b42', alt: 'A home screen like a ruled notebook, with a taped photo and handwriting' },
];

export const pieces = [
	{ name: 'From the modern reel', text: 'The big reel is the record button.' },
	{ name: 'From the cassette deck', text: 'The label, the idea counter and the chunky keys.' },
	{ name: 'From the paper journal', text: 'Ruled pages, taped photos and handwriting.' },
];

export const waysIn = [
	['Tap the reel', 'Recording starts at once'],
	['Tap Photo', 'The camera opens'],
	['Tap Type', 'A blank page, keyboard up'],
	['Share from another app', 'The link is already in the note'],
	['Open an old note', 'Same page, keep adding'],
];

export const waysOut = [
	['Done, or Stop', 'Kept, and the count goes up'],
	['Leave halfway', 'Kept exactly as it was'],
	['Delete', 'Gone, with seconds to undo'],
	['Close an empty page', 'Nothing saved or counted'],
];

export const planning = [
	{ name: 'Start from a week', text: 'Tobi’s week is the starting point.', src: 'plan', alt: 'Plan January: five posting days, each with its own type, and 31 ideas from December' },
	{ name: 'Make each day mine', text: 'Pick what goes out, or nothing.', src: 'plan-day', alt: 'A sheet that asks what goes out on Mondays' },
	{ name: 'Send it with one rule', text: '“Sort them, don’t write them.”', src: 'plan-prompt', alt: 'The sorting prompt, ready to edit before it goes to an AI tool' },
];

/** Three moments of live words, each six to eight seconds behind. */
export const updates = ['The answer was one button.', 'They had three, and none of them said pay.', 'We cut it to one and called it Pay now.'];

/** The words on the live screen, line by line. The last four arrive as you watch. */
export const said = ['finishes their checkout. The', 'answer was one button.', 'They had three, and none of', 'them said pay. We cut it to', 'one and called it Pay now.', 'That was'];

export const ten = [
	{ n: '05', name: 'Capture home', src: 'home', alt: 'December’s label over the reel, with Photo and Type under it' },
	{ n: '06', name: 'Recording', src: 'recording', alt: 'A red screen: the reel turns and the clock reads 42 seconds' },
	{ n: '07', name: 'Photo', src: 'photo', alt: 'The camera over a notebook of sketches' },
	{ n: '08', name: 'The note', src: 'note', alt: 'One page with typed words, a voice clip and a taped photo' },
	{ n: '09', name: 'Saved', src: 'saved', alt: 'The home screen after a recording: “Saved. Writing out your words”' },
	{ n: '10', name: 'Share into Tape', src: 'share', alt: 'A LinkedIn post shared into December, with my own take under it' },
	{ n: '11', name: 'Month list', src: 'month', alt: 'December’s calendar over the list of notes' },
	{ n: '15', name: 'Plan my month', src: 'plan', alt: 'Posting days for January and the ideas to sort' },
	{ n: '16', name: 'Sent', src: 'sent', alt: '“Your notes are copied”, with three next steps' },
	{ n: '17', name: 'Settings', src: 'settings', alt: 'Settings: the reminder, the language and a copy of everything' },
];

export const tested = ['Recording a thought', 'Writing out the words', 'Sharing a link in', 'Copying the month out', 'Dark mode'];
export const toTest = ['The reminder on the 1st', 'The unfolded screen', 'Sending a real month to an AI tool'];
