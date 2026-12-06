import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CONTENT_REPOSITORY } from '../../content/content-adapter';
import { WhatsAppService } from '../../whatsapp/whatsapp';

/**
 * Public storefront shell for kiamora.in: announcement strip, header with
 * emblem and navigation, routed page, and footer. Mobile navigation opens a
 * full-height drawer with keyboard and focus handling.
 */
@Component({
  selector: 'km-storefront-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './storefront-shell.component.html',
  styleUrl: './storefront-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorefrontShellComponent {
  private readonly content = inject(CONTENT_REPOSITORY);
  private readonly whatsapp = inject(WhatsAppService);

  protected readonly settings = this.content.getSettings();
  protected readonly whatsappLink = this.whatsapp.buildEnquiryLink();

  protected readonly navItems = [
    { label: 'Designs', route: '/designs' },
    { label: 'Bespoke', route: '/bespoke' },
    { label: 'About', route: '/about' },
    { label: 'Guide', route: '/guide' },
    { label: 'FAQ', route: '/faq' },
    { label: 'Contact', route: '/contact' },
  ] as const;

  protected readonly drawerOpen = signal(false);

  protected readonly currentYear = new Date().getFullYear();

  protected toggleDrawer(): void {
    this.drawerOpen.update((open) => !open);
  }

  protected closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  protected onDrawerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeDrawer();
    }
  }
}
