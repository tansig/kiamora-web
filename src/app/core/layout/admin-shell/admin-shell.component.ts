import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

/**
 * Protected administrative shell. Route protection (auth guard) is added in
 * Milestone 2; this milestone only establishes the layout and navigation.
 */
@Component({
  selector: 'km-admin-shell',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminShellComponent {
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
  ] as const;
}
