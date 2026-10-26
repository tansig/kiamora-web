import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/**
 * Server-verified authorisation lives in RLS; these guards are the routing
 * layer that keeps unauthenticated or inactive users out of the admin UI
 * (SECURITY.md control 9 — both layers are required).
 */
export const adminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ensureInitialized();

  if (auth.isAuthenticated() && auth.isActiveAdmin()) {
    return true;
  }

  return router.createUrlTree(['/admin/login'], { queryParams: { next: state.url } });
};

/** Keeps authenticated, active administrators away from the login page. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ensureInitialized();

  if (auth.isAuthenticated() && auth.isActiveAdmin()) {
    return router.createUrlTree(['/admin']);
  }

  return true;
};

/** A recovery/invitation session must be able to set a password even before
 * the profile has been approved, so this only checks authentication. */
export const sessionGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ensureInitialized();

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/admin/login'], { queryParams: { next: state.url } });
};

/** Super-admin-only areas (/admin/users arrives in Milestone 4). */
export const superAdminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ensureInitialized();

  if (auth.role() === 'super_admin') {
    return true;
  }

  return router.createUrlTree(['/admin'], { queryParams: { denied: state.url } });
};
