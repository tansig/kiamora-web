import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { STATIC_PAGES } from '../../../core/content/static-content.data';
import { WhatsAppService } from '../../../core/whatsapp/whatsapp';

@Component({
  selector: 'km-bespoke',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>{{ page.heading }}</h1>
      <p class="intro">{{ page.intro }}</p>
    </header>

    <ol class="steps">
      @for (step of page.steps; track step.title) {
        <li class="step">
          <p class="step-title">{{ step.title }}</p>
          <p class="step-body">{{ step.body }}</p>
        </li>
      }
    </ol>

    <section class="start" aria-label="Start your design">
      <h2>Ready to begin?</h2>
      <p>
        Or start from an existing direction —
        <a routerLink="/designs">browse the designs</a> and customise from there.
      </p>
      <a class="cta" [href]="enquiryLink" target="_blank" rel="noopener">
        Start on WhatsApp
      </a>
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

    .steps {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 32px 24px 24px;
      list-style: none;
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      counter-reset: step;

      @media (min-width: 600px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (min-width: 960px) {
        grid-template-columns: repeat(5, 1fr);
      }
    }

    .step {
      background: var(--km-stone-100);
      border-radius: var(--km-radius-storefront);
      padding: 20px;

      .step-title {
        font-family: var(--km-font-display);
        font-size: 19px;
        color: var(--km-espresso-950);
        margin: 0 0 8px;
      }

      .step-body {
        font-size: 14px;
        color: var(--km-ink-600);
        margin: 0;
      }
    }

    .start {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 24px 24px 96px;
      text-align: center;

      h2 {
        color: var(--km-espresso-950);
      }

      p {
        color: var(--km-ink-600);
      }

      a:not(.cta) {
        color: var(--km-forest-700);
      }

      .cta {
        display: inline-flex;
        align-items: center;
        min-height: var(--km-tap-target);
        padding: 0 24px;
        margin-top: 8px;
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
  `,
})
export class BespokePage {
  protected readonly page = STATIC_PAGES.bespoke;
  protected readonly enquiryLink = inject(WhatsAppService).buildEnquiryLink();
}
