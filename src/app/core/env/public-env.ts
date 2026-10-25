import { z } from 'zod';

import { GENERATED_PUBLIC_ENV } from './env.generated';

// Public values only. Secret configuration must never appear here or in any
// PUBLIC_* variable — see ENVIRONMENT_VARIABLES.md.
const publicEnvSchema = z.object({
  PUBLIC_SUPABASE_URL: z.string(),
  PUBLIC_SUPABASE_ANON_KEY: z.string(),
  PUBLIC_SITE_URL: z.string(),
  PUBLIC_WHATSAPP_NUMBER: z.string(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

const HTTP_URL_PATTERN = /^https?:\/\//;
const WHATSAPP_PATTERN = /^\d*$/;

export interface PublicEnvReport {
  readonly env: PublicEnv;
  /** Non-empty values that are malformed. Fatal once the value is consumed. */
  readonly issues: readonly string[];
  /** Expected values that are still empty because the business has not supplied them. */
  readonly warnings: readonly string[];
}

const EXPECTED_NON_EMPTY: readonly (keyof PublicEnv)[] = [
  'PUBLIC_SUPABASE_URL',
  'PUBLIC_SUPABASE_ANON_KEY',
  'PUBLIC_SITE_URL',
];

export function parsePublicEnv(raw: PublicEnv): PublicEnvReport {
  const parsed = publicEnvSchema.parse(raw);
  const issues: string[] = [];
  const warnings: string[] = [];

  for (const key of ['PUBLIC_SUPABASE_URL', 'PUBLIC_SITE_URL'] as const) {
    const value = parsed[key];

    if (value !== '' && !HTTP_URL_PATTERN.test(value)) {
      issues.push(`${key} must be an absolute http(s) URL.`);
    }
  }

  if (
    parsed.PUBLIC_WHATSAPP_NUMBER !== '' &&
    !WHATSAPP_PATTERN.test(parsed.PUBLIC_WHATSAPP_NUMBER)
  ) {
    issues.push(
      'PUBLIC_WHATSAPP_NUMBER must be digits only, international format without + or spaces.',
    );
  }

  for (const key of EXPECTED_NON_EMPTY) {
    if (parsed[key] === '') {
      warnings.push(`[env] ${key} is empty — expected before Supabase integration (Milestone 2).`);
    }
  }

  return { env: parsed, issues, warnings };
}

function loadPublicEnv(): PublicEnv {
  const report = parsePublicEnv(GENERATED_PUBLIC_ENV);

  for (const warning of report.warnings) {
    console.warn(warning);
  }

  for (const issue of report.issues) {
    console.warn(`[env] ${issue} Update .env and run \`npm run env:generate\`.`);
  }

  return report.env;
}

/** Validated public environment values, parsed once at first import. */
export const publicEnv: PublicEnv = loadPublicEnv();

/** Hard readiness check for consumers that cannot work without Supabase (Milestone 2+). */
export function assertSupabaseEnvReady(): void {
  if (!publicEnv.PUBLIC_SUPABASE_URL || !publicEnv.PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase configuration is missing. Set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY in .env, then run `npm run env:generate`.',
    );
  }
}
