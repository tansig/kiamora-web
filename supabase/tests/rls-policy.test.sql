-- RLS policy test matrix (SECURITY.md "Required policy tests").
--
-- Run against a Supabase Postgres role with owner rights, AFTER migrations:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-policy.test.sql
--
-- Every failed expectation aborts the script with a descriptive exception;
-- the final SELECT confirms the whole matrix passed. Actor sessions are
-- emulated with set_config('role', ...) and JWT claim GUCs, local to each
-- test block. Test actors use the reserved .invalid TLD.

---------------------------------------------------------------------
-- Test fixtures
---------------------------------------------------------------------

-- Idempotent cleanup from previous runs (cascades to admin_profiles).
delete from auth.users where email like '%@rls-test.invalid';

create or replace function pg_temp.assert(expectation text, actual boolean, expected boolean)
returns void
language plpgsql
as $$
begin
  if actual is distinct from expected then
    raise exception 'POLICY TEST FAILED [%]: expected %, got %', expectation, expected, actual;
  end if;
end;
$$;

-- Test actors -----------------------------------------------------------------
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'inactive-admin@rls-test.invalid', '', now(), '{"provider":"email"}', '{}'),
  ('22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated', 'content-admin@rls-test.invalid',  '', now(), '{"provider":"email"}', '{}'),
  ('33333333-3333-4333-8333-333333333333', 'authenticated', 'authenticated', 'super-admin@rls-test.invalid',    '', now(), '{"provider":"email"}', '{}'),
  ('44444444-4444-4444-8444-444444444444', 'authenticated', 'authenticated', 'plain-user@rls-test.invalid',     '', now(), '{"provider":"email"}', '{}');

insert into public.admin_profiles (id, full_name, role, is_active, invitation_status)
values
  ('11111111-1111-4111-8111-111111111111', 'RLS Inactive Admin', 'content_admin', false, 'pending'),
  ('22222222-2222-4222-8222-222222222222', 'RLS Content Admin', 'content_admin', true,  'accepted'),
  ('33333333-3333-4333-8333-333333333333', 'RLS Super Admin',   'super_admin',   true,  'accepted');

-- Catalogue fixtures ----------------------------------------------------------
insert into public.categories (id, name, slug, is_active)
values ('aaaaaaa1-0000-4000-8000-000000000001', 'Test Rings', 'test-rings', true);

insert into public.products (id, product_code, name, slug, short_description, description, status)
values
  ('bbbbbbb1-0000-4000-8000-000000000001', 'RLS-PUB-1', 'Published Test Product', 'published-test-product', 'short', 'long', 'published'),
  ('bbbbbbb2-0000-4000-8000-000000000002', 'RLS-DRF-1', 'Draft Test Product',     'draft-test-product',     'short', 'long', 'draft');

insert into public.product_categories (product_id, category_id)
values ('bbbbbbb1-0000-4000-8000-000000000001', 'aaaaaaa1-0000-4000-8000-000000000001');

insert into public.product_colour_variants (id, product_id, gold_colour, display_label, is_default, is_active)
values ('ccccccc1-0000-4000-8000-000000000001', 'bbbbbbb1-0000-4000-8000-000000000001', 'yellow_gold', 'Yellow Gold', true, true);

insert into public.product_images (id, product_id, colour_variant_id, storage_path, alt_text, is_primary)
values ('ddddddd1-0000-4000-8000-000000000001', 'bbbbbbb1-0000-4000-8000-000000000001', 'ccccccc1-0000-4000-8000-000000000001', 'product-images/test/primary.webp', 'Published test product front view', true);

-- Content fixtures ------------------------------------------------------------
insert into public.page_sections (id, page_key, section_key, heading, is_visible)
values
  ('eeeeeee1-0000-4000-8000-000000000001', 'test', 'visible-section', 'Visible', true),
  ('eeeeeee2-0000-4000-8000-000000000002', 'test', 'hidden-section',  'Hidden',  false);

insert into public.homepage_carousel_slides (id, heading, status, starts_at, ends_at, sort_order)
values
  ('fffffff1-0000-4000-8000-000000000001', 'Live Slide',   'published', now() - interval '1 day', now() + interval '1 day', 10),
  ('fffffff2-0000-4000-8000-000000000002', 'Expired Slide','published', now() - interval '2 days', now() - interval '1 day', 20),
  ('fffffff3-0000-4000-8000-000000000003', 'Draft Slide',  'draft',     null, null, 30);

insert into public.admin_invitations (id, email_normalized, full_name, role, invited_by)
values ('9aaaaaa1-0000-4000-8000-000000000001', 'pending-invite@rls-test.invalid', 'Pending Invitee', 'content_admin',
        '33333333-3333-4333-8333-333333333333');

---------------------------------------------------------------------
-- 1. Anonymous reads published products, denies drafts
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'anon', true);
  select count(*) into n from public.products;
  perform pg_temp.assert('anon sees exactly the published product', n, 1);
end $$;

do $$ declare n int; begin
  perform set_config('role', 'anon', true);
  select count(*) into n from public.products where slug = 'draft-test-product';
  perform pg_temp.assert('anon sees no draft product', n, 0);
end $$;

