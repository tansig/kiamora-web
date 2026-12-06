import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { designImageFallback, DesignContent } from '../../../../core/content/content-adapter';

/**
 * Catalogue card for a bespoke design. Links to the detail page; prices are
 * never displayed — every piece is price on consultation.
 */
@Component({
  selector: 'km-design-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="card" [routerLink]="['/designs', design().slug]">
      <span class="frame">
        <img
          [src]="coverImage().src"
          [alt]="coverImage().alt"
          [width]="coverImage().width ?? 960"
          [height]="coverImage().height ?? 1200"
          loading="lazy"
          decoding="async"
        />
        @if (design().isNewArrival) {
          <span class="badge">New</span>
        }
      </span>
      <span class="body">
        <span class="name">{{ design().name }}</span>
        <span class="type">{{ design().productType }} · Reference {{ design().reference }}</span>
        <span class="price">Price on consultation</span>
      </span>
    </a>
  `,
  styles: `
    .card {
      display: block;
      text-decoration: none;
      color: inherit;
    }

    .frame {
      display: block;
      position: relative;
      overflow: hidden;
      border-radius: var(--km-radius-storefront);
      background: var(--km-stone-100);

      img {
        width: 100%;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
      }
    }

    .card:hover .frame img {
      transform: scale(1.03);
    }

    .badge {
      position: absolute;
      top: 12px;
      left: 12px;
      padding: 4px 10px;
      background: rgba(251, 248, 241, 0.92);
      border-radius: 999px;
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--km-espresso-800);
    }

    .body {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 12px 2px 0;
    }

    .name {
      font-family: var(--km-font-display);
      font-size: 20px;
      color: var(--km-espresso-950);
    }

    .type {
      font-size: 12px;
      color: var(--km-ink-600);
    }

    .price {
      font-size: 13px;
      color: var(--km-champagne-500);
      font-weight: 600;
    }
  `,
})
export class DesignCardComponent {
  readonly design = input.required<DesignContent>();

  /** Cover shows the default-metal front preview. */
  protected readonly coverImage = computed(() => {
    const design = this.design();
    const defaultColour =
      design.colours.find((colour) => colour.isDefault) ?? design.colours[0];
    return designImageFallback(design, defaultColour)[0];
  });
}
