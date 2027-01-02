/** Learning and tools: landing sections and their own pages. */
export const AREAS = [
	{
		id: 'teaching',
		path: '/learning',
		seoTitle: 'Learning with Web Art Work and EduDB',
		pill: 'Learning',
		title: 'We teach with AI, and not only IT',
		text: 'Through EduDB we help people learn school subjects, languages, professions and skills, with AI as part of how we teach.',
		cta: 'Explore EduDB',
		href: 'https://edudb.webart.work',
		sections: [
			{
				id: 'what',
				title: 'What is EduDB',
				text: 'EduDB is our learning platform. Every subject has its own app, and they all lead to one profile: your points, your place in the rankings and the path from a lesson to a real job. The apps follow the Ukrainian school programme and the national exam, and speak Ukrainian and English.',
				blocks: [],
			},
			{
				id: 'how',
				title: 'How you learn',
				text: '',
				blocks: [
					{
						icon: 'menu_book',
						title: 'Read the theory',
						text: 'A short version gives one idea in a few minutes. The full version goes deeper.',
					},
					{
						icon: 'fitness_center',
						title: 'Practise at your level',
						text: 'Questions are picked to match your rating, and every answer moves it.',
					},
					{
						icon: 'replay',
						title: 'Return to mistakes',
						text: 'Missed questions come back later, until you answer them correctly.',
					},
					{
						icon: 'trophy',
						title: 'See your progress',
						text: 'Rankings, ranks and time races show how far you have come.',
					},
				],
			},
			{
				id: 'who',
				title: 'Who it is for',
				text: '',
				blocks: [
					{
						icon: 'backpack',
						title: 'Students',
						text: 'Study school subjects, prepare for the exam or pick up a new skill.',
					},
					{
						icon: 'co_present',
						title: 'Teachers',
						text: 'Have a public profile by subject and city, and offer group classes.',
					},
					{
						icon: 'account_balance',
						title: 'Schools and universities',
						text: 'Appear in rankings that people use to choose where to study.',
					},
					{
						icon: 'storefront',
						title: 'Businesses',
						text: 'Show which roles you need, what to learn for them and which jobs are open.',
					},
				],
			},
		],
		items: [
			{
				icon: 'school',
				title: 'School and exams',
				link: 'https://edudb.webart.work/apps',
				text: 'Maths, sciences and history, with practice for the national exam.',
			},
			{
				icon: 'translate',
				title: 'Languages',
				link: 'https://edudb.webart.work/apps',
				text: 'English, German, French, Spanish, Polish and Ukrainian.',
			},
			{
				icon: 'emoji_objects',
				title: 'Professions and skills',
				link: 'https://edudb.webart.work/businesses',
				text: 'IT, business, chess, music and more, connected to real jobs.',
			},
		],
	},
	{
		id: 'tools',
		path: '/tools',
		seoTitle: 'IT Tools by Web Art Work',
		pill: 'IT Tools',
		title: 'Tools for every IT profession',
		text: 'We build our own tools and use them in our work. wawCode, our AI agent, is meant for every IT profession, not only developers.',
		cta: 'Try wawCode',
		href: 'https://code.webart.work',
		sections: [
			{
				id: 'what',
				title: 'What is wawCode',
				text: 'wawCode is an AI agent that works inside the real files of an IT product. It reads the project, answers questions about it, makes changes and runs commands. It knows our frameworks, and it can work through your Claude, Codex or Grok subscription or on a free local model. It is young and we improve it every week.',
				blocks: [],
			},
			{
				id: 'how',
				title: 'How it works',
				text: '',
				blocks: [
					{
						icon: 'devices',
						title: 'Connect a computer',
						text: 'Your own computer or a server runs the agent. It works where your project is.',
					},
					{
						icon: 'folder_open',
						title: 'Choose a project',
						text: 'A project holds its repositories, so the agent knows where to look.',
					},
					{
						icon: 'chat',
						title: 'Ask in plain words',
						text: 'From the desktop app, the browser or your phone, for example: add a privacy page.',
					},
					{
						icon: 'verified_user',
						title: 'Approve the changes',
						text: 'Changes wait for you, unless you choose to let the agent work on its own.',
					},
				],
			},
			{
				id: 'who',
				title: 'Who it helps',
				text: 'Not only developers: everyone who works on an IT product.',
				blocks: [
					{
						icon: 'code',
						title: 'Developers',
						text: 'Build features, fix bugs and get a code review before merging.',
					},
					{
						icon: 'bug_report',
						title: 'Testers',
						text: 'Find where a bug comes from, describe it clearly and add tests.',
					},
					{
						icon: 'palette',
						title: 'Designers and content people',
						text: 'Change texts, translations and styles without hunting through files.',
					},
					{
						icon: 'assignment',
						title: 'Managers and product owners',
						text: 'Ask what the product does today and what a change would involve.',
					},
					{
						icon: 'dns',
						title: 'DevOps and support',
						text: 'Check a failing build, read logs and keep servers in order.',
					},
				],
			},
		],
		items: [
			{
				icon: 'smart_toy',
				title: 'wawCode',
				link: 'https://code.webart.work',
				text: 'An AI agent that works in your project on your own computer and asks before it changes anything.',
			},
			{
				icon: 'widgets',
				title: 'Frameworks and packages',
				link: 'https://github.com/WebArtWork',
				text: 'Open-source building blocks for Angular, Vue, React and Node.js.',
			},
			{
				icon: 'view_in_ar',
				title: 'Unity 3D engine',
				link: '/unity',
				text: 'Our base for games, 3D worlds and interactive learning.',
			},
		],
	},
];