---------------------------------------------------------------------
-- 2. Anonymous writes and storage uploads fail
---------------------------------------------------------------------
do $$ begin
  perform set_config('role', 'anon', true);
  begin
    insert into public.products (product_code, name, slug) values ('RLS-HACK', 'Hack', 'rls-hack');
    raise exception 'POLICY TEST FAILED: anonymous product insert was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

do $$ begin
  perform set_config('role', 'anon', true);
  begin
    insert into storage.objects (bucket_id, name) values ('product-images', 'anon-upload.webp');
    raise exception 'POLICY TEST FAILED: anonymous storage upload was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

do $$ begin
  perform set_config('role', 'anon', true);
  begin
    delete from public.products where slug = 'published-test-product';
    raise exception 'POLICY TEST FAILED: anonymous product delete was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

---------------------------------------------------------------------
-- 3. Authenticated non-admin: no drafts, no mutations
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}', true);
  select count(*) into n from public.products where slug = 'draft-test-product';
  perform pg_temp.assert('authenticated non-admin sees no draft', n, 0);
end $$;

do $$ begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}', true);
  begin
    update public.categories set is_active = false where slug = 'test-rings';
    raise exception 'POLICY TEST FAILED: non-admin category update was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

---------------------------------------------------------------------
-- 4. Inactive admin: content mutations denied
---------------------------------------------------------------------
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
  begin
    insert into public.categories (name, slug) values ('Inactive Admin Category', 'inactive-admin-cat');
    raise exception 'POLICY TEST FAILED: inactive admin insert was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

---------------------------------------------------------------------
-- 5. Active content admin: full catalogue CRUD
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);
  select count(*) into n from public.products where slug = 'draft-test-product';
  perform pg_temp.assert('content admin sees draft products', n, 1);

  insert into public.categories (name, slug) values ('Content Admin Category', 'content-admin-cat');
  update public.categories set description = 'updated' where slug = 'content-admin-cat';
  delete from public.categories where slug = 'content-admin-cat';
end $$;

---------------------------------------------------------------------
-- 6. Content admin denied super-admin-only data
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);
  select count(*) into n from public.admin_invitations;
  perform pg_temp.assert('content admin sees no invitations', n, 0);

  select count(*) into n from public.admin_profiles;
  perform pg_temp.assert('content admin sees only its own profile', n, 1);

  select count(*) into n from public.audit_log;
  perform pg_temp.assert('content admin sees no audit log', n, 0);
end $$;

---------------------------------------------------------------------
-- 7. Super admin: privileged reads work
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}', true);
  select count(*) into n from public.admin_invitations;
  perform pg_temp.assert('super admin reads invitations', n, 1);

  select count(*) into n from public.admin_profiles;
  perform pg_temp.assert('super admin reads all profiles', n, 3);
end $$;

---------------------------------------------------------------------
-- 8. Last active super admin protection
---------------------------------------------------------------------
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}', true);
  begin
    update public.admin_profiles set is_active = false
    where id = '33333333-3333-4333-8333-333333333333';
    raise exception 'POLICY TEST FAILED: last super admin deactivation was allowed';
  exception
    when insufficient_privilege then
      null; -- possible RLS with-check refusal
    when others then
      if sqlerrm like '%last active super administrator%' then
        null; -- the protective trigger fired as designed
      else
        raise;
      end if;
  end;
end $$;

do $$ begin
  perform set_config('role', 'postgres', true);
  begin
    delete from public.admin_profiles where id = '33333333-3333-4333-8333-333333333333';
    raise exception 'POLICY TEST FAILED: last super admin deletion was allowed';
  exception when others then
    if sqlerrm like '%last active super administrator%' then null; else raise; end if;
  end;
end $$;

---------------------------------------------------------------------
-- 9. Homepage carousel: schedule window respected publicly
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'anon', true);
  select count(*) into n from public.homepage_carousel_slides;
  perform pg_temp.assert('anon sees only the in-window published slide', n, 1);
end $$;

---------------------------------------------------------------------
-- 10. Page sections: visibility gate
---------------------------------------------------------------------
do $$ declare n int; begin
  perform set_config('role', 'anon', true);
  select count(*) into n from public.page_sections;
  perform pg_temp.assert('anon sees only visible sections', n, 1);
end $$;

---------------------------------------------------------------------
-- 11. Publication rules: incomplete product cannot be published by anyone
---------------------------------------------------------------------
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);
  begin
    update public.products set status = 'published' where slug = 'draft-test-product';
    raise exception 'POLICY TEST FAILED: incomplete draft was published';
  exception when others then
    if sqlerrm like '%cannot be published%' then null; else raise; end if;
  end;
end $$;

---------------------------------------------------------------------
-- Cleanup
---------------------------------------------------------------------
delete from auth.users where email like '%@rls-test.invalid';
delete from public.categories where slug = 'test-rings';
delete from public.page_sections where page_key = 'test';
delete from public.homepage_carousel_slides where id in (
  'fffffff1-0000-4000-8000-000000000001',
  'fffffff2-0000-4000-8000-000000000002',
  'fffffff3-0000-4000-8000-000000000003'
);
delete from public.admin_invitations where id = '9aaaaaa1-0000-4000-8000-000000000001';

select 'ALL RLS POLICY TESTS PASSED' as result;
