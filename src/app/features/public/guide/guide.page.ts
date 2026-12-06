import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CONTENT_REPOSITORY } from '../../../core/content/content-adapter';
import { STATIC_PAGES } from '../../../core/content/static-content.data';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';

@Component({
  selector: 'km-guide',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>{{ page.heading }}</h1>
      <p class="intro">{{ page.intro }}</p>
    </header>

    <div class="sections">
      @for (section of page.sections; track section.title) {
        <section class="guide-section">
          <h2>{{ section.title }}</h2>
          <p>{{ section.body }}</p>
        </section>
      }
    </div>

    <section class="download" aria-label="Guide download">
      <h2>Take the guide with you</h2>
      @if (download.href; as href) {
        <a class="cta" [href]="href" download>Download the Kiamora Guide (PDF)</a>
      } @else {
        <p class="fallback">
          Prefer a copy to keep? Request the guide and it will be sent to you on WhatsApp.
        </p>
        <a
          class="cta"
          [href]="whatsappLink"
          target="_blank"
          rel="noopener"
          aria-label="Request the Kiamora Guide on WhatsApp (opens in a new tab)"
        >
          Request the guide on WhatsApp
        </a>
      }
    </section>

    <p class="next">
      Ready when you are — <a routerLink="/designs">browse the designs</a> to begin.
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

    .sections {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 16px 24px;

      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;

      @media (min-width: 600px) {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .guide-section {
      background: var(--km-stone-100);
      border-radius: var(--km-radius-storefront);
      padding: 20px;

      h2 {
        font-size: 20px;
        color: var(--km-espresso-950);
        margin: 0 0 8px;
      }

      p {
        font-size: 14px;
        color: var(--km-ink-600);
        margin: 0;
      }
    }

    .download {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 24px 24px 8px;
      text-align: center;

      h2 {
        color: var(--km-espresso-950);
      }

      .fallback {
        color: var(--km-ink-600);
        margin: 0 0 12px;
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

        &:hover {
          background: var(--km-forest-700);
        }
      }
    }

    .next {
      text-align: center;
      padding: 16px 24px 96px;
      color: var(--km-ink-600);

      a {
        color: var(--km-forest-700);
      }
    }
  `,
})
export class GuidePage {
  private readonly content = inject(CONTENT_REPOSITORY);

  protected readonly page = STATIC_PAGES.guide;
  protected readonly download = this.content.getDownloadLink('guide');
  protected readonly whatsappLink = inject(WhatsAppService).buildEnquiryLink({
    topic: 'the Kiamora Guide',
  });
}
