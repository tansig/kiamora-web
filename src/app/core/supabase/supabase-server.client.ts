import { inject, REQUEST_CONTEXT } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServerClient, type CookieOptionsWithName } from '@supabase/ssr';
import { parseCookie, stringifySetCookie, type SetCookie } from 'cookie';

import { assertSupabaseEnvReady, publicEnv } from '../env/public-env';
import type { Database } from './database.types';

/**
 * Minimal shape of the request context the Express SSR handler passes through
 * (see src/server.ts). Keeps this module decoupled from Express types.
 */
interface ServerRequestContext {
  req: { headers: Record<string, string | string[] | undefined> };
  res: {
    append: (field: 'Set-Cookie', value: string | string[]) => unknown;
  };
}

/**
 * Server-side Supabase client for SSR routes. Sessions travel in HTTP-only
 * cookies that only this server context can set (SECURITY.md control 13).
 */
export function createSupabaseServerClient(): SupabaseClient<Database> {
  const context = inject(REQUEST_CONTEXT) as ServerRequestContext | undefined;

  if (!context?.req || !context?.res) {
    throw new Error('Supabase server client is only available during server-side rendering.');
  }

  assertSupabaseEnvReady();

  const cookieHeader = context.req.headers['cookie'];
  const rawCookie = Array.isArray(cookieHeader) ? cookieHeader.join('; ') : (cookieHeader ?? '');

  return createServerClient<Database>(
    publicEnv.PUBLIC_SUPABASE_URL,
    publicEnv.PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: { flowType: 'pkce' },
      cookies: {
        getAll() {
          const parsed = parseCookie(rawCookie);
          return Object.entries(parsed)
            .filter((entry): entry is [string, string] => entry[1] !== undefined)
            .map(([name, value]) => ({ name, value }));
        },
        setAll(cookiesToSet) {
          const serialized = cookiesToSet.map(({ name, value, options }) =>
            stringifySetCookie({ name, value, ...options } as SetCookie),
          );
          context.res.append('Set-Cookie', serialized);
        },
      },
    },
  );
}

export type { CookieOptionsWithName };
