import { InjectionToken, Provider } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';

import { assertSupabaseEnvReady, publicEnv } from '../env/public-env';
import type { Database } from './database.types';

export const SUPABASE_CLIENT = new InjectionToken<SupabaseClient<Database>>('SUPABASE_CLIENT');

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Browser-side Supabase client using the publishable/anonymous key with RLS as
 * the enforcement layer. Singleton: supabase-js warns on multiple GoTrue
 * instances. PKCE flow so email invite/recovery links return a `?code=` that
 * the /auth/callback route can exchange server-trustfully.
 */
export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  assertSupabaseEnvReady();

  browserClient ??= createBrowserClient<Database>(
    publicEnv.PUBLIC_SUPABASE_URL,
    publicEnv.PUBLIC_SUPABASE_ANON_KEY,
    { auth: { flowType: 'pkce' } },
  );

  return browserClient;
}

export function provideSupabaseClient(): Provider {
  return { provide: SUPABASE_CLIENT, useFactory: createSupabaseBrowserClient };
}
