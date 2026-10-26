# Milestone 2 — Manual Checkpoint (user actions)

The Angular side of Milestone 2 is complete and gated. The Supabase side needs
your review and hands-on access — nothing below has been executed against your
project. Do these in order; stop after step 2 if anything looks wrong in the SQL.

## 1. Review the SQL (required before anything is applied)

Read these files, top to bottom:

```text
supabase/migrations/20261026000000_extensions.sql        extensions
supabase/migrations/20261026000100_public_helpers.sql    admin helpers (security definer)
supabase/migrations/20261026000200_admin_tables.sql      admin_profiles, admin_invitations, last-super-admin trigger
supabase/migrations/20261026000300_catalogue_tables.sql  categories, products, variants, images + publication rules
supabase/migrations/20261026000400_content_tables.sql    site_settings, page_sections, carousel slides
supabase/migrations/20261026000500_audit_log.sql         audit trail + triggers
supabase/migrations/20261026000600_rls_policies.sql      REVOKES, grants, RLS policies (the security core)
supabase/migrations/20261026000700_storage.sql           buckets + storage policies
supabase/migrations/20261026000800_seed.sql              draft/hidden placeholder content only
```

What to verify while reading:

- Every table has `enable row level security`.
- Anonymous can read only: active categories, published products, live
  carousel slides, visible page sections, site settings.
- All writes require `is_active_admin()`; invitations and audit rows have no
  public write path at all.
- The `enforce_last_active_super_admin` trigger and the storage bucket MIME/size limits.

## 2. Apply the migrations to the linked project

The npm `npx supabase` wrapper fails on this machine (`spawn UNKNOWN`); install
the standalone CLI instead:

```powershell
winget install Supabase.CLI
supabase login                      # opens the browser
supabase link --project-ref YOUR_PROJECT_REF
supabase db push                    # shows the pending migration list first
```

`db push` applies the eight migrations in order. If anything fails, paste the
error back to Claude rather than hand-editing in the dashboard.

## 3. Run the RLS policy tests

```powershell
$env:DATABASE_URL = "postgresql://postgres:<DB-PASSWORD>@db.<PROJECT-REF>.supabase.co:5432/postgres"
psql $env:DATABASE_URL -v ON_ERROR_STOP=1 -f supabase/tests/rls-policy.test.sql
```

Expected final line: `ALL RLS POLICY TESTS PASSED`. The script creates and
removes its own test actors (`.invalid` email domain) and fixtures.

## 4. Configure Auth

Supabase dashboard → Authentication:

- Disable new user sign-ups (invite-only; there is no public registration page).
- Email provider enabled (default).
- Redirect URLs allow-list — add:
  - `http://localhost:4200/auth/callback`
  - (later, with Milestone 6: the Cloudflare preview and production callback URLs)

## 5. Create the first super administrator

1. Dashboard → Authentication → Users → **Add user** (their real email; tick
   auto-confirm; a strong temporary password you can hand over securely).
2. SQL Editor → run once, with the placeholders replaced (do not save the
   filled-in statement anywhere in this repository):

```sql
insert into public.admin_profiles (id, full_name, role, is_active, invitation_status)
select id, '<FULL NAME>', 'super_admin', true, 'accepted'
from auth.users
where email = '<THEIR EMAIL>';
```

3. Sign in at `http://localhost:4200/admin/login` and confirm the sidebar shows
   the name and role, and that Log out returns to the login page.

## 6. Deploy the admin-directory Edge Function

```powershell
supabase secrets set ADMIN_DIRECTORY_ALLOWED_ORIGINS=http://localhost:4200
supabase functions deploy admin-directory
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are injected
into hosted functions automatically — never set the service-role key anywhere else.

## 7. Verify the Edge Function authorisation matrix

```powershell
# 1. Unauthenticated call is rejected:
curl -s -X POST "https://<PROJECT-REF>.supabase.co/functions/v1/admin-directory" `
  -H "Content-Type: application/json" -d '{"action":"list"}'
#   -> {"error":"Missing bearer token."}   (401)

# 2. Sign in as the super admin in the app, copy the access token from the
#    sb-<ref>-auth-token cookie (or any signed-in request), then:
$TOKEN = "<SUPER_ADMIN_ACCESS_TOKEN>"
curl -s -X POST "https://<PROJECT-REF>.supabase.co/functions/v1/admin-directory" `
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" `
  -d '{"action":"list"}'
#   -> {"members":[ ... ]}   (200)

# 3. Sign in as a content admin and repeat action "list"
#    -> {"error":"Forbidden."}   (403)

# 4. As the sole super admin, attempt self-deactivation:
curl -s -X POST "https://<PROJECT-REF>.supabase.co/functions/v1/admin-directory" `
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" `
  -d '{"action":"set_active","user_id":"<OWN_ID>","is_active":false}'
#   -> {"error":"Cannot demote or deactivate the last active super administrator."}   (400)

# 5. Invite a test administrator to a personal address (the function creates
#    the auth user — no user_id is sent):
curl -s -X POST "https://<PROJECT-REF>.supabase.co/functions/v1/admin-directory" `
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" `
  -d '{"action":"invite","email":"<TEST@ADDRESS>","full_name":"<NAME>","role":"content_admin"}'
```

The new invitee appears in the directory as inactive/pending until a super
admin activates them (the user-management UI arrives in Milestone 4; until
then activation is a one-row SQL update through the dashboard).

## 8. Report back

Tell Claude which steps succeeded and any errors verbatim. Status.md will be
updated and Milestone 3 begins only after step 2 (migrations applied) and
step 5 (first admin can log in).
