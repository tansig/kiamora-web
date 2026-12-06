import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { STATIC_PAGES } from '../../../core/content/static-content.data';

@Component({
  selector: 'km-about',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>{{ page.heading }}</h1>
      <p class="intro">{{ page.intro }}</p>
    </header>

    <div class="body">
      @for (paragraph of page.body; track paragraph) {
        <p>{{ paragraph }}</p>
      }
    </div>

    <div class="actions">
      <a class="cta" routerLink="/designs">Explore the designs</a>
      <a class="ghost" routerLink="/bespoke">The bespoke journey</a>
    </div>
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

    .body {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 16px 24px 24px;

      p {
        max-width: 640px;
        color: var(--km-ink-600);
      }
    }

    .actions {
      max-width: var(--km-content-max);
      margin: 0 auto;
      padding: 0 24px 96px;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .cta {
      display: inline-flex;
      align-items: center;
      min-height: var(--km-tap-target);
      padding: 0 24px;
      background: var(--km-espresso-950);
      color: var(--km-ivory-50);
      border-radius: var(--km-radius-storefront);
      text-decoration: none;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;

      &:hover {
        background: var(--km-espresso-800);
      }
    }

    .ghost {
      display: inline-flex;
      align-items: center;
      min-height: var(--km-tap-target);
      padding: 0 24px;
      border: 1px solid var(--km-espresso-950);
      color: var(--km-espresso-950);
      border-radius: var(--km-radius-storefront);
      text-decoration: none;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;

      &:hover {
        background: rgba(36, 23, 18, 0.06);
      }
    }
  `,
})
export class AboutPage {
  protected readonly page = STATIC_PAGES.about;
}
