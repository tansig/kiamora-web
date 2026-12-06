import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import {
  CONTENT_REPOSITORY,
  DesignColourVariant,
  DesignContent,
  designImageFallback,
} from '../../../core/content/content-adapter';
import { STATIC_SETTINGS } from '../../../core/content/static-content.data';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';

/**
 * Bespoke design detail page: gallery with shared-image fallback, gold colour
 * selector (swatch + text + selected state, never colour alone), configuration
 * and the WhatsApp enquiry carrying the design reference and chosen colour.
 */
@Component({
  selector: 'km-design-detail',
  imports: [RouterLink],
  templateUrl: './design-detail.page.html',
  styleUrl: './design-detail.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DesignDetailPage {
  private readonly content = inject(CONTENT_REPOSITORY);
  private readonly whatsapp = inject(WhatsAppService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  /** Bound from the route via withComponentInputBinding. */
  readonly slug = input.required<string>();

  protected readonly settings = STATIC_SETTINGS;

  protected readonly design = computed(() => this.content.getDesignBySlug(this.slug()));

  protected readonly selectedColour = signal<DesignColourVariant | undefined>(undefined);

  protected readonly activeColour = computed<DesignColourVariant | undefined>(() => {
    const design = this.design();
    if (!design) {
      return undefined;
    }
    return this.selectedColour() ?? defaultColourOf(design);
  });

  protected readonly gallery = computed(() => {
    const design = this.design();
    if (!design) {
      return [];
    }
    return designImageFallback(design, this.activeColour());
  });

  protected readonly activeImageIndex = signal(0);

  protected readonly enquiryLink = computed(() => {
    const design = this.design();
    if (!design) {
      return this.whatsapp.buildEnquiryLink();
    }
    return this.whatsapp.buildEnquiryLink({
      reference: design.reference,
      designName: design.name,
      goldColour: this.activeColour()?.label,
    });
  });

  protected readonly relatedDesigns = computed(() => {
    const design = this.design();
    const all = this.content.getDesigns();
    if (!design) {
      return all.slice(0, 3);
    }
    return all.filter((candidate) => candidate.slug !== design.slug).slice(0, 3);
  });

  constructor() {
    // Route inputs are not readable during construction; an effect defers meta
    // updates until the slug is bound, on both the server and the client.
    effect(() => this.applyMeta());
  }

  protected selectColour(colour: DesignColourVariant): void {
    this.selectedColour.set(colour);
    this.activeImageIndex.set(0);
  }

  protected isColourSelected(designColour: DesignColourVariant): boolean {
    return this.activeColour()?.colour === designColour.colour;
  }

  protected colourAriaLabel(designColour: DesignColourVariant): string {
    return `${designColour.label}${this.isColourSelected(designColour) ? ', selected' : ''}`;
  }

  protected setActiveImage(index: number): void {
    this.activeImageIndex.set(index);
  }

  private applyMeta(): void {
    const design = this.design();
    if (!design) {
      this.title.setTitle('Design not found — Kiamora');
      return;
    }
    this.title.setTitle(design.seoTitle);
    this.meta.updateTag({ name: 'description', content: design.seoDescription });
    this.meta.updateTag({ property: 'og:title', content: design.seoTitle });
    this.meta.updateTag({ property: 'og:description', content: design.seoDescription });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
  }
}

function defaultColourOf(design: DesignContent): DesignColourVariant | undefined {
  return design.colours.find((c) => c.isDefault) ?? design.colours[0];
}
