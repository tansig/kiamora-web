import { Routes } from '@angular/router';

import { StorefrontShellComponent } from './storefront-shell.component';

/**
 * Public storefront routes for the kiamora.in release.
 * All children render inside the storefront shell (header/footer).
 * The `**` wildcard must stay last within these children.
 */
export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    component: StorefrontShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('../../../features/public/home/home.page').then((m) => m.HomePage),
        title: 'Kiamora — Bespoke Diamond Jewellery, Yours by Design',
        data: {
          description:
            'Kiamora designs bespoke diamond jewellery around your story — rings, bracelets, earrings and sets, made to order and delivered in 15–25 days. Price on consultation.',
        },
      },
      {
        path: 'designs',
        loadComponent: () =>
          import('../../../features/public/designs/designs.page').then((m) => m.DesignsPage),
        title: 'Designs — Bespoke Catalogue | Kiamora',
        data: {
          description:
            'Browse Kiamora bespoke designs — solitaires, halos, tennis bracelets and celebration sets in yellow, white or rose gold. Every piece made to order; price on consultation.',
        },
      },
      {
        path: 'bespoke',
        loadComponent: () =>
          import('../../../features/public/bespoke/bespoke.page').then((m) => m.BespokePage),
        title: 'The Bespoke Journey | Kiamora',
        data: {
          description:
            'From WhatsApp consultation to design refinement, quotation, crafting and delivery in 15–25 days — the Kiamora bespoke journey.',
        },
      },
      {
        path: 'about',
        loadComponent: () =>
          import('../../../features/public/about/about.page').then((m) => m.AboutPage),
        title: 'About Kiamora | Yours by Design',
        data: {
          description:
            'Kiamora is a bespoke jewellery house — designs are starting points, refined with you and made to order.',
        },
      },
      {
        path: 'guide',
        loadComponent: () =>
          import('../../../features/public/guide/guide.page').then((m) => m.GuidePage),
        title: 'The Kiamora Guide | Kiamora',
        data: {
          description:
            'The Kiamora guide: starting a design, gold colours, pricing on consultation, delivery in 15–25 days and jewellery care. Download the PDF guide.',
        },
      },
      {
        path: 'faq',
        loadComponent: () =>
          import('../../../features/public/faq/faq.page').then((m) => m.FaqPage),
        title: 'Frequently Asked Questions | Kiamora',
        data: {
          description:
            'Answers about bespoke ordering, pricing on consultation, gold colours, delivery times and care.',
        },
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('../../../features/public/contact/contact.page').then((m) => m.ContactPage),
        title: 'Contact — WhatsApp Consultation | Kiamora',
        data: {
          description:
            'Reach a Kiamora design consultant directly on WhatsApp. Personal replies, no obligation.',
        },
      },
      {
        path: 'privacy',
        loadComponent: () =>
          import('../../../features/public/privacy/privacy.page').then((m) => m.PrivacyPage),
        title: 'Privacy Policy | Kiamora',
        data: {
          description: 'How Kiamora handles the details you share during a bespoke jewellery enquiry.',
        },
      },
      {
        path: 'terms',
        loadComponent: () =>
          import('../../../features/public/terms/terms.page').then((m) => m.TermsPage),
        title: 'Terms of Use | Kiamora',
        data: {
          description: 'Terms for using the Kiamora website and understanding the bespoke enquiry process.',
        },
      },
      {
        path: 'designs/:slug',
        loadComponent: () =>
          import('../../../features/public/designs/design-detail.page').then(
            (m) => m.DesignDetailPage,
          ),
      },
      {
        path: '404',
        loadComponent: () =>
          import('../not-found/not-found.component').then((m) => m.NotFoundComponent),
        title: 'Page not found — Kiamora',
        data: { description: 'The page you requested could not be found.' },
      },
      {
        path: '**',
        loadComponent: () =>
          import('../not-found/not-found.component').then((m) => m.NotFoundComponent),
        title: 'Page not found — Kiamora',
        data: { description: 'The page you requested could not be found.' },
      },
    ],
  },
];
