import { Routes } from '@angular/router';

// Admin routes must precede the storefront: its `**` wildcard would otherwise
// win the first-match evaluation for every /admin path.
export const routes: Routes = [
  {
    path: 'admin/login',
    title: 'Administrator sign in — Kiamora',
    data: { description: 'Kiamora administrators sign in with invited email accounts.' },
    loadComponent: () =>
      import('./features/admin/auth/login/admin-login.component').then(
        (m) => m.AdminLoginComponent,
      ),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./core/layout/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Dashboard — Kiamora administration',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
    ],
  },
  {
    path: '',
    loadChildren: () =>
      import('./core/layout/storefront-shell/storefront-shell.routes').then(
        (m) => m.STOREFRONT_ROUTES,
      ),
  },
];
