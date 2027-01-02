import { SOLUTIONS } from '../../data/solution.const';

/** Main navigation: the desktop topbar and the mobile bottom bar (room for five tabs). */
export const NAV_LINKS = [
	{ label: 'Services', path: '/services', icon: 'design_services' },
	{ label: 'Learning', path: '/learning', icon: 'school' },
	{ label: 'Tools', path: '/tools', icon: 'construction' },
	{ label: 'Work', path: '/work', icon: 'work' },
	{ label: 'Pricing', path: '/pricing', icon: 'sell' },
];

/** Pages that live under a menu item, keyed by the first URL segment. */
const SECTIONS: Record<string, string> = {
	...Object.fromEntries(SOLUTIONS.map((solution) => [solution.path, '/services'])),
	'/solutions': '/services',
	'/service': '/services',
	'/development': '/tools',
	'/startups': '/work',
	'/startup': '/work',
	'/partners': '/work',
	'/partner': '/work',
};

/** Path of the menu item to highlight for a URL. */
export const activeSection = (url: string) => {
	const segment = '/' + (url.split(/[?#]/)[0]!.split('/')[1] ?? '');
	return SECTIONS[segment] ?? segment;
};

/** Page name shown in the mobile topbar, keyed by the first URL segment. */
export const PAGE_NAMES: Record<string, string> = {
	'/': 'Web Art Work',
	...Object.fromEntries(NAV_LINKS.map((link) => [link.path, link.label])),
	...Object.fromEntries(SOLUTIONS.map((solution) => [solution.path, solution.title])),
	'/solutions': 'Solutions',
	'/partners': 'Partners',
	'/startups': 'Startups',
	'/development': 'Development',
	'/service': 'Services',
	'/partner': 'Partners',
	'/startup': 'Startups',
};
