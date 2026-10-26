import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Session } from '@supabase/supabase-js';

import { createSupabaseBrowserClient, SUPABASE_CLIENT } from '../supabase/supabase-client';
import type { Database } from '../supabase/database.types';

export interface AdminProfile {
  full_name: string;
  role: 'super_admin' | 'content_admin';
  is_active: boolean;
  invitation_status: 'pending' | 'accepted' | 'expired' | 'revoked';
}

const GENERIC_CREDENTIAL_ERROR = 'Email or password is incorrect.';
const GENERIC_RESET_CONFIRMATION =
  'If that email belongs to a Kiamora administrator, password reset instructions are on their way.';

type SupabaseClient = import('@supabase/supabase-js').SupabaseClient<Database>;

/**
 * Session and administrator-profile state for the admin portal.
 *
 * The service is browser-first: the admin experience is client-rendered, and
 * RLS remains the enforcement layer for every query regardless of UI state.
 * Error messages never reveal whether an email exists (ADMIN_REQUIREMENTS §1).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly clientToken = inject(SUPABASE_CLIENT, { optional: true });

  private initPromise: Promise<void> | null = null;
  private clientInstance: SupabaseClient | null = null;

  readonly session = signal<Session | null>(null);
  readonly profile = signal<AdminProfile | null>(null);
  readonly initialized = signal(false);

  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly isActiveAdmin = computed(() => this.profile()?.is_active === true);
  readonly role = computed(() => (this.isActiveAdmin() ? (this.profile()?.role ?? null) : null));
  readonly fullName = computed(() => this.profile()?.full_name ?? null);

  private client(): SupabaseClient {
    if (this.clientInstance === null) {
      this.clientInstance = this.clientToken ?? createSupabaseBrowserClient();
    }
    return this.clientInstance;
  }

  /** Idempotent bootstrap: session, profile and auth-state subscription. */
  ensureInitialized(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return Promise.resolve();
    }

    this.initPromise ??= (async () => {
      const client = this.client();

      const { data } = await client.auth.getSession();
      this.session.set(data.session ?? null);
      await this.refreshProfile(data.session?.user?.id ?? null);

      void client.auth.onAuthStateChange((_event, nextSession) => {
        this.session.set(nextSession);
        void this.refreshProfile(nextSession?.user?.id ?? null);
      });

      this.initialized.set(true);
    })();

    return this.initPromise;
  }

  async refreshProfile(userId: string | null): Promise<void> {
    if (!userId) {
      this.profile.set(null);
      return;
    }

    const { data, error } = await this.client()
      .from('admin_profiles')
      .select('full_name, role, is_active, invitation_status')
      .eq('id', userId)
      .maybeSingle();

    this.profile.set(error || !data ? null : (data as AdminProfile));
  }

  /** Returns null on success, otherwise a user-safe message. */
  async signInWithPassword(email: string, password: string): Promise<string | null> {
    const { error } = await this.client().auth.signInWithPassword({ email, password });

    if (error) {
      console.warn('[auth] sign-in rejected:', error.message);
      return GENERIC_CREDENTIAL_ERROR;
    }

    return null;
  }

  async signOut(): Promise<void> {
    await this.client().auth.signOut();
    this.session.set(null);
    this.profile.set(null);
  }

  /** Always resolves with the same neutral confirmation regardless of account existence. */
  async requestPasswordReset(email: string, redirectTo: string): Promise<string> {
    try {
      await this.client().auth.resetPasswordForEmail(email, { redirectTo });
    } catch (error) {
      console.warn('[auth] reset request issue:', error);
    }
    return GENERIC_RESET_CONFIRMATION;
  }

  /** Returns null on success, otherwise a user-safe message. */
  async updatePassword(newPassword: string): Promise<string | null> {
    const { error } = await this.client().auth.updateUser({ password: newPassword });
    return error ? 'The password could not be updated. Request a new reset link.' : null;
  }

  /** Exchanges the PKCE `code` from email links for a cookie session. */
  async exchangeCodeForSession(code: string): Promise<string | null> {
    const { error } = await this.client().auth.exchangeCodeForSession(code);
    return error ? error.message : null;
  }
}
