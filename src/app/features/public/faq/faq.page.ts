import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CONTENT_REPOSITORY } from '../../../core/content/content-adapter';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';

@Component({
  selector: 'km-faq',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>Frequently asked questions</h1>
      <p class="intro">
        Everything clients usually ask before their first Kiamora piece.
      </p>
    </header>

    <div class="faq-list">
      @for (item of faq; track item.question; let i = $index) {
        <details class="faq-item">
          <summary>
            <span>{{ item.question }}</span>
            <span class="marker" aria-hidden="true">+</span>
          </summary>
          <p [id]="'faq-answer-' + i">{{ item.answer }}</p>
        </details>
      }
    </div>

    <p class="more">
      Still curious? Message us on WhatsApp — a consultant will answer personally.
    </p>
  `,
  styles: `
    .page-head {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 48px 24px 0;

      h1 {
        font-size: clamp(34px, 5vw, 52px);
        color: var(--km-espresso-950);
        margin: 0 0 8px;
      }

      .intro {
        color: var(--km-ink-600);
        max-width: 560px;
        margin: 0;
      }
    }

    .faq-list {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 24px 24px 8px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .faq-item {
      border: var(--km-border-subtle);
      border-radius: var(--km-radius-storefront);
      background: #fff;

      summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: var(--km-tap-target);
        padding: 14px 18px;
        cursor: pointer;
        font-size: 16px;
        color: var(--km-espresso-950);
        list-style: none;

        &::-webkit-details-marker {
          display: none;
        }

        .marker {
          color: var(--km-champagne-500);
          font-size: 22px;
          line-height: 1;
        }
      }

      &[open] summary .marker {
        transform: rotate(45deg);
      }

      p {
        margin: 0;
        padding: 0 18px 16px;
        color: var(--km-ink-600);
        max-width: 640px;
      }
    }

    .more {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 16px 24px 96px;
      color: var(--km-ink-600);
    }
  `,
})
export class FaqPage {
  private readonly content = inject(CONTENT_REPOSITORY);

  protected readonly faq = this.content.getFaq();
  protected readonly whatsappLink = inject(WhatsAppService).buildEnquiryLink();
}
