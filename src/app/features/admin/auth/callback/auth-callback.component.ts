import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';

/**
 * Auth callback for email links (invitations and password recovery).
 * Exchanges the PKCE code for a cookie session, then continues to the
 * requested destination. Approved redirect URLs only — see
 * ENVIRONMENT_VARIABLES.md.
 */
@Component({
  selector: 'km-auth-callback',
  imports: [],
  template: `
    <section class="callback">
      <p class="status" role="status">{{ message() }}</p>
    </section>
  `,
  styles: `
    .callback {
      min-height: 50vh;
      display: grid;
      place-items: center;
      padding: 48px 24px;
    }

    .status {
      color: var(--km-ink-600);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthCallbackComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly message = signal('Completing sign-in…');

  constructor() {
    const params = this.route.snapshot.queryParamMap;
    const nextPath = params.get('next') ?? '/admin';

    if (!this.route.snapshot.queryParamMap.has('code')) {
      void this.router.navigate(['/admin/login'], {
        queryParams: { error: 'This sign-in link is missing its verification code.' },
      });
      return;
    }

    void this.exchange(params.get('code')!, nextPath);
  }

  private async exchange(code: string, nextPath: string): Promise<void> {
    const error = await this.auth.exchangeCodeForSession(code);

    if (error) {
      await this.router.navigate(['/admin/login'], {
        queryParams: { error: 'This sign-in link has expired. Request a new one.' },
      });
      return;
    }

    // Only same-site relative destinations are honoured.
    const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/admin';
    await this.router.navigateByUrl(safeNext);
  }
}
