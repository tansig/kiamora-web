# Kiamora Project Status

**Last updated:** 25 October 2026  
**State:** Milestone 1 (application foundation) complete and validated. Milestone 2 next.

| Milestone | Status | Notes |
|---|---|---|
| 0. Manual readiness | Complete | Confirmed by user (Supabase project and Cloudflare account exist; `.env` populated) |
| 1. Application foundation | **Complete** | Angular 22.2.x scaffolded; all gates pass; e2e smoke green |
| 2. Supabase/Auth/RLS/Storage | Next | Schema gap resolutions approved; manual SQL review checkpoint before linking project |
| 3. Public storefront | Pending | Database-backed, SSR; add proper 404 status code here |
| 4. Administrative portal | Pending | Product/category/content CRUD |
| 5. Content and polish | Pending | Customer assets non-blocking |
| 6. Deployment and handover | Pending | Cloudflare Workers preview first; production domain keeps coming-soon page until cutover approval |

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

## Next action

Begin Milestone 2: Supabase local structure, timestamped migrations (tables, constraints, RLS, storage policies, triggers incl. last-super-admin guard, audit log), seed data, typed Supabase browser/server clients with cookie sessions, auth guards and login/callback/reset flows, and the policy allow/deny test matrix. Manual checkpoint: the user reviews the SQL before it is applied to the linked Supabase project and creates/invites the first super admin.
