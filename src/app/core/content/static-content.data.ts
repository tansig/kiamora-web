import {
  CategoryContent,
  DesignContent,
  designImageFallback,
  DesignImage,
  FaqItem,
  GoldColour,
  SiteContentSettings,
} from './content-adapter';
import catalogueJson from './catalogue.json';

// ---------------------------------------------------------------------------
// Launch content for kiamora.in (public static release).
//
// Rules baked into this file:
// - No prices anywhere: every design is "Price on consultation".
// - No fabricated testimonials, certifications or claims.
// - WhatsApp number is the business-confirmed enquiry channel.
//
// Imagery is concept photography used as bespoke design illustrations; swap any
// entry here (paths, names, references, copy) when approved catalogue assets or
// the live Supabase catalogue arrive — no UI changes are required.
// ---------------------------------------------------------------------------



// ---------------------------------------------------------------------------
// Launch content for kiamora.in (public static release).
//
// Rules baked into this file:
// - No prices anywhere: every design is "Price on consultation".
// - No fabricated testimonials, certifications or claims — catalogue
//   specifications are reproduced verbatim from the delivered-design book.
// - WhatsApp number is the business-confirmed enquiry channel.
// ---------------------------------------------------------------------------

export const STATIC_SETTINGS: SiteContentSettings = {
  brandName: 'Kiamora',
  tagline: 'Yours, By Design.',
  announcement: 'Bespoke designs, made to order',
  whatsappNumber: '918588809456',
  whatsappDefaultMessage:
    'Hello Kiamora! I would like to start a bespoke jewellery consultation.',
  instagramUrl: null,
};

interface CatalogueProduct {
  code: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  deliveredDesignSpecs: Record<string, string>;
  note: string;
  folder: string;
  finishPreviews: Record<string, string[]>;
  catalogueDetails: string[];
  modelViews: { file: string; alt: string; type: string }[];
}

const FINISHES: {
  key: 'yellow-gold' | 'white-gold' | 'rose-gold';
  colour: GoldColour;
  label: string;
  swatchHex: string;
  isDefault: boolean;
}[] = [
  { key: 'yellow-gold', colour: 'yellow_gold', label: 'Yellow Gold', swatchHex: '#D6B768', isDefault: true },
  { key: 'white-gold', colour: 'white_gold', label: 'White Gold', swatchHex: '#D8D8D3', isDefault: false },
  { key: 'rose-gold', colour: 'rose_gold', label: 'Rose Gold', swatchHex: '#C9907D', isDefault: false },
];

const STANDARD_CUSTOMISATION = [
  'Choose your metal colour — yellow, white or rose gold.',
  'Discuss centre stone characteristics with your design consultant.',
  'Personalise proportions, engraving and finish.',
  'Receive your final quotation before any commitment.',
];

