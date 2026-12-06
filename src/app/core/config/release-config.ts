/**
 * Release-level switches for the public kiamora.in launch.
 *
 * adminEnabled: the administrative portal is mid-implementation and its
 * Supabase migrations have not been applied. It is disabled from routing in
 * this release so no incomplete admin surface is reachable. Flip to true when
 * Milestone 4 ships and the backend is verified.
 *
 * siteUrl: the canonical production origin. Version-controlled on purpose —
 * canonical/OG URLs must never depend on a local developer's .env.
 */
export const RELEASE_CONFIG = {
  adminEnabled: false,
  siteUrl: 'https://kiamora.in',
} as const;
