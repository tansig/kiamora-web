import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import {
  CONTENT_REPOSITORY,
  GOLD_COLOUR_META,
  GoldColour,
} from '../../../core/content/content-adapter';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';
import { DesignCardComponent } from '../shared/design-card/design-card.component';

type ColourFilter = GoldColour | 'all';

/**
 * Catalogue of bespoke designs. Category and gold-colour filters live in the
 * URL so filtered views are shareable. No prices are shown anywhere.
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
  private readonly whatsapp = inject(WhatsAppService);

  protected readonly settings = this.content.getSettings();
  protected readonly categories = this.content.getCategories();
  protected readonly colourMeta = GOLD_COLOUR_META;
  protected readonly catalogueDownload = this.content.getDownloadLink('catalogue');
  protected readonly catalogueWhatsApp = this.whatsapp.buildEnquiryLink({
    topic: 'the Designs Delivered catalogue',
  });

  protected readonly allColours: ColourFilter[] = [
    'all',
    'yellow_gold',
    'white_gold',
    'rose_gold',
  ];

  private readonly categoryParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('category'))),
    { initialValue: this.route.snapshot.queryParamMap.get('category') },
  );

  private readonly colourParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('colour'))),
    { initialValue: this.route.snapshot.queryParamMap.get('colour') },
  );

  protected readonly activeCategory = computed(() => this.categoryParam() ?? 'all');
  protected readonly activeColour = computed<ColourFilter>(
    () => (this.colourParam() as ColourFilter) ?? 'all',
  );

  protected readonly filteredDesigns = computed(() => {
    const category = this.activeCategory();
    const colour = this.activeColour();

    return this.content.getDesigns().filter((design) => {
      const categoryMatch =
        category === 'all' || design.categorySlugs.includes(category);
      const colourMatch = colour === 'all' || design.colours.some((c) => c.colour === colour);
      return categoryMatch && colourMatch;
    });
  });

  protected readonly activeCategoryName = computed(() => {
    const slug = this.activeCategory();
    return this.categories.find((category) => category.slug === slug)?.name ?? 'All designs';
  });

  protected colourLabel(colour: ColourFilter): string {
    return colour === 'all' ? 'All gold colours' : GOLD_COLOUR_META[colour].label;
  }

  protected colourLink(colour: ColourFilter): {
    category?: string;
    colour?: string;
  } {
    const params: { category?: string; colour?: string } = {};
    if (this.activeCategory() !== 'all') {
      params.category = this.activeCategory();
    }
    if (colour !== 'all') {
      params.colour = colour;
    }
    return params;
  }

  protected categoryLink(slug: string): { category?: string; colour?: string } {
    const params: { category?: string; colour?: string } = {};
    if (slug !== 'all') {
      params.category = slug;
    }
    if (this.activeColour() !== 'all') {
      params.colour = this.activeColour();
    }
    return params;
  }
}
