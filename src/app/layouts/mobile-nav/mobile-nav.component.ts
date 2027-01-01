import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { NAV_LINKS, activeSection } from '../navigation.const';

/** Bottom tab bar that replaces the topbar links below desktop width. */
@Component({
	selector: 'app-mobile-nav',
	imports: [RouterLink, TranslatePipe],
	templateUrl: './mobile-nav.component.html',
	styleUrl: './mobile-nav.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileNavComponent {
	private readonly _router = inject(Router);

	protected readonly navLinks = NAV_LINKS;
	protected readonly section = computed(() => activeSection(this._url()));

	private readonly _url = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			map((event) => event.urlAfterRedirects),
		),
		{ initialValue: this._router.url },
	);
}