function slugifyCategory(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Products whose catalogued design is shown in a specific metal by default. */
const DEFAULT_FINISH_BY_CODE: Record<string, GoldColour> = {
  'KIA-004': 'rose_gold',
};

function transformProduct(raw: CatalogueProduct, index: number): DesignContent {
  const defaultFinish = DEFAULT_FINISH_BY_CODE[raw.code];

  const colours = FINISHES.map((finish) => ({
    colour: finish.colour,
    label: finish.label,
    swatchHex: finish.swatchHex,
    isDefault: defaultFinish ? finish.colour === defaultFinish : finish.isDefault,
    images: (raw.finishPreviews[finish.key] ?? []).map((file, i) => ({
      src: `products/${raw.folder}/${file}`,
      alt: `${raw.name} — ${finish.label}, ${i === 0 ? 'front' : 'alternate'} view`,
    })),
  }));

  const sharedImages: DesignImage[] = [
    ...raw.catalogueDetails.map((file, i) => ({
      src: `products/${raw.folder}/${file}`,
      alt: `${raw.name} — catalogue detail view ${i + 1}`,
    })),
    ...raw.modelViews.map((view) => ({
      src: `products/${raw.folder}/${view.file}`,
      alt: view.alt,
      worn: true,
    })),
  ];

  const description = `${raw.description} Share ${raw.code} with your consultant to make it yours — every personalisation is refined before the final quotation.`;

  return {
    slug: raw.slug,
    reference: raw.code,
    name: raw.name,
    categorySlugs: [slugifyCategory(raw.category)],
    productType: raw.category,
    shortDescription: raw.description,
    description,
    priceLine: 'Price on consultation',
    madeToOrder: true,
    isFeatured: index < 4,
    isNewArrival: false,
    images: sharedImages,
    colours,
    styleTags: [],
    occasions: [],
    customisation: STANDARD_CUSTOMISATION,
    specs: Object.entries(raw.deliveredDesignSpecs ?? {}).map(([label, value]) => ({
      label,
      value,
    })),
    note: raw.note || undefined,
    seoTitle: `${raw.name} — Bespoke Design | Kiamora`,
    seoDescription: `${raw.description} Price on consultation.`,
  };
}

// The JSON import unions all 20 product shapes; the catalogue schema is
// validated by the vendor tooling, so a single cast keeps types simple.
export const STATIC_DESIGNS: DesignContent[] = (
  catalogueJson as unknown as CatalogueProduct[]
).map(transformProduct);

// Categories derived from the catalogue in first-appearance order.
const categoryOrder = new Map<string, string>();
for (const design of STATIC_DESIGNS) {
  for (const slug of design.categorySlugs) {
    if (!categoryOrder.has(slug)) {
      categoryOrder.set(slug, design.productType);
    }
  }
}

export const STATIC_CATEGORIES: CategoryContent[] = [...categoryOrder.entries()].map(
  ([slug, name], index) => {
    const coverDesign = STATIC_DESIGNS.find((design) =>
      design.categorySlugs.includes(slug),
    );
    const defaultColour = coverDesign?.colours.find((colour) => colour.isDefault);
    const imagePath =
      defaultColour?.images?.[0]?.src ?? coverDesign?.images[0]?.src ?? null;

    return {
      slug,
      name,
      description: null,
      imagePath,
      isFeatured: index < 4,
      sortOrder: (index + 1) * 10,
    };
  },
);

export function defaultDesignImage(design: DesignContent): DesignImage {
  return designImageFallback(design, design.colours[0])[0];
}


export interface HomepageContent {
  slides: {
    eyebrow: string;
    heading: string;
    supportingText: string | null;
    imagePath: string;
    imageAlt: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string | null;
    secondaryCtaUrl: string | null;
  }[];
  manifestoHeading: string;
  manifestoLines: string[];
  categoriesHeading: string;
  categoriesSubline: string;
  signature: {
    eyebrow: string;
    heading: string;
    body: string;
    ctaLabel: string;
    ctaUrl: string;
    imagePath: string;
    imageAlt: string;
  };
  featuredHeading: string;
  featuredSubline: string;
  assuranceHeading: string;
  assuranceItems: { title: string; detail: string }[];
  consultation: {
    eyebrow: string;
    heading: string;
    body: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string | null;
    secondaryCtaUrl: string | null;
  };
}

export const STATIC_HOMEPAGE: HomepageContent = {
  slides: [
    {
      eyebrow: 'Bespoke diamond jewellery',
      heading: 'Jewellery that celebrates you',
      supportingText: 'Designed around your story, made to order.',
      imagePath: 'assets/heroes/celebration-wide.webp',
      imageAlt: 'Woman wearing Kiamora floral diamond earrings and pendant at a celebration',
      primaryCtaLabel: 'Explore designs',
      primaryCtaUrl: '/designs',
      secondaryCtaLabel: 'Book a consultation',
      secondaryCtaUrl: 'whatsapp',
    },
    {
      eyebrow: 'Made for your moment',
      heading: 'A promise, shaped around your story',
      supportingText: 'Choose the design. We shape every detail with you.',
      imagePath: 'assets/heroes/promise-wide.webp',
      imageAlt: 'Joined hands wearing a solitaire ring design during a consultation',
      primaryCtaLabel: 'Begin your design',
      primaryCtaUrl: '/bespoke',
      secondaryCtaLabel: null,
      secondaryCtaUrl: null,
    },
    {
      eyebrow: 'Designed around you',
      heading: 'Everyday diamonds, made to order',
      supportingText: 'From quiet solitaires to a full line of brilliant tennis sparkle.',
      imagePath: 'assets/heroes/bracelet-wide.webp',
      imageAlt: 'Diamond tennis bracelet design resting on warm stone',
      primaryCtaLabel: 'View designs',
      primaryCtaUrl: '/designs',
      secondaryCtaLabel: null,
      secondaryCtaUrl: null,
    },
  ],
  manifestoHeading: 'Every design begins with a story',
  manifestoLines: [
    'We do not begin with a catalogue page. We begin with a moment, a person, a promise.',
    'Then we design jewellery that makes the moment unmistakably yours.',
  ],
  categoriesHeading: 'Find your starting point',
  categoriesSubline: 'Explore designs by the piece you have in mind.',
  signature: {
    eyebrow: 'The Kiamora signature',
    heading: 'Meaning, built into every detail',
    body: 'Thoughtful proportions, carefully matched stones and finishes that are refined with you — never rushed.',
    ctaLabel: 'Explore the designs',
    ctaUrl: '/designs',
    imagePath: 'products/kia-001-two-row-solitaire-ring/catalogue-detail-1.webp',
    imageAlt: 'Two-row solitaire ring design shown in close catalogue detail',
  },
  featuredHeading: 'Designs our clients are asking for',
  featuredSubline: 'Every piece is made to order — price on consultation.',
  assuranceHeading: 'The Kiamora assurance',
  assuranceItems: [
    { title: 'Made to order', detail: 'Every piece starts from your consultation, not a shelf.' },
    { title: 'Price on consultation', detail: 'Your final quotation reflects the design you choose.' },
    { title: 'Delivered in 15–25 days', detail: 'From approval to your doorstep, with care.' },
    { title: 'Personal consultation', detail: 'One-to-one guidance over WhatsApp, start to finish.' },
  ],
  consultation: {
    eyebrow: 'Private design consultation',
    heading: 'Let us design the piece your story deserves',
    body: 'Share an inspiration, a budget or simply a moment — we will take it from there.',
    primaryCtaLabel: 'Start on WhatsApp',
    secondaryCtaLabel: 'Browse designs',
    secondaryCtaUrl: '/designs',
  },
};

export const STATIC_FAQ: FaqItem[] = [
  {
    question: 'How does a bespoke Kiamora order work?',
    answer:
      'You begin with a WhatsApp consultation. We refine the design together, agree the final quotation, and only then begin crafting your piece. ',
  },
  {
    question: 'How much does a design cost?',
    answer:
      'Every piece is price on consultation. Your final quotation depends on the design, stones, gold colour and personalisation you choose — there are no fixed catalogue prices.',
  },
  {
    question: 'How long does delivery take?',
    answer:
      'Made-to-order pieces are Your consultant confirms the exact delivery timeline with you before crafting begins and keeps you updated until your piece arrives.',
  },
  {
    question: 'Which gold colours can I choose?',
    answer:
      'Most designs can be crafted in yellow gold, white gold or rose gold. On each design page you can switch colour to see how the piece is presented and include it in your enquiry.',
  },
  {
    question: 'Can I change an existing design?',
    answer:
      'Yes — designs are starting points. Stone choices, proportions, engraving and finishes can all be discussed with your consultant before the quotation is confirmed.',
  },
  {
    question: 'How do I start?',
    answer:
      'Tap any “Customise on WhatsApp” button, or message us directly. Share a design you like, an occasion, or simply an idea — the consultation is personal and without obligation.',
  },
  {
    question: 'What is “Designs Delivered”?',
    answer:
      'A curated catalogue of Kiamora designs, available as a download on the Designs page. You can also request it over WhatsApp at any time.',
  },
  {
    question: 'How should I care for my jewellery?',
    answer:
      'Store pieces separately, keep them away from perfumes and chlorine, and wipe gently with a soft cloth after wear. Your guide download includes full care notes.',
  },
];

export interface StaticPageContent {
  bespoke: { heading: string; intro: string; steps: { title: string; body: string }[] };
  about: { heading: string; intro: string; body: string[] };
  guide: { heading: string; intro: string; sections: { title: string; body: string }[] };
  contact: { heading: string; intro: string; note: string };
  privacy: { heading: string; updated: string; body: { title: string; body: string }[] };
  terms: { heading: string; updated: string; body: { title: string; body: string }[] };
}

export const STATIC_PAGES: StaticPageContent = {
  bespoke: {
    heading: 'The bespoke journey',
    intro:
      'Every Kiamora piece starts as a conversation. Here is how an idea becomes jewellery you will keep.',
    steps: [
      {
        title: '1 · Consultation',
        body: 'Message us on WhatsApp. Share the occasion, an inspiration image, or simply a feeling you want the piece to carry.',
      },
      {
        title: '2 · Design refinement',
        body: 'We refine the design together — gold colour, stones, proportions and personal details — until it feels right.',
      },
      {
        title: '3 · Quotation',
        body: 'You receive a clear, final quotation for the agreed design. Price on consultation means no surprises later.',
      },
      {
        title: '4 · Crafting',
        body: 'Once you approve, our makers begin. Your piece is crafted to the confirmed specifications.',
      },
      {
        title: '5 · Delivery',
        body: 'Your finished piece is quality-checked, packaged and delivered — your consultant confirms the exact timeline with you.',
      },
    ],
  },
  about: {
    heading: 'Kiamora — yours by design',
    intro:
      'Kiamora is a bespoke lab-grown diamond jewellery house. We do not begin with a catalogue page; we begin with your story.',
    body: [
      'Every design you see here is a starting point. A floral halo becomes your engagement ring. A line of brilliants becomes an anniversary gift with your dates engraved where only you know.',
      'We work one-to-one over WhatsApp, refine the design together, agree a clear quotation, and deliver the finished piece — made to order, made for you.',
    ],
  },
  guide: {
    heading: 'The Kiamora guide',
    intro: 'Everything worth knowing before your first bespoke piece — in one place.',
    sections: [
      {
        title: 'Starting your design',
        body: 'Browse the designs and tap “Customise on WhatsApp”. Your consultant will ask about the occasion, your preferred gold colour and any stones you have in mind.',
      },
      {
        title: 'Gold colours',
        body: 'Yellow gold is warm and classic. White gold is cool and contemporary. Rose gold carries a soft, romantic tint. Most designs can be made in any of the three.',
      },
      {
        title: 'Pricing',
        body: 'Every piece is price on consultation. The final quotation reflects your exact design — stones, gold colour, proportions and personalisation.',
      },
      {
        title: 'Delivery',
        body: 'Every piece is made to order. Your consultant confirms the timeline before crafting begins.',
      },
      {
        title: 'Caring for your jewellery',
        body: 'Store pieces separately in a soft pouch. Keep them away from perfume, chlorine and household chemicals. Wipe gently with a soft cloth after wearing.',
      },
    ],
  },
  contact: {
    heading: 'Talk to a Kiamora consultant',
    intro:
      'The fastest way to reach us is WhatsApp — a real consultation, not a contact form black hole.',
    note: 'We reply personally, typically within business hours. Your enquiry includes the design you were viewing, so nothing gets lost.',
  },
  privacy: {
    heading: 'Privacy policy',
    updated: 'Plain-language summary — final legal text under review.',
    body: [
      {
        title: 'What we collect',
        body: 'When you enquire, we receive what you choose to share over WhatsApp: your name, contact details and design preferences. We do not run accounts or checkout on this website.',
      },
      {
        title: 'How we use it',
        body: 'Only to respond to your enquiry, prepare your quotation and deliver your order. We never sell your details.',
      },
      {
        title: 'WhatsApp',
        body: 'Enquiries are handled over WhatsApp, which is operated by a third party with its own privacy terms. Anything you send there is covered by those terms as well as this policy.',
      },
      {
        title: 'Cookies and analytics',
        body: 'This website stores no personal data on your device and runs no advertising trackers.',
      },
      {
        title: 'Questions',
        body: 'Message us on WhatsApp at any time to ask about, correct or delete the details you have shared.',
      },
    ],
  },
  terms: {
    heading: 'Terms of use',
    updated: 'Plain-language summary — final legal text under review.',
    body: [
      {
        title: 'About this website',
        body: 'This website presents Kiamora designs as starting points for bespoke orders. Prices are not displayed; every piece is quoted individually after consultation.',
      },
      {
        title: 'Enquiries and orders',
        body: 'An enquiry or design discussion is not an order. An order begins only after you approve a final quotation.',
      },
      {
        title: 'Made-to-order pieces',
        body: 'Pieces are crafted specifically for you after approval and are delivered within the timeline confirmed in your quotation.',
      },
      {
        title: 'Imagery',
        body: 'Design imagery illustrates each concept. Final pieces may vary slightly in stone and finish details, as agreed in your quotation.',
      },
      {
        title: 'Content rights',
        body: 'Design images, text and the Kiamora identity belong to Kiamora. Please ask before reusing them.',
      },
    ],
  },
};

export const DOWNLOAD_TARGETS = {
  catalogue: {
    href: 'downloads/designs-delivered-catalogue.pdf',
    label: 'Designs Delivered — catalogue',
    description: 'A curated tour of Kiamora designs to share or browse offline.',
  },
  guide: {
    href: 'downloads/kiamora-guide.pdf',
    label: 'The Kiamora Guide',
    description: 'The bespoke journey, gold colours, pricing and care notes as a PDF.',
  },
} as const;
