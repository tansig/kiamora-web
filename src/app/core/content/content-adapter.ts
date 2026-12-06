import { InjectionToken } from '@angular/core';

// ---------------------------------------------------------------------------
// Public content seam.
//
// UI components depend only on this interface. The launch release serves the
// version-controlled static repository (static-content.repository.ts); once the
// Supabase catalogue is live, a SupabaseContentRepository implementing the same
// interface replaces it via the CONTENT_REPOSITORY provider — no UI rewrites.
// ---------------------------------------------------------------------------

export type GoldColour = 'yellow_gold' | 'white_gold' | 'rose_gold';

export interface SiteContentSettings {
  brandName: string;
  tagline: string;
  announcement: string;
  whatsappNumber: string; // international digits only, no +
  whatsappDefaultMessage: string;
  instagramUrl: string | null;
}

export interface CategoryContent {
  slug: string;
  name: string;
  description: string | null;
  imagePath: string | null;
  isFeatured: boolean;
  sortOrder: number;
}

export interface DesignImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** True for "Worn view" catalogue visualisations (do not switch with metal). */
  worn?: boolean;
}

export interface DesignSpec {
  label: string;
  value: string;
}

export interface DesignColourVariant {
  colour: GoldColour;
  label: string;
  swatchHex: string;
  isDefault: boolean;
  /** Null → shared gallery fallback (documented storefront fallback order). */
  images: DesignImage[] | null;
}

export interface DesignContent {
  slug: string;
  reference: string;
  name: string;
  categorySlugs: string[];
  productType: string;
  shortDescription: string;
  description: string;
  priceLine: 'Price on consultation';
  madeToOrder: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  /** Shared gallery — used when a colour has no dedicated images. */
  images: DesignImage[];
  colours: DesignColourVariant[];
  styleTags: string[];
  occasions: string[];
  customisation: string[];
  /** Delivered-design specification rows, shown verbatim. */
  specs?: DesignSpec[];
  /** Catalogue qualifier note (e.g. weights to be confirmed). */
  note?: string;
  careNotes?: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface DownloadLink {
  /** Public URL of the file when available. */
  href: string | null;
  label: string;
  description: string;
}

export type PageCopy = Record<string, string | string[] | undefined>;

export interface ContentRepository {
  getSettings(): SiteContentSettings;
  getCategories(): CategoryContent[];
  getDesigns(): DesignContent[];
  getDesignBySlug(slug: string): DesignContent | undefined;
  getFaq(): FaqItem[];
  getDownloadLink(name: 'catalogue' | 'guide'): DownloadLink;
}

export const CONTENT_REPOSITORY = new InjectionToken<ContentRepository>('CONTENT_REPOSITORY');

export function designImageFallback(
  design: DesignContent,
  colour: DesignColourVariant | undefined,
): DesignImage[] {
  // Gallery order: previews for the selected metal first, then the shared
  // catalogue views (details + worn view) that never switch with the metal.
  const metalPreviews = colour?.images ?? design.colours[0]?.images ?? [];
  return [...metalPreviews, ...design.images];
}

export const GOLD_COLOUR_META: Record<GoldColour, { label: string; swatchHex: string }> = {
  yellow_gold: { label: 'Yellow Gold', swatchHex: '#D6B768' },
  white_gold: { label: 'White Gold', swatchHex: '#D8D8D3' },
  rose_gold: { label: 'Rose Gold', swatchHex: '#C9907D' },
};
