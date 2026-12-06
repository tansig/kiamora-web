# Kiamora Project Status

**Last updated:** 6 December 2026  
**State:** Public kiamora.in release implemented and validated (static GitHub Pages build, admin disabled, content adapter in place). Supabase M2 checkpoint still pending. Deployment is a user action — not executed.

| Milestone | Status | Notes |
|---|---|---|
| 0. Manual readiness | Complete | Confirmed by user |
| 1. Application foundation | Complete | Angular 22.2.x, hybrid rendering, tokens, gates pass |
| 2. Supabase/Auth/RLS/Storage | Implementation complete — **checkpoint pending** | Migrations written but never applied to the linked project |
| 3. Public storefront | **Shipped as static release (see 6 Dec)** | Supabase-backed SSR variant deferred until M2 checkpoint completes |
| 4. Administrative portal | Pending | Admin disabled in release (`RELEASE_CONFIG.adminEnabled = false`); code intact |
| 5. Content and polish | Partial | Launch content shipped; catalogue PDFs + real photography pending |
| 6. Deployment and handover | Prepared | GH Pages workflow added; deployment is user-executed. Cloudflare Workers/SSR plan superseded for launch per user direction (documented deviation) |

## Confirmed decisions

- Personal project on a clean personal laptop.
- No reuse of company code, accounts, instructions, sessions or skills.
- Claude Code CLI is the implementation agent.
- Kiamora is a bespoke jewellery brand.
- Catalogue prices may be displayed as `As shown`.
- WhatsApp is the primary customer conversion.
- Secure Kiamora admin portal is in MVP scope.
- Supabase supplies PostgreSQL, Auth and Storage.
- Angular 22.x hybrid rendering is deployed to Cloudflare Workers.
- Multiple administrator users are managed by super admins through `/admin/users`.
- Products support Yellow Gold, White Gold and Rose Gold variants with multiple images per colour.
- Deep green, ivory and restrained gold visual direction.
- Diamond remains in the Kiamora emblem.
- **25 Oct:** The committed static coming-soon site stays untouched at the repository root; it remains the public face until the finished site is approved for cutover. The app is validated through a `*.workers.dev` test URL (requires one `wrangler login` from the user at deployment time).
- **25 Oct:** All milestones happen on the `ai-dev` branch; no merges to `main` without an explicit user request.
- **25 Oct:** All proposed dependencies are free/OFL; schema gap resolutions approved (style/occasion tags, Edge-Function admin directory, WhatsApp precedence, plus §7 items from the first-session report).
- **25 Oct:** All seed-document references to `GLM_5_3_FLASH_SETUP.md` removed; file deletion committed.

## Open decisions

- Final domain (CNAME in repo declares `kiamora.in`; confirm before cutover).
- Final WhatsApp number — `.env` currently holds a placeholder value that fails the digits-only format check (surfaced as a non-fatal startup warning; must be replaced with the real number before M3 wiring).
- Final logo asset filenames, launch products and approved photography, final legal wording (tracked in `CONTENT_PENDING.md`).

## Environment

- Windows 11 Pro; Node v26.8.1 (supported by Angular 22 engines), npm 11.19.0, git 2.55.0.
- Angular 22.2.x (core 22.2.3 / CLI+SSR 22.2.4), Material+CDK 22.2.4, TypeScript 6.0.2, Vitest 5 + jsdom, ESLint (angular-eslint), Prettier, Playwright (Chromium installed), zod 4, @supabase/supabase-js 2.118 + @supabase/ssr 0.12, self-hosted OFL fonts (@fontsource Cormorant Garamond + Manrope).
- Angular 22 SSR enforces an SSRF host allowlist (`security.allowedHosts`); currently `localhost`/`127.0.0.1`; production domains are appended at Milestone 6.

## Work log

### 16 October 2026

- Expanded scope from static storefront to database-backed storefront plus admin portal.
- Prepared new Claude CLI implementation pack.
- Revised the GUI stack to Angular 22.x and added user-management, UI specifications, mockups and colour-variant requirements.

### 25 October 2026 (session 1 — review)

- Executed `PROMPTS/00_FIRST_SESSION.md`: read all seed documents, inspected environment, reviewed all nine mockup screens, produced the M1–M6 file-level plan, DB/SECURITY gap review and mockup-to-route mapping.
- Updated seed-doc references after the GLM setup doc removal (committed).

### 25 October 2026 (session 2 — Milestone 1)

