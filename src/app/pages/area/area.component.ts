import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { usePageTranslations } from '../../feature/language/page-translations';
import { SeoService } from '../../services/seo.service';
import { AREAS } from '../../../data/area.const';

@Component({
	imports: [NgTemplateOutlet, RouterLink, TranslatePipe],
	templateUrl: './area.component.html',
	styleUrl: './area.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaComponent {
	private readonly _seoService = inject(SeoService);
	private readonly _route = inject(ActivatedRoute);

	protected readonly area = AREAS.find((area) => area.id === this._route.snapshot.data['area'])!;

	constructor() {
		usePageTranslations(this.area.path.slice(1));
		this._seoService.apply({
			title: this.area.seoTitle,
			titleSuffix: '',
			description: this.area.text,
			path: this.area.path,
			breadcrumbs: [
				{ name: 'Home', path: '/' },
				{ name: this.area.pill, path: this.area.path },
			],
		});
	}
}
