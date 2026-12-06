import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { STATIC_PAGES } from '../../../core/content/static-content.data';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';

@Component({
  selector: 'km-contact',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>{{ page.heading }}</h1>
      <p class="intro">{{ page.intro }}</p>
    </header>

    <section class="panel" aria-labelledby="whatsapp-title">
      <h2 id="whatsapp-title">WhatsApp consultation</h2>
      <p>
        Share a design you like, an occasion, or simply an idea. A Kiamora consultant replies
        personally — no bots, no obligation.
      </p>
      <a
        class="cta"
        [href]="whatsappLink"
        target="_blank"
        rel="noopener"
        aria-label="Message Kiamora on WhatsApp (opens in a new tab)"
      >
        Message Kiamora on WhatsApp
      </a>
      <p class="note">{{ page.note }}</p>
    </section>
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

    .panel {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 24px 24px 96px;

      h2 {
        color: var(--km-espresso-950);
        margin-bottom: 8px;
      }

      p {
        color: var(--km-ink-600);
        max-width: 560px;
      }

      .cta {
        display: inline-flex;
        align-items: center;
        min-height: var(--km-tap-target);
        padding: 0 24px;
        background: var(--km-forest-900);
        color: var(--km-ivory-50);
        border-radius: var(--km-radius-storefront);
        text-decoration: none;
        font-size: 13px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        margin-top: 8px;

        &:hover {
          background: var(--km-forest-700);
        }
      }

      .note {
        font-size: 13px;
        margin-top: 16px;
      }
    }
  `,
})
export class ContactPage {
  protected readonly page = STATIC_PAGES.contact;
  protected readonly whatsappLink = inject(WhatsAppService).buildEnquiryLink();
}
