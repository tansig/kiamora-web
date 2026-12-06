import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { CONTENT_REPOSITORY } from '../../../core/content/content-adapter';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';
import { DesignCardComponent } from '../shared/design-card/design-card.component';

/**
 * Catalogue of bespoke designs. The category filter lives in the URL so
 * filtered views are shareable; on small screens it renders as a dropdown.
 * No prices are shown anywhere.
 */
@Component({
  selector: 'km-designs',
  imports: [RouterLink, DesignCardComponent],
  templateUrl: './designs.page.html',
  styleUrl: './designs.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DesignsPage {
  private readonly content = inject(CONTENT_REPOSITORY);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly whatsapp = inject(WhatsAppService);

  protected readonly categories = this.content.getCategories();
  protected readonly catalogueDownload = this.content.getDownloadLink('catalogue');
  protected readonly catalogueWhatsApp = this.whatsapp.buildEnquiryLink({
    topic: 'the Designs Delivered catalogue',
  });

  private readonly categoryParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('category'))),
    { initialValue: this.route.snapshot.queryParamMap.get('category') },
  );

  protected readonly activeCategory = computed(() => this.categoryParam() ?? 'all');

  protected readonly filteredDesigns = computed(() => {
    const category = this.activeCategory();

    return this.content.getDesigns().filter((design) => {
      return category === 'all' || design.categorySlugs.includes(category);
    });
  });

  protected readonly activeCategoryName = computed(() => {
    const slug = this.activeCategory();
    return this.categories.find((category) => category.slug === slug)?.name ?? 'All designs';
  });

  protected categoryLink(slug: string): { category?: string } {
    return slug === 'all' ? {} : { category: slug };
  }

  /** Mobile dropdown navigation; the empty value clears the filter. */
  protected onCategoryChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    void this.router.navigate([], {
      queryParams: this.categoryLink(value),
      queryParamsHandling: 'merge',
    });
  }
}
