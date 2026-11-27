import { DatePipe, isPlatformBrowser } from '@angular/common';
import {
	ChangeDetectionStrategy,
	Component,
	PLATFORM_ID,
	computed,
	effect,
	inject,
	signal,
	untracked,
} from '@angular/core';
import { ModalService } from '@wawjs/ngx-ui';
import {
	MCP_GUIDES,
	MCP_PROMPTS,
	MCP_TEST_BASH,
	MCP_TEST_POWERSHELL,
	MCP_TOKEN_PLACEHOLDER,
	MCP_TOOLS,
	MCP_URL,
	MCP_URL_KEY,
} from '../../../../data/mcp.const';
import { AuthService } from '../../../feature/auth/auth.service';
import { ProfilesService } from '../../../feature/workflow/profiles.service';
import { McpToken } from '../../../interfaces/workflow.interface';
import { SeoService } from '../../../services/seo.service';
import { ConfirmDeleteComponent } from '../confirm-delete.component';

const DAY = 24 * 60 * 60 * 1000;
/** Matches MAX_TOKENS in the API (it.webart.work server/mcp/workflow.core.js). */
const MAX_TOKENS = 10;

@Component({
	imports: [DatePipe],
	templateUrl: './mcp.component.html',
	styleUrl: './mcp.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class McpComponent {
	private readonly _platformId = inject(PLATFORM_ID);
	private readonly _authService = inject(AuthService);
	private readonly _profilesService = inject(ProfilesService);
	private readonly _modalService = inject(ModalService);

	protected readonly tools = MCP_TOOLS;
	protected readonly prompts = MCP_PROMPTS;
	protected readonly groups = ['Claude', 'OpenAI', 'Editors and CLIs'].map((group) => ({
		name: group,
		guides: MCP_GUIDES.filter((guide) => guide.group === group),
	}));

	/** The plain token exists only right after generating it; the API keeps just its hash. */
	protected readonly token = signal('');
	/** The token just generated, so its row can be marked as new. */
	protected readonly newId = signal('');
	protected readonly tokens = signal<McpToken[]>([]);
	protected readonly loading = signal(true);
	protected readonly name = signal('');
	protected readonly generating = signal(false);
	protected readonly failed = signal('');
	protected readonly selectedId = signal(MCP_GUIDES[0].id);
	protected readonly copied = signal('');
	protected readonly maxTokens = MAX_TOKENS;

	protected readonly connectUrl = computed(
		() => `${MCP_URL}?token=${this.token() || MCP_TOKEN_PLACEHOLDER}`,
	);

	protected readonly guide = computed(
		() => MCP_GUIDES.find((item) => item.id === this.selectedId()) ?? MCP_GUIDES[0],
	);
	protected readonly steps = computed(() =>
		this.guide().steps.map((step) => ({
			...step,
			code: step.code ? this._fill(step.code) : '',
		})),
	);
	protected readonly testBash = computed(() => this._fill(MCP_TEST_BASH));
	protected readonly testPowershell = computed(() => this._fill(MCP_TEST_POWERSHELL));

	constructor() {
		inject(SeoService).apply({
			title: 'MCP',
			description: 'Connect AI agents to the Web Art Work workflow.',
			path: '/workflow/mcp',
			robots: 'noindex, nofollow',
		});

		// The token list needs a Firebase ID token, so it loads once the user is known.
		effect(() => {
			if (this._authService.user()) {
				untracked(() => void this._load());
			}
		});
	}

	protected async generate() {
		if (this.generating()) {
			return;
		}

		this.generating.set(true);
		this.failed.set('');

		try {
			const { token, ...created } = await this._profilesService.generateToken(this.name().trim());

			this.token.set(token);
			this.newId.set(created.id);
			this.name.set('');
			this.tokens.update((list) => [created, ...list.filter((item) => item.id !== created.id)]);
		} catch {
			this.failed.set(
				this.tokens().length >= MAX_TOKENS
					? `You have ${MAX_TOKENS} tokens, the most you can keep. Revoke one first.`
					: 'Could not generate the token. Please try again.',
			);
		} finally {
			this.generating.set(false);
		}
	}

	/** Hides the new URL for good; the token keeps working. */
	protected dismiss() {
		this.token.set('');
		this.newId.set('');
	}

	protected revoke(item: McpToken) {
		this._modalService.show({
			component: ConfirmDeleteComponent,
			size: 'small',
			ariaLabelledBy: 'confirm-delete-title',
			heading: 'Revoke token',
			message: `Revoke "${this.label(item)}"? Agents using it stop working at once. This cannot be undone.`,
			action: 'Revoke',
			confirm: async () => {
				try {
					await this._profilesService.revokeToken(item.id);
					this.tokens.update((list) => list.filter((token) => token.id !== item.id));

					if (this.newId() === item.id) {
						this.dismiss();
					}

					return true;
				} catch {
					return false;
				}
			},
		});
	}

	protected label(item: McpToken) {
		return item.name || (item.hint ? `Token ending in ${item.hint}` : 'Unnamed token');
	}

	protected daysLeft(item: McpToken) {
		return Math.max(0, Math.ceil((item.expiresAt - Date.now()) / DAY));
	}

	protected async copy(key: string, text: string) {
		if (!isPlatformBrowser(this._platformId)) {
			return;
		}

		try {
			await navigator.clipboard.writeText(text);
			this.copied.set(key);
			setTimeout(() => this.copied.update((current) => (current === key ? '' : current)), 2000);
		} catch {
			this.copied.set('');
		}
	}

	private async _load() {
		this.loading.set(true);

		try {
			this.tokens.set(await this._profilesService.listTokens());
		} catch {
			this.failed.set('Could not load your tokens. Reload the page to try again.');
		} finally {
			this.loading.set(false);
		}
	}

	private _fill(code: string) {
		return code.replaceAll(MCP_URL_KEY, this.connectUrl());
	}
}
