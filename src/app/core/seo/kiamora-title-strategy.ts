import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { publicEnv } from '../env/public-env';

const DEFAULT_TITLE = 'Kiamora';
const DEFAULT_DESCRIPTION =
  '[CONTENT REQUIRED] Kiamora bespoke jewellery — approved brand description pending.';

/**
 * Route-title strategy that also maintains the meta description and Open Graph
 * title for every public page, keeping SEO metadata in one place.
 */
@Injectable({ providedIn: 'root' })
export class KiamoraTitleStrategy extends TitleStrategy {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? DEFAULT_TITLE;
    const description = this.extractDeepestData(snapshot, 'description') ?? DEFAULT_DESCRIPTION;

    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:site_name', content: DEFAULT_TITLE });
  }

  private extractDeepestData(
    snapshot: RouterStateSnapshot,
    key: 'description',
  ): string | undefined {
    let value: string | undefined;

    for (const route of snapshot.root.children) {
      for (
        let current: ActivatedRouteSnapshot | null = route;
        current;
        current = current.firstChild
      ) {
        const candidate = current.data?.[key];

        if (typeof candidate === 'string' && candidate.length > 0) {
          value = candidate;
        }
      }
    }

    return value;
  }

  /** Site URL is public configuration; canonical tags land with the M3 SEO work. */
  get siteUrl(): string {
    return publicEnv.PUBLIC_SITE_URL;
  }
}
