import { Company } from './company.interface';

export const EMPTY_COMPANY: Company = {
	_id: '',
	name: '',
	title: '',
	description: '',
	image: '',
};

export const COMPANY_FALLBACK: Company = {
	_id: '',
	name: 'Web Art Work',
	title: 'Digital Solutions',
	description:
		"Freelance community based in Ukraine with over 10 years in web, mobile and desktop app development.",
	image: 'https://webart.work/seo/home.jpg',
};

export const HOME_META = {
	title: 'Web Art Work: Web, Mobile & Desktop App Development in Ukraine',
	titleSuffix: '',
	description:
		'Ukrainian freelance community building websites, web, mobile and desktop apps for clients and our own startups. 10+ years and a free consultation.',
};
