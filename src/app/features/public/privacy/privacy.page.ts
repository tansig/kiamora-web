import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { STATIC_PAGES } from '../../../core/content/static-content.data';

@Component({
  selector: 'km-privacy',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="policy">
      <header>
        <h1>{{ page.heading }}</h1>
        <p class="updated">{{ page.updated }}</p>
      </header>
      @for (section of page.body; track section.title) {
        <section>
          <h2>{{ section.title }}</h2>
          <p>{{ section.body }}</p>
        </section>
      }
      <p class="contact-line">
        Questions? <a routerLink="/contact">Contact us on WhatsApp</a>.
      </p>
    </article>
  `,
  styles: `
    .policy {
      max-width: 720px;
      margin: 0 auto;
      padding: 48px 24px 96px;

      h1 {
        font-size: clamp(32px, 5vw, 48px);
        color: var(--km-espresso-950);
        margin: 0 0 8px;
      }

      .updated {
        font-size: 13px;
        color: var(--km-champagne-500);
        margin: 0 0 32px;
      }

      h2 {
        font-size: 22px;
        color: var(--km-espresso-950);
        margin: 28px 0 8px;
      }

      p {
        color: var(--km-ink-600);
        margin: 0;
      }

      .contact-line {
        margin-top: 32px;

        a {
          color: var(--km-forest-700);
        }
      }
    }
  `,
})
export class PrivacyPage {
  protected readonly page = STATIC_PAGES.privacy;
}
