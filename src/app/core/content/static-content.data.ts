import {
  CategoryContent,
  DesignContent,
  FaqItem,
  SiteContentSettings,
} from './content-adapter';

// ---------------------------------------------------------------------------
// Launch content for kiamora.in (public static release).
//
// Rules baked into this file:
// - No prices anywhere: every design is "Price on consultation".
// - No fabricated testimonials, certifications or claims.
// - Delivery expectation: 15–25 days (business-confirmed).
// - WhatsApp number is the business-confirmed enquiry channel.
//
// Imagery is concept photography used as bespoke design illustrations; swap any
// entry here (paths, names, references, copy) when approved catalogue assets or
// the live Supabase catalogue arrive — no UI changes are required.
// ---------------------------------------------------------------------------

export const STATIC_SETTINGS: SiteContentSettings = {
  brandName: 'Kiamora',
  tagline: 'Yours, By Design.',
  announcement: 'Bespoke designs, made to order — delivered in 15–25 days',
  whatsappNumber: '918588809456',
  whatsappDefaultMessage:
    'Hello Kiamora! I would like to start a bespoke jewellery consultation.',
  deliveryDays: '15–25 days',
  instagramUrl: null,
};

export const STATIC_CATEGORIES: CategoryContent[] = [
  {
    slug: 'rings',
    name: 'Rings',
    description: 'Solitaires, halos and bands designed around your story.',
    imagePath: 'assets/designs/floral-halo-ring.webp',
    isFeatured: true,
    sortOrder: 10,
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    description: 'Everyday diamond lines and occasion pieces, made to order.',
    imagePath: 'assets/designs/tennis-bracelet.webp',
    isFeatured: true,
    sortOrder: 20,
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    description: 'Studs, drops and celebration sets for every chapter.',
    imagePath: 'assets/designs/celebration-portrait.webp',
    isFeatured: true,
    sortOrder: 30,
  },
  {
    slug: 'necklaces',
    name: 'Necklaces',
    description: 'Pendants and statement pieces sketched from your idea.',
    imagePath: 'assets/designs/signature-collection.webp',
    isFeatured: false,
    sortOrder: 40,
  },
];

const ALL_GOLD_COLOURS = [
  { colour: 'yellow_gold', label: 'Yellow Gold', swatchHex: '#D6B768', isDefault: true, images: null },
  { colour: 'white_gold', label: 'White Gold', swatchHex: '#D8D8D3', isDefault: false, images: null },
  { colour: 'rose_gold', label: 'Rose Gold', swatchHex: '#C9907D', isDefault: false, images: null },
] as const;

const STANDARD_CUSTOMISATION = [
  'Choose your gold colour — yellow, white or rose.',
  'Discuss centre stone characteristics with your design consultant.',
  'Personalise proportions, engraving and finish.',
  'Receive your final quotation before any commitment.',
];

