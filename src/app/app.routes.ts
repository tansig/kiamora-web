import { Routes } from '@angular/router';

import { RELEASE_CONFIG } from './core/config/release-config';
import { adminGuard, guestGuard, sessionGuard } from './core/auth/admin.guard';

// Route order matters: the storefront shell owns the `**` wildcard, so any
// route registered after it must come first.
export const routes: Routes = [
  // ------------------------------------------------------------------
  // Administrative portal — DISABLED in the public release
  // (RELEASE_CONFIG.adminEnabled = false) until the backend is verified.
  // The auth code, guards and Milestone 2 work remain intact for re-enable.
  // ------------------------------------------------------------------
  ...(RELEASE_CONFIG.adminEnabled
    ? ([
        {
          path: 'admin/login',
          title: 'Administrator sign in — Kiamora',
          data: { description: 'Kiamora administrators sign in with invited email accounts.' },
          canActivate: [guestGuard],
          loadComponent: () =>
            import('./features/admin/auth/login/admin-login.component').then(
              (m) => m.AdminLoginComponent,
            ),
        },
        {
          path: 'admin/forgot-password',
          title: 'Reset administrator password — Kiamora',
          loadComponent: () =>
            import('./features/admin/auth/forgot-password/forgot-password.component').then(
              (m) => m.ForgotPasswordComponent,
            ),
        },
        {
          path: 'admin/update-password',
          title: 'Choose a new password — Kiamora',
          canActivate: [sessionGuard],
          loadComponent: () =>
            import('./features/admin/auth/update-password/update-password.component').then(
              (m) => m.UpdatePasswordComponent,
            ),
        },
        {
          path: 'auth/callback',
          title: 'Signing in — Kiamora',
          loadComponent: () =>
            import('./features/admin/auth/callback/auth-callback.component').then(
              (m) => m.AuthCallbackComponent,
            ),
        },
        {
          path: 'admin',
          canActivate: [adminGuard],
          loadComponent: () =>
            import('./core/layout/admin-shell/admin-shell.component').then(
              (m) => m.AdminShellComponent,
            ),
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
      ] as Routes)
    : []),

  // ------------------------------------------------------------------
  // Public storefront — kiamora.in release
  // ------------------------------------------------------------------
  {
    path: '',
    loadChildren: () =>
      import('./core/layout/storefront-shell/storefront-shell.routes').then(
        (m) => m.STOREFRONT_ROUTES,
      ),
  },
];
