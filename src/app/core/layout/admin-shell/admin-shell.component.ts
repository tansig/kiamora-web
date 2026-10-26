import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { AuthService } from '../../auth/auth.service';

/**
 * Protected administrative shell. The admin guard blocks unauthenticated or
 * inactive access before this renders; RLS independently protects all data.
 */
@Component({
  selector: 'km-admin-shell',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly profile = this.auth.profile;

  protected readonly primaryNav: readonly {
    label: string;
    route: string | null;
    enabled: boolean;
    superAdminOnly?: boolean;
  }[] = [
    { label: 'Dashboard', route: '/admin', enabled: true },
    { label: 'Products', route: null, enabled: false },
    { label: 'Categories', route: null, enabled: false },
    { label: 'Media', route: null, enabled: false },
    { label: 'Homepage', route: null, enabled: false },
    { label: 'Pages', route: null, enabled: false },
    { label: 'Administrators', route: null, enabled: false, superAdminOnly: true },
    { label: 'Settings', route: null, enabled: false },
  ];

  constructor() {
    void this.auth.ensureInitialized();
  }

  protected initials(fullName: string): string {
    return fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    void this.router.navigate(['/admin/login']);
  }
}
