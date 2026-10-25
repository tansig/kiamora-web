import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

/**
 * Public storefront shell: announcement strip, header and footer placeholders
 * with the routed page between them. Full navigation lands in Milestone 3.
 */
@Component({
  selector: 'km-storefront-shell',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './storefront-shell.component.html',
  styleUrl: './storefront-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorefrontShellComponent {
  protected readonly navItems = [
    'New In',
    'Rings',
    'Earrings',
    'Necklaces',
    'Collections',
    'Bespoke',
    'Our Story',
  ] as const;
}