Files created/changed: `package.json`, `package-lock.json`, `angular.json`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.gitignore`, `scripts/generate-env.mjs`, `playwright.config.ts`, `e2e/smoke.spec.ts`, `src/index.html`, `src/styles.scss`, `src/styles/_tokens.scss`, `src/styles/_material-theme.scss`, `src/app/**` (root component, hybrid server routes, storefront/admin shells, not-found, home placeholder, admin login shell, dashboard skeleton, env validation, SEO title strategy, global error handler, unit specs).

- Scaffolded Angular 22.2.x (standalone, strict, SCSS, zoneless, SSR with hybrid render modes: server for public, client for `/admin/**`) into the repository without touching the coming-soon site or seed documents.
- Added approved dependencies: Material/CDK (admin only), Supabase client + SSR helpers, zod, self-hosted OFL fonts, Playwright, ESLint, Prettier.
- Implemented design tokens from `UI_SPECS.md`, Material M3 forest theme for admin, Kiamora-typed `km-*` selectors.
- Implemented zod-validated `PUBLIC_*` environment pipeline (`scripts/generate-env.mjs` → gitignored generated module; empty values warn, malformed values warn; Supabase-ready hard check reserved for M2 consumers).
- Commands run: `npm install`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` — **all pass** (9 unit tests, 3 Playwright smoke tests, production build with SSR; SSR output verified server-rendered; unknown-host requests rejected 400).
- Fixes made during gating: route order (storefront `**` was shadowing `/admin/login`), semantic `h1` inside the Material login card (heading role for a11y/e2e), strictTemplates union type in admin nav, `@angular/animations` not required (Material 22 is CSS-animation based).
- Known deferrals: unknown routes render the not-found page with HTTP 200 — proper 404 status is scheduled with the M3 SEO work; favicon/emblem placeholders until approved brand assets (M5).

### 6 December 2026 (public kiamora.in release)

User-directed static production release from the existing Angular implementation (original SPEC routes for collections/products, Workers+SSR deployment and the admin portal intentionally deferred; deviation recorded here with user approval).

- **Content seam**: `core/content/` — `ContentRepository` interface (`CONTENT_REPOSITORY` injection token), `static-content.repository.ts` + `static-content.data.ts` (version-controlled launch content) and generated `downloads.generated.ts` availability flags. A future Supabase repository replaces the provider; no UI rewrites.
- **Routes shipped**: `/`, `/designs`, `/designs/:slug` (4 prerendered designs), `/bespoke`, `/about`, `/guide`, `/faq`, `/contact`, `/privacy`, `/terms`, explicit `/404` + wildcard. Admin routes compiled out of this release (`RELEASE_CONFIG.adminEnabled = false`); auth/RLS code untouched. `/admin` verifies as a 404.
- **Release content rules honoured**: every design "Price on consultation" (unit-tested: no prices in content data), delivery 15–25 days, WhatsApp 918588809456 (unit-tested + verified in built HTML), no fabricated testimonials/certifications, DT Diamonds removed from public output (scan passes), emblem = approved diamond-present `kiamora-logo.svg`.
- **Accessibility**: carousel arrows/dots/keyboard/swipe, autoplay pauses on hover/focus/hidden/reduced-motion, LCP-prioritised first slide, gold selector with swatch+text+`aria-pressed`, mobile drawer with Escape/close, skip links, 44px targets.
- **Downloads**: `Designs Delivered` catalogue and Kiamora Guide buttons auto-fall-back to "request on WhatsApp" until real PDFs are placed at `public/downloads/designs-delivered-catalogue.pdf` / `public/downloads/kiamora-guide.pdf` (build detects presence — no placeholder ever ships publicly).
- **Static Pages pipeline**: `build:pages` (outputMode static, ssr:false, per-route prerender incl. design slugs) → `prepare-pages.mjs` (CNAME `.nojekyll` `404.html`) → `generate-sitemap.mjs` (14 URLs from actual output) → `verify-release.mjs` (**31 checks, all pass**: routes, deep-link refresh behaviour, WhatsApp links, CNAME content, sitemap/robots, canonical URLs, admin absence, secret + DT scan over all text output). GitHub Actions workflow `deploy-pages.yml` (typecheck/lint/test gates → build → verify → deploy; push to main or manual dispatch only).
- **SEO**: per-route titles/descriptions/OG via `KiamoraTitleStrategy`, canonical pinned to `https://kiamora.in` via `RELEASE_CONFIG.siteUrl` (never local .env), Organisation JSON-LD, OG image, sitemap, robots (blocks /admin).
- **Images**: sharp-optimised WebP (26–145KB, originals never shipped), lazy-loaded below the fold, committed to `public/assets/`.
- **Bugs found by validation and fixed**: required route input read during construction broke prerender (moved to effect); computed signal bound without `()` in templates emitted function-source into prerendered href (2 occurrences fixed); canonical leaked local .env value (pinned to release config); carousel dots are `role="tab"` (test corrected); drawer focus lint rule satisfied.
- **Gates (final run)**: typecheck ✅ · lint ✅ · **31 unit tests** ✅ · hybrid build ✅ · static pages build ✅ · **release verification 31/31** ✅ · **e2e 7/7** ✅. Working tree committed on `ai-dev`; **not merged to main; not deployed** — user executes review → preview → merge/deploy.

### 6 December 2026 (brand kit integration, later same day)

User supplied the official Vendor Brand Kit v2.0 (`ignore/Kiamora_Vendor_Brand_Kit/02_Website`, untracked) and asked for full adoption.

- **User decision (recorded):** the kit logos visibly include the "By DT Diamonds" endorsement line. The user chose to **keep it** on kiamora.in, superseding the 6 Dec release instruction to strip DT branding. The release scan now exempts only the three official logo files (`logo.svg`, `logo-on-dark.svg`, `favicon.svg`) from the DT check; every other file stays strictly clean. Vendor originals in `ignore/` untouched.
- **Adopted:** kit logos (`logo.svg` header on ivory, `logo-on-dark.svg` footer on espresso — replacing the interim inline emblem), full favicon set (`favicon.svg`, `favicon.ico`, icon-180/192/512 with apple-touch link), brand palette (emerald `#123D32` → brand primary, gold unchanged `#C6A66B`, ivory `#F7F3EA` canvas, charcoal `#252525` text), theme-color → emerald, JSON-LD logo/slogan, tagline updated to the kit's exact "Yours, By Design."
- **Provenance:** tracked source copies in `assets/brand/` (logos, favicons, `brand-tokens.css/json`); runtime copies under `public/`; `optimize-images.mjs` regenerates public copies from `assets/brand/`. Old interim emblem removed.
- **Gates:** typecheck ✅ · lint ✅ · unit tests ✅ · static build ✅ · **release verification 36/36** (incl. brand assets served + DT scan with documented exemption) · **e2e 7/7** ✅. Committed on `ai-dev`; push/deploy is the user's call.

## Pending user actions (unchanged + new)

1. M2 Supabase checkpoint (`supabase/M2_MANUAL_CHECKPOINT.md`) — still open; blocks the DB-backed admin portal and the future Supabase content repository swap.
2. Provide real `Designs Delivered` catalogue + Kiamora Guide PDFs (drop into `public/downloads/` with the exact filenames above).
3. Replace concept photography and confirm final design names/references in `static-content.data.ts` when approved catalogue assets arrive.
4. Final legal review of `/privacy` and `/terms` drafts.
5. GitHub repository → Settings → Pages → Source: **GitHub Actions** (one-time, before first deploy).
6. Optional: set the real WhatsApp number in `.env` (release currently reads it from the version-controlled content adapter).

### 26 October 2026 (Milestone 2)
Files created/changed: `supabase/config.toml`, `supabase/migrations/2026102600{00..08}*.sql` (extensions, helpers, admin tables + last-super-admin trigger, catalogue tables + publication rules, content tables, audit log, RLS policies, storage buckets/policies, safe seed), `supabase/tests/rls-policy.test.sql`, `supabase/functions/admin-directory/index.ts`, `supabase/M2_MANUAL_CHECKPOINT.md`, `src/server.ts` (passes `{req,res}` as REQUEST_CONTEXT), `src/app/core/supabase/*` (hand-authored database types, browser client with PKCE, SSR client with HTTP-only cookies), `src/app/core/auth/*` (AuthService, admin/guest/session/super-admin guards + specs), `src/app/features/admin/auth/{login,callback,forgot-password,update-password}/*`, admin shell (real profile + logout), route wiring.

- Security design implemented: RLS on every table with revokes-first; `is_active_admin()`/`is_active_super_admin()` security-definer helpers avoid policy recursion; anonymous reads limited to published/active/live/visible rows; no public write path for invitations or audit log; publication rules enforced by trigger so no client can publish an incomplete product; storage buckets cap uploads at 5 MiB with a MIME allowlist; Edge Function re-verifies JWT + super-admin role via RLS and uses the service role only internally.
- Approved gap fixes included: `style_tags`/`occasions` array columns with GIN indexes, carousel `content_position`, case-insensitive uniqueness via `lower()`/`upper()` indexes, single-row `site_settings` with `check (id = 1)`.
- Environment finding: Docker is absent and the npm `npx supabase` wrapper crashes on this machine (`spawn UNKNOWN`), so migrations could not be executed locally — the apply/test gate moves to the manual checkpoint (`winget install Supabase.CLI` is the fix). The policy matrix is automatable via `supabase/tests/rls-policy.test.sql`.
- Commands run: `npm install cookie`; `npm run typecheck`, `npm run lint`, `npm test` (19/19), `npm run build`, `npm run test:e2e` (3/3) — **all pass**.
- Fixes made during gating: `@supabase/ssr` does not re-export `SupabaseClient` (import from supabase-js), guard results are `UrlTree`s (spec assertions updated), Vitest uses `vi.spyOn`, PKCE `code` exchange placed in `/auth/callback`, resend-invitation rewritten to respect the auth-user cascade (profile row is deleted and recreated with the new identity).

## Next action

User executes `supabase/M2_MANUAL_CHECKPOINT.md`: review SQL → install CLI + `db push` → run `supabase/tests/rls-policy.test.sql` → configure Auth (no sign-ups, redirect URLs) → create the first super admin → deploy + verify the Edge Function. Milestone 3 starts after migrations are applied and the first admin signs in.
