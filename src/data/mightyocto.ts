import type { IconName } from '../components/case/mightyocto/Icon.astro';

/** The eight parts of the app, in page order. The arms, the parts bar and the part headings all read this list. */
export const parts: { id: string; icon: IconName; name: string; short: string; tone: 'sky' | 'sun' | 'lilac' | 'rose' }[] = [
	{ id: 'dashboard', icon: 'dash', name: 'Dashboard', short: 'Dashboard', tone: 'sky' },
	{ id: 'projects', icon: 'proj', name: 'Projects and sub-projects', short: 'Projects', tone: 'sky' },
	{ id: 'editor', icon: 'doc', name: 'Document editor', short: 'Editor', tone: 'sun' },
	{ id: 'octo-ai', icon: 'octo', name: 'Octo AI', short: 'Octo AI', tone: 'lilac' },
	{ id: 'reasoning', icon: 'brain', name: 'Saved reasoning', short: 'Reasoning', tone: 'sun' },
	{ id: 'approvals', icon: 'appr', name: 'Approvals', short: 'Approvals', tone: 'rose' },
	{ id: 'inviting', icon: 'team', name: 'Inviting people', short: 'Inviting', tone: 'lilac' },
	{ id: 'settings', icon: 'menu', name: 'Settings', short: 'Settings', tone: 'sky' },
];
