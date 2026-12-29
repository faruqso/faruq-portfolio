/** What the MightyOcto website case study shows. Pictures are in /public/images/work/mightyocto-website. */

export const site = 'https://mightyocto.ai';

/** The page itself, in slices from top to bottom. `h` is the slice's height at 1240 wide. */
export const sections = [
	{ ask: 'What is it, and what do I get?', text: 'The brand’s tagline and the free year share one headline, with the app right under it.', h: 958, alt: 'The top of the page: “Build Brilliance Into Every Workflow, Free for the First 100 Pioneers!” over a dark sea, with the app under it' },
	{ ask: 'Do they know what my week is like?', text: 'Three problems, each one something a team has already said out loud.', h: 680, alt: '“When Documentation Chaos Strikes, Teams Suffer in Silence”, with three problems under it' },
	{ ask: 'What would change for us?', text: 'Before and with, side by side, so you can tick off your own.', h: 748, alt: '“Transform chaos into clarity”: a list of before and with MightyOcto, and the octopus beside it' },
	{ ask: 'How does it do that?', text: 'Four features, each with its own pair of colours.', h: 1740, alt: '“Documentation That Works For You, Not Against You”: four features, one under the other' },
	{ ask: 'Why should I do it now?', text: 'The first 100 people get a year free.', h: 752, alt: '“Be among the first to experience AI that writes with you, not for you”: the offer, with stickers around it' },
	{ ask: 'Who else uses it?', text: 'Nobody yet. The page says so, and smiles.', h: 400, alt: '“Trusted by us first”' },
	{ ask: 'What’s the catch?', text: 'Six straight answers, from security to how pioneers are picked.', h: 808, alt: 'Frequently asked questions, six of them' },
	{ ask: 'Where do I sign up?', text: 'Two fields and one button.', h: 1000, alt: '“Turn Documentation Chaos Into Clarity”: a form with a name, an email and one button' },
];

export const problems = [
	{ problem: 'Secrets Leak Accidentally. Sensitive info shared with wrong people because you can only control whole documents, not sections.', answer: 'Section-level security. Share right info with right people, always.' },
	{ problem: 'Knowledge Walks Out The Door. When your star developer leaves, their expertise vanishes.', answer: 'AI knowledge preservation. Capture expertise before it walks away.' },
	{ problem: 'Approval Hell Never Ends. Documents disappear into approval black holes. Nobody knows who’s supposed to review what.', answer: 'Smart approval workflows. Never lose track of who approves what.' },
];

export const rounds = [
	{ name: 'Round one', text: 'White first, with the octopus beside the words.', src: 'round-1', w: 832, h: 642, alt: 'A white page with the grey octopus on the right of the headline' },
	{ name: 'Round two', text: 'The words get sharper, and a little green comes in.', src: 'round-2', w: 832, h: 642, alt: 'The same layout with a longer headline and a pale green background' },
	{ name: 'Round three', text: 'The sea goes dark. The octopus moves down the page and the app takes its place.', src: 'page-sm', w: 860, h: 664, alt: 'A dark page with the headline in the middle and the app under it' },
];

export const features = [
	{ name: 'AI documentation co-pilot', deep: '#00b8d4', pale: '#a8edff' },
	{ name: 'Section-level security', deep: '#5e5790', pale: '#cfc7ff' },
	{ name: 'Smart approval workflows', deep: '#705d12', pale: '#ffe8a0' },
	{ name: 'Living project hierarchy', deep: '#79555a', pale: '#f9c9cf' },
];

/**
 * The buttons on the page, placed as in Figma: [x, y, width, height] in a panel 1408 wide on desktop and
 * 374 wide on phones. `at` is how far along the dashed line each one sits, desktop then phone.
 */
export const buttons = [
	{ src: 'nav', size: [358, 80], says: 'Claim My Free Year', desk: [150, 48, 215, 48], phone: [24, 32, 179, 40], at: [0, 0] },
	{ src: 'start', size: [448, 80], says: 'Start Free (1-Year Trial)', desk: [560, 52, 269, 48], phone: [120, 100, 224, 40], at: [0.087, 0.131] },
	{ src: 'demo', size: [306, 80], says: 'Watch Demo', desk: [960, 100, 184, 48], phone: [56, 168, 153, 40], at: [0.22, 0.278] },
	{ src: 'partner', size: [458, 80], says: 'Get your AI writing partner', desk: [820, 196, 275, 48], phone: [116, 236, 229, 40], at: [0.277, 0.422] },
	{ src: 'secure', size: [462, 80], says: 'Secure your sensitive docs', desk: [330, 214, 277, 48], phone: [28, 304, 231, 40], at: [0.405, 0.555] },
	{ src: 'empire', size: [490, 80], says: 'Build your knowledge empire', desk: [420, 318, 294, 48], phone: [100, 372, 245, 40], at: [0.545, 0.682] },
	{ src: 'claim', size: [404, 80], says: 'Claim My Pioneer Spot', desk: [960, 352, 242, 48], phone: [44, 440, 202, 40], at: [0.736, 0.806] },
	{ src: 'join', size: [884, 106], says: 'Join us and become one of our first success stories!', desk: [400, 428, 530, 64], phone: [16, 508, 342, 41], at: [0.817, 0.903] },
];

/** Left and width of each bar, out of 1408 on desktop and 374 on phones. */
export const months = [
	{ name: 'May', short: 'May', x: 64, mx: 20 },
	{ name: 'June', short: 'Jun', x: 279, mx: 76 },
	{ name: 'July', short: 'Jul', x: 488, mx: 131 },
	{ name: 'August', short: 'Aug', x: 703, mx: 187 },
	{ name: 'September', short: 'Sep', x: 919, mx: 243 },
	{ name: 'October', short: 'Oct', x: 1127, mx: 298 },
];
export const bars = [
	{ name: 'Design in Figma', when: 'mid May to the end of June', x: 127, w: 361, mx: 36, mw: 94, fill: 'linear-gradient(90deg, rgb(0 184 212 / 0), #00b8d4 30%)', ink: '#fff' },
	{ name: 'Build in Framer', when: 'mid June to late August', x: 363, w: 521, mx: 98, mw: 136, fill: '#a8edff', ink: 'var(--ink)' },
	{ name: 'Improvements', when: 'late August to early October', x: 884, w: 271, mx: 234, mw: 71, fill: '#cfc7ff', ink: 'var(--ink)' },
];
export const dates = [
	{ day: '24 May', what: 'New words come in', x: 217, dot: '#00b8d4', after: 0 },
	{ day: '19 June', what: 'First tests of the form', x: 398, dot: '#a8edff', after: 1 },
	{ day: '27 August', what: 'Build approved', x: 877, dot: '#a8edff', after: 1 },
	{ day: '5 October', what: 'Improvements approved', x: 1148, dot: '#cfc7ff', after: 2 },
];
