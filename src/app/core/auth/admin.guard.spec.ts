import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { AuthService } from './auth.service';
import { adminGuard, superAdminGuard } from './admin.guard';

describe('admin guards', () => {
  let authenticated: ReturnType<typeof signal<boolean>>;
  let activeAdmin: ReturnType<typeof signal<boolean>>;
  let role: ReturnType<typeof signal<string | null>>;

  const authStub: unknown = {
    ensureInitialized: () => Promise.resolve(),
    isAuthenticated: () => authenticated(),
    isActiveAdmin: () => activeAdmin(),
    role: () => role(),
  };

  const state = { url: '/admin' } as RouterStateSnapshot;

  beforeEach(() => {
    authenticated = signal(false);
    activeAdmin = signal(false);
    role = signal<string | null>(null);

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    });
  });

  it('redirects anonymous visitors to the login page preserving the destination', async () => {
    const result = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, state),
    );

    expect((result as UrlTree).toString()).toBe('/admin/login?next=%2Fadmin');
  });

  it('admits active administrators', async () => {
    authenticated.set(true);
    activeAdmin.set(true);

    const result = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, state),
    );

    expect(result).toBe(true);
  });

  it('blocks inactive administrators even with a session', async () => {
    authenticated.set(true);
    activeAdmin.set(false);

    const result = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, state),
    );

    expect((result as UrlTree).toString()).toBe('/admin/login?next=%2Fadmin');
  });

  it('sends non-super-admins away from super-admin-only areas', async () => {
    authenticated.set(true);
    activeAdmin.set(true);
    role.set('content_admin');

    const result = await TestBed.runInInjectionContext(() =>
      superAdminGuard({} as ActivatedRouteSnapshot, state),
    );

    expect((result as UrlTree).toString()).toBe('/admin?denied=%2Fadmin');
  });

  it('admits super admins to super-admin-only areas', async () => {
    authenticated.set(true);
    activeAdmin.set(true);
    role.set('super_admin');

    const result = await TestBed.runInInjectionContext(() =>
      superAdminGuard({} as ActivatedRouteSnapshot, state),
    );

    expect(result).toBe(true);
  });
});
