import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { ceoGuard } from './guards/ceo.guard';

export const routes: Routes = [
	{
		path: '',
		loadComponent: () =>
			import('./pages/landing/landing.component').then((m) => m.LandingComponent),
	},
	{
		path: 'learning',
		data: { area: 'teaching' },
		loadComponent: () => import('./pages/area/area.component').then((m) => m.AreaComponent),
	},
	{
		path: 'tools',
		data: { area: 'tools' },
		loadComponent: () => import('./pages/area/area.component').then((m) => m.AreaComponent),
	},
	{
		path: 'work',
		loadComponent: () =>
			import('./pages/work/work.component').then((m) => m.WorkComponent),
	},
	{
		path: 'services',
		loadComponent: () =>
			import('./pages/services/services.component').then((m) => m.ServicesComponent),
	},
	{
		path: 'solutions',
		loadComponent: () =>
			import('./pages/solutions/solutions.component').then((m) => m.SolutionsComponent),
	},
	{
		path: 'partners',
		loadComponent: () =>
			import('./pages/partners/partners.component').then((m) => m.PartnersComponent),
	},
	{
		path: 'service/:id',
		loadComponent: () =>
			import('./pages/service/service.component').then((m) => m.ServiceComponent),
	},
	{
		path: 'intern/:id',
		loadComponent: () =>
			import('./pages/intern/intern.component').then((m) => m.InternComponent),
	},
	{
		path: 'partner/:id',
		loadComponent: () =>
			import('./pages/partner/partner.component').then((m) => m.PartnerComponent),
	},
	{
		path: 'startups',
		loadComponent: () =>
			import('./pages/startups/startups.component').then((m) => m.StartupsComponent),
	},
	{
		path: 'startup/:id',
		loadComponent: () =>
			import('./pages/startup/startup.component').then((m) => m.StartupComponent),
	},
	{
		path: 'pricing',
		loadComponent: () =>
			import('./pages/pricing/pricing.component').then((m) => m.PricingComponent),
	},
	{
		path: 'development',
		loadComponent: () =>
			import('./pages/development/development.component').then((m) => m.DevelopmentComponent),
	},
	{
		path: 'website',
		loadComponent: () =>
			import('./pages/website/website.component').then((m) => m.WebsiteComponent),
	},
	{
		path: 'market',
		loadComponent: () =>
			import('./pages/market/market.component').then((m) => m.MarketComponent),
	},
	{
		path: 'crm',
		loadComponent: () => import('./pages/crm/crm.component').then((m) => m.CrmComponent),
	},
	{
		path: 'ai',
		loadComponent: () => import('./pages/ai/ai.component').then((m) => m.AiComponent),
	},
	{
		path: 'app',
		loadComponent: () =>
			import('./pages/mobile-app/mobile-app.component').then((m) => m.MobileAppComponent),
	},
	{
		path: 'unity',
		loadComponent: () => import('./pages/unity/unity.component').then((m) => m.UnityComponent),
	},
	{
		path: 'virtual-tour',
		loadComponent: () =>
			import('./pages/virtual-tour/virtual-tour.component').then(
				(m) => m.VirtualTourComponent,
			),
	},
	{
		path: 'quantum',
		loadComponent: () =>
			import('./pages/quantum/quantum.component').then((m) => m.QuantumComponent),
	},
	{
		path: 'blockchain',
		loadComponent: () =>
			import('./pages/blockchain/blockchain.component').then((m) => m.BlockchainComponent),
	},
	{
		path: 'proposal',
		loadComponent: () =>
			import('./pages/proposal/proposal.component').then((m) => m.ProposalComponent),
	},
	{
		path: 'workflow',
		canActivate: [authGuard],
		loadComponent: () =>
			import('./pages/workflow/workflow.component').then((m) => m.WorkflowComponent),
		children: [
			{
				path: '',
				pathMatch: 'full',
				loadComponent: () =>
					import('./pages/workflow/timeline/timeline.component').then(
						(m) => m.TimelineComponent,
					),
			},
			{
				path: 'projects',
				loadComponent: () =>
					import('./pages/workflow/projects/projects.component').then(
						(m) => m.ProjectsComponent,
					),
			},
			{
				path: 'packages',
				loadComponent: () =>
					import('./pages/workflow/packages/packages.component').then(
						(m) => m.PackagesComponent,
					),
			},
			{
				path: 'roadmaps',
				loadComponent: () =>
					import('./pages/workflow/roadmaps/roadmaps.component').then(
						(m) => m.RoadmapsComponent,
					),
			},
			{
				path: 'requests',
				loadComponent: () =>
					import('./pages/workflow/requests/requests.component').then(
						(m) => m.RequestsComponent,
					),
			},
			{
				path: 'plans',
				loadComponent: () =>
					import('./pages/workflow/plans/plans.component').then((m) => m.PlansComponent),
			},
			{
				path: 'access',
				canActivate: [ceoGuard],
				loadComponent: () =>
					import('./pages/workflow/access/access.component').then((m) => m.AccessComponent),
			},
			{
				path: 'mcp',
				loadComponent: () =>
					import('./pages/workflow/mcp/mcp.component').then((m) => m.McpComponent),
			},
			{
				path: 'profile',
				loadComponent: () =>
					import('./pages/workflow/profile/profile.component').then(
						(m) => m.ProfileComponent,
					),
			},
			{
				path: 'tasks',
				loadComponent: () =>
					import('./pages/workflow/tasks/tasks.component').then((m) => m.TasksComponent),
			},
		],
	},
	{
		path: 'development',
		loadComponent: () =>
			import('./pages/development/development.component').then((m) => m.DevelopmentComponent),
	},
	{
		path: 'auth',
		loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
	},
	{
		path: '**',
		redirectTo: '/',
	},
];
