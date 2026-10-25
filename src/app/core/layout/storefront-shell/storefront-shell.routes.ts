import { Routes } from '@angular/router';

import { StorefrontShellComponent } from './storefront-shell.component';

export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    component: StorefrontShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('../../../features/home/home.component').then((m) => m.HomeComponent),
        title: 'Kiamora — Jewellery that celebrates you',
        data: {
          description:
            '[CONTENT REQUIRED] Kiamora bespoke jewellery homepage description pending approval.',
        },
      },
      {
        path: '**',
        loadComponent: () =>
          import('../not-found/not-found.component').then((m) => m.NotFoundComponent),
        title: 'Page not found — Kiamora',
        data: {
          description: 'The page you requested could not be found.',
        },
      },
    ],
  },
];
