import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { RELEASE_CONFIG } from '../config/release-config';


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
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? DEFAULT_TITLE;
    const description = this.extractDeepestData(snapshot, 'description') ?? DEFAULT_DESCRIPTION;

    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:site_name', content: DEFAULT_TITLE });
    this.updateCanonical(snapshot);
  }

  /** Canonical points at the apex domain so filters and params never split SEO. */
  private updateCanonical(snapshot: RouterStateSnapshot): void {
    const path = snapshot.url.split('?')[0] || '/';
    const canonicalUrl = `${this.siteUrl.replace(/\/$/, '')}${path}`;

    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);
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

  /** Canonical origin is release configuration, never a local .env value. */
  get siteUrl(): string {
    return RELEASE_CONFIG.siteUrl;
  }
}
