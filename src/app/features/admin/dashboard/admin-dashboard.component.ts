import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Milestone 1 dashboard skeleton. Live metrics from Supabase (product counts,
 * content health, recent products) are delivered in Milestone 4.
 */
@Component({
  selector: 'km-admin-dashboard',
  imports: [],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  protected readonly metrics = [
    { label: 'All products', value: '—' },
    { label: 'Published', value: '—' },
    { label: 'Draft', value: '—' },
    { label: 'Categories', value: '—' },
  ] as const;
}
