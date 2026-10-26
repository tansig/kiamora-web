import { TestBed } from '@angular/core/testing';
import type { SupabaseClient } from '@supabase/supabase-js';

import { SUPABASE_CLIENT } from '../supabase/supabase-client';
import { AuthService } from './auth.service';

const SESSION = {
  access_token: 'token',
  refresh_token: 'refresh',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 999999999999,
  user: { id: '11111111-1111-4111-8111-111111111111', email: 'admin@example.com' } as never,
} as never;

describe('AuthService', () => {
  let signInResponse: { error: { message: string } | null };
  let profileRow: Record<string, unknown> | null;

  function supabaseStub() {
    return {
      auth: {
        getSession: async () => ({ data: { session: SESSION } }),
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe: () => undefined } },
        }),
        signInWithPassword: async () => signInResponse,
        signOut: async () => ({ error: null }),
        resetPasswordForEmail: async () => ({ data: {}, error: null }),
        updateUser: async () => ({ data: { user: {} }, error: null }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: profileRow, error: null }),
          }),
        }),
      }),
    } as unknown as SupabaseClient;
  }

  beforeEach(() => {
    signInResponse = { error: null };
    profileRow = { full_name: 'Test Admin', role: 'super_admin', is_active: true, invitation_status: 'accepted' };

    TestBed.configureTestingModule({
      providers: [{ provide: SUPABASE_CLIENT, useFactory: supabaseStub }],
    });
  });

  function createService(): AuthService {
    return TestBed.inject(AuthService);
  }

  it('loads session and profile during initialisation', async () => {
    const auth = createService();

    await auth.ensureInitialized();

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isActiveAdmin()).toBe(true);
    expect(auth.role()).toBe('super_admin');
    expect(auth.fullName()).toBe('Test Admin');
  });

  it('clears profile state when no profile row exists', async () => {
    profileRow = null;
    const auth = createService();

    await auth.ensureInitialized();

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isActiveAdmin()).toBe(false);
    expect(auth.profile()).toBeNull();
  });

  it('maps credential failures to the neutral message', async () => {
    signInResponse = { error: { message: 'Invalid login credentials' } };
    const auth = createService();

    const error = await auth.signInWithPassword('nope@example.com', 'wrong-password');

    expect(error).toBe('Email or password is incorrect.');
  });

  it('returns the same neutral confirmation for password resets', async () => {
    const auth = createService();

    const message = await auth.requestPasswordReset('nobody@example.com', 'https://localhost/auth/callback');

    expect(message).toContain('If that email belongs to a Kiamora administrator');
  });
});
