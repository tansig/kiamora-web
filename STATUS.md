# Kiamora Project Status

**Last updated:** 25 October 2026  
**State:** Seed pack reviewed and verified; environment inspected; implementation not started.

| Milestone | Status | Notes |
|---|---|---|
| 0. Manual readiness | Mostly complete | GitHub repo, tooling and local `.env` verified; Supabase/Cloudflare account status to be confirmed by user |
| 1. Application foundation | Pending | Ready to start after two repository decisions (coming-soon site, GLM doc deletion) |
| 2. Supabase/Auth/RLS/Storage | Pending | Schema gap decisions proposed (filters, admin directory, last-super-admin trigger) |
| 3. Public storefront | Pending | Database-backed, SSR |
| 4. Administrative portal | Pending | Product/category/content CRUD |
| 5. Content and polish | Pending | Customer assets non-blocking |
| 6. Deployment and handover | Pending | Cloudflare Workers preview first |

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

## Open decisions

- Final domain (CNAME in repo already declares `kiamora.in`; confirm ownership and go-live intent).
- Final WhatsApp number and enquiry email.
- Final logo asset filenames.
- Launch products and approved photography.
- Final legal wording.
- **New (25 Oct):** fate of the committed static coming-soon site at repository root before Angular scaffolding.
- **New (25 Oct):** commit or restore the local deletion of `GLM_5_3_FLASH_SETUP.md` (still referenced by four seed documents).

## Environment findings (25 October 2026)

Tools:

- Windows 11 Pro; Git Bash shell. Node v26.8.1, npm 11.19.0, git 2.55.0.
- Angular CLI not installed globally (fine; `npx @angular/cli@22` will be used).
- npm registry: `@angular/core` latest stable is **22.2.3**; `@angular/cli` 22.2.4; `@angular/ssr` 22.2.4; `@angular/material` 22.2.4. Angular 22.x engines explicitly allow Node `>=26.0.0`, so the installed Node 26.8.1 is supported.
- Other surveyed versions: `@supabase/supabase-js` 2.118.0, `@supabase/ssr` 0.12.7, `supabase` CLI 2.122.0, `zod` 4.6.7, `angular-eslint` 22.6.0, `@playwright/test` 1.64.1, `vitest` 5.0.5, `@cloudflare/vite-plugin` 1.65.0.

Repository:

- Remote: `github.com/tansig/kiamora-web`, branches `main` and `ai-dev` (current). Seed docs assume a repo named `kiamora-website`; minor documentation drift only.
- A static "coming soon" website (`index.html`, `styles.css`, `assets/`, `CNAME` → `kiamora.in`, `.nojekyll`, `README_DEPLOY.md`) was committed on top of the seed pack. It conflicts with scaffolding the Angular application at the repository root and needs a user decision.
- `GLM_5_3_FLASH_SETUP.md` is deleted in the working tree (uncommitted). Git history shows it contained only placeholder values (no committed secrets). It is still referenced by `START_HERE.md`, `STEP_0_MANUAL_SETUP.md`, `README.md` and `MANIFEST.md`.
- `.gitignore` contains a stale `.astro/` entry from an earlier plan; harmless, will be cleaned during Milestone 1.
- `.env` exists locally with the four public variable names populated; it is ignored by Git and its values were not read. `.env.example` matches `ENVIRONMENT_VARIABLES.md`.
- `mockups/` complete (9 screens in SVG+PNG, concept assets, approved reference direction) and matches the `MANIFEST.md` inventory. `assets/placeholders/README.md` exists.

Consistency review:

- `SPEC.md`, `PLAN.md`, `DATABASE_DESIGN.md`, `SECURITY.md`, `UI_SPECS.md`, `ADMIN_REQUIREMENTS.md` and `CLAUDE.md` are mutually consistent on stack, scope, states and security boundary.
- Documented gaps and proposed resolutions are listed in the session report of 25 October 2026 (filter attributes, admin email directory, last-super-admin trigger, carousel text alignment, storage MIME limits, WhatsApp value precedence).

## Work log

### 16 October 2026

- Expanded scope from static storefront to database-backed storefront plus admin portal.
- Prepared new Claude CLI implementation pack.
- Revised the GUI stack to Angular 22.x and added user-management, UI specifications, mockups and colour-variant requirements.
- Replaced the initial storefront direction with a professional Kiamora editorial commerce system: multi-slide homepage carousel, desktop/mobile homepage, collection listing, upgraded product page and admin carousel editor mockups.

### 25 October 2026

- Executed `PROMPTS/00_FIRST_SESSION.md`: read all seed documents, inspected environment and npm versions, reviewed `UI_SPECS.md` and all nine mockup screens.
- Confirmed Angular 22.2.x is the current stable major and is compatible with installed Node 26.
- Produced file-level implementation plan for Milestones 1–6 and mapped every mockup screen to Angular routes/components.
- Reviewed `DATABASE_DESIGN.md` and `SECURITY.md`; identified RLS/Storage/design gaps with proposed fixes.
- No application code written, no dependencies installed, no Supabase or deployment changes made.

## Next action

User reviews the session report and approves: (1) coming-soon site disposition, (2) committing the `GLM_5_3_FLASH_SETUP.md` deletion plus reference cleanup, (3) proposed dependency set, (4) proposed schema gap resolutions. Then Milestone 1 begins on the `ai-dev` branch with the Angular 22.2.x scaffolding.