export const STATIC_DESIGNS: DesignContent[] = [
  {
    slug: 'floral-halo-ring',
    reference: 'KM-D-001',
    name: 'Floral Halo Ring',
    categorySlugs: ['rings'],
    productType: 'Ring',
    shortDescription:
      'A blooming halo of diamonds gathered around a brilliant centre stone.',
    description:
      'The Floral Halo Ring gathers petal-shaped clusters of diamonds around a single brilliant centre stone. The band sits low and comfortable, so the design reads as one quiet bloom from across the room. It is a starting point: your consultant will shape the centre stone, halo density and band width around your story and budget before the final quotation.',
    priceLine: 'Price on consultation',
    madeToOrder: true,
    isFeatured: true,
    isNewArrival: true,
    images: [
      {
        src: 'assets/designs/floral-halo-ring.webp',
        alt: 'Floral halo ring design with a brilliant centre stone surrounded by petal-shaped diamond clusters',
      },
      {
        src: 'assets/designs/signature-collection.webp',
        alt: 'Floral halo design styled alongside complementary diamond pieces from the signature collection',
      },
    ],
    colours: ALL_GOLD_COLOURS.map((c) => ({ ...c })),
    styleTags: ['halo', 'floral'],
    occasions: ['engagement', 'milestone'],
    customisation: STANDARD_CUSTOMISATION,
    seoTitle: 'Floral Halo Ring — Bespoke Design | Kiamora',
    seoDescription:
      'A floral halo of diamonds around a brilliant centre stone, made to order in yellow, white or rose gold. Price on consultation; delivered in 15–25 days.',
  },
  {
    slug: 'promise-solitaire',
    reference: 'KM-D-002',
    name: 'The Promise Solitaire',
    categorySlugs: ['rings'],
    productType: 'Ring',
    shortDescription:
      'One brilliant stone, one clean band — the quietest way to say forever.',
    description:
      'The Promise Solitaire keeps everything unnecessary away from the centre stone. A slender, polished band lifts a single brilliant diamond so light does all the talking. Proportions are decided with your consultant: stone shape, band thickness and setting height are refined together before crafting begins.',
    priceLine: 'Price on consultation',
    madeToOrder: true,
    isFeatured: true,
    isNewArrival: false,
    images: [
      {
        src: 'assets/designs/promise-hands.webp',
        alt: 'Solitaire ring design shown on joined hands during a consultation moment',
      },
    ],
    colours: ALL_GOLD_COLOURS.map((c) => ({ ...c })),
    styleTags: ['solitaire'],
    occasions: ['engagement', 'promise'],
    customisation: STANDARD_CUSTOMISATION,
    seoTitle: 'The Promise Solitaire — Bespoke Design | Kiamora',
    seoDescription:
      'A single brilliant diamond on a clean, polished band. Made to order in yellow, white or rose gold. Price on consultation; delivered in 15–25 days.',
  },
  {
    slug: 'diamond-tennis-bracelet',
    reference: 'KM-D-003',
    name: 'Diamond Tennis Bracelet',
    categorySlugs: ['bracelets'],
    productType: 'Bracelet',
    shortDescription:
      'A continuous line of matched brilliants, weighted to move with you.',
    description:
      'The Diamond Tennis Bracelet is a single, uninterrupted line of matched round diamonds in a secure setting, finished with a hidden clasp. Each stone is matched for size and brightness so the line reads evenly around the wrist. Length, total sparkle and setting style are finalised with your consultant.',
    priceLine: 'Price on consultation',
    madeToOrder: true,
    isFeatured: true,
    isNewArrival: false,
    images: [
      {
        src: 'assets/designs/tennis-bracelet.webp',
        alt: 'Diamond tennis bracelet design resting on warm stone',
      },
    ],
    colours: ALL_GOLD_COLOURS.map((c) => ({ ...c })),
    styleTags: ['tennis', 'everyday'],
    occasions: ['milestone', 'everyday'],
    customisation: STANDARD_CUSTOMISATION,
    seoTitle: 'Diamond Tennis Bracelet — Bespoke Design | Kiamora',
    seoDescription:
      'A matched line of brilliant diamonds in a secure, hidden-clasp setting. Made to order in yellow, white or rose gold. Price on consultation; delivered in 15–25 days.',
  },
  {
    slug: 'celebration-jewellery-set',
    reference: 'KM-D-004',
    name: 'Celebration Jewellery Set',
    categorySlugs: ['earrings', 'necklaces'],
    productType: 'Earrings & Necklace Set',
    shortDescription:
      'Matching floral studs and a pendant, designed to be worn together or apart.',
    description:
      'The Celebration Set pairs floral diamond studs with a pendant carrying the same motif, so the two pieces read as one idea. Wear them together for occasions or let either piece stand alone. Stone sizes, motif scale and chain length are shaped with your consultant during the design consultation.',
    priceLine: 'Price on consultation',
    madeToOrder: true,
    isFeatured: false,
    isNewArrival: true,
    images: [
      {
        src: 'assets/designs/celebration-portrait.webp',
        alt: 'Floral diamond earrings and pendant design worn together for a celebration',
      },
    ],
    colours: ALL_GOLD_COLOURS.map((c) => ({ ...c })),
    styleTags: ['floral', 'sets'],
    occasions: ['celebration', 'wedding'],
    customisation: STANDARD_CUSTOMISATION,
    seoTitle: 'Celebration Jewellery Set — Bespoke Design | Kiamora',
    seoDescription:
      'Matching floral diamond studs and pendant, designed to wear together or apart. Made to order in yellow, white or rose gold. Price on consultation; delivered in 15–25 days.',
  },
];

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
      supportingText: 'Designed around your story, made to order in 15–25 days.',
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
    imagePath: 'assets/designs/signature-collection.webp',
    imageAlt: 'Signature Kiamora diamond designs arranged together',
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
      'You begin with a WhatsApp consultation. We refine the design together, agree the final quotation, and only then begin crafting your piece. It is delivered within 15–25 days of approval.',
  },
  {
    question: 'How much does a design cost?',
    answer:
      'Every piece is price on consultation. Your final quotation depends on the design, stones, gold colour and personalisation you choose — there are no fixed catalogue prices.',
  },
  {
    question: 'How long does delivery take?',
    answer:
      'Made-to-order pieces are delivered in 15–25 days from design approval. Your consultant confirms the exact timeline before production begins.',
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
        body: 'Your finished piece is quality-checked, packaged and delivered in 15–25 days from approval.',
      },
    ],
  },
  about: {
    heading: 'Kiamora — yours by design',
    intro:
      'Kiamora is a bespoke jewellery house. We do not begin with a catalogue page; we begin with your story.',
    body: [
      'Every design you see here is a starting point. A floral halo becomes your engagement ring. A line of brilliants becomes an anniversary gift with your dates engraved where only you know.',
      'We work one-to-one over WhatsApp, refine the design together, agree a clear quotation, and deliver the finished piece in 15–25 days — made to order, made for you.',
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
        body: 'Made-to-order pieces are delivered in 15–25 days from design approval. Your consultant confirms the timeline before crafting begins.',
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
        body: 'Pieces are crafted specifically for you after approval and are delivered within the confirmed timeline of 15–25 days.',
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
