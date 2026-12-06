import { Injectable } from '@angular/core';

import {
  CategoryContent,
  ContentRepository,
  DesignContent,
  DownloadLink,
  FaqItem,
  SiteContentSettings,
} from './content-adapter';
import {
  DOWNLOAD_TARGETS,
  STATIC_CATEGORIES,
  STATIC_DESIGNS,
  STATIC_FAQ,
  STATIC_SETTINGS,
} from './static-content.data';
import { DOWNLOADS_GENERATED } from './downloads.generated';

/**
 * Launch-release content source: version-controlled data, no database.
 * Implements the same ContentRepository contract a future Supabase-backed
 * repository will implement, so the swap is a provider change only.
 */
@Injectable({ providedIn: 'root' })
export class StaticContentRepository implements ContentRepository {
  getSettings(): SiteContentSettings {
    return STATIC_SETTINGS;
  }

  getCategories(): CategoryContent[] {
    return [...STATIC_CATEGORIES].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getDesigns(): DesignContent[] {
    return STATIC_DESIGNS;
  }

  getDesignBySlug(slug: string): DesignContent | undefined {
    return STATIC_DESIGNS.find((design) => design.slug === slug);
  }

  getFaq(): FaqItem[] {
    return STATIC_FAQ;
  }

  getDownloadLink(name: 'catalogue' | 'guide'): DownloadLink {
    const target = DOWNLOAD_TARGETS[name];
    const available = DOWNLOADS_GENERATED[name];

    return {
      // Until the real PDF is placed in public/downloads/, enquiries fall back
      // to WhatsApp so no placeholder file is ever served publicly.
      href: available ? target.href : null,
      label: target.label,
      description: target.description,
    };
  }
}
