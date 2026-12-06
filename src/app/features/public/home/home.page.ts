import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CONTENT_REPOSITORY } from '../../../core/content/content-adapter';
import { STATIC_HOMEPAGE } from '../../../core/content/static-content.data';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';
import { DesignCardComponent } from '../shared/design-card/design-card.component';
import { HeroCarouselComponent } from '../shared/hero-carousel/hero-carousel.component';

/**
 * Editorial homepage: announcement (shell) → carousel → manifesto → category
 * discovery → signature editorial → featured designs → assurance →
 * consultation panel → footer (shell). Content comes from the content
 * repository seam, not from component state.
 */
@Component({
  selector: 'km-home',
  imports: [RouterLink, HeroCarouselComponent, DesignCardComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly content = inject(CONTENT_REPOSITORY);
  private readonly whatsapp = inject(WhatsAppService);

  protected readonly home = STATIC_HOMEPAGE;
  protected readonly categories = this.content
    .getCategories()
    .filter((category) => category.isFeatured)
    .slice(0, 4);
  protected readonly featuredDesigns = computed(() =>
    this.content.getDesigns().filter((design) => design.isFeatured).slice(0, 4),
  );
  protected readonly consultationWhatsApp = this.whatsapp.buildEnquiryLink();
}
