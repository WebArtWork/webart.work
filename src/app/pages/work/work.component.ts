import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { SeoService } from '../../services/seo.service';
import { PARTNERS } from '../../../data/partner.const';
import { STARTUPS } from '../../../data/startup.const';

@Component({
	imports: [NgOptimizedImage, RouterLink, TranslatePipe],
	templateUrl: './work.component.html',
	styleUrl: './work.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkComponent {
	private readonly _seoService = inject(SeoService);

	protected readonly startups = STARTUPS;
	protected readonly partners = PARTNERS;

	constructor() {
		this._seoService.apply({
			title: 'Our Work: Startups and Partners',
			titleSuffix: '',
			description: 'Products we build ourselves, and businesses we have built for.',
			path: '/work',
			breadcrumbs: [
				{ name: 'Home', path: '/' },
				{ name: 'Our Work', path: '/work' },
			],
		});
	}
}
