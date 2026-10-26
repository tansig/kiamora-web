-- Row Level Security — the only authorisation enforcement layer (SECURITY.md).
-- Order matters: revoke broad default grants first, then grant the minimum and
-- add policies. is_active_admin()/is_active_super_admin() are security definer
-- helpers that read admin_profiles without recursing.

-- =========================================================
-- admin_profiles
-- =========================================================
alter table public.admin_profiles enable row level security;

revoke all privileges on public.admin_profiles from anon, authenticated;
grant select on public.admin_profiles to authenticated;

create policy admin_profiles_select_self_or_super_admin
  on public.admin_profiles for select
  to authenticated
  using (id = auth.uid() or public.is_active_super_admin());

create policy admin_profiles_update_by_super_admin
  on public.admin_profiles for update
  to authenticated
  using (public.is_active_super_admin())
  with check (public.is_active_super_admin());

-- No insert/delete policies: profiles are created only by the protected Edge
-- Function (service role) or a reviewed one-time SQL statement.

-- =========================================================
-- admin_invitations
-- =========================================================
alter table public.admin_invitations enable row level security;

revoke all privileges on public.admin_invitations from anon, authenticated;
grant select on public.admin_invitations to authenticated;

create policy admin_invitations_select_by_super_admin
  on public.admin_invitations for select
  to authenticated
  using (public.is_active_super_admin());

-- No write policies: invitations flow exclusively through the protected
-- Edge Function, which uses the service role.

-- =========================================================
-- audit_log
-- =========================================================
alter table public.audit_log enable row level security;

revoke all privileges on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;

create policy audit_log_select_by_super_admin
  on public.audit_log for select
  to authenticated
  using (public.is_active_super_admin());

-- No write policies: entries are written by security-definer triggers only.

-- =========================================================
-- categories
-- =========================================================
alter table public.categories enable row level security;

revoke all privileges on public.categories from anon, authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

create policy categories_public_read_active
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

create policy categories_admin_read_all
  on public.categories for select
  to authenticated
  using (public.is_active_admin());

create policy categories_admin_insert
  on public.categories for insert
  to authenticated
  with check (public.is_active_admin());

create policy categories_admin_update
  on public.categories for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy categories_admin_delete
  on public.categories for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- products
-- =========================================================
alter table public.products enable row level security;

revoke all privileges on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create policy products_public_read_published
  on public.products for select
  to anon, authenticated
  using (status = 'published');

create policy products_admin_read_all
  on public.products for select
  to authenticated
  using (public.is_active_admin());

create policy products_admin_insert
  on public.products for insert
  to authenticated
  with check (public.is_active_admin());

create policy products_admin_update
  on public.products for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy products_admin_delete
  on public.products for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- product_categories
-- =========================================================
alter table public.product_categories enable row level security;

revoke all privileges on public.product_categories from anon, authenticated;
grant select on public.product_categories to anon, authenticated;
grant insert, update, delete on public.product_categories to authenticated;

create policy product_categories_public_read
  on public.product_categories for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );

create policy product_categories_admin_read
  on public.product_categories for select
  to authenticated
  using (public.is_active_admin());

create policy product_categories_admin_insert
  on public.product_categories for insert
  to authenticated
  with check (public.is_active_admin());

create policy product_categories_admin_update
  on public.product_categories for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy product_categories_admin_delete
  on public.product_categories for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- product_colour_variants
-- =========================================================
alter table public.product_colour_variants enable row level security;

revoke all privileges on public.product_colour_variants from anon, authenticated;
grant select on public.product_colour_variants to anon, authenticated;
grant insert, update, delete on public.product_colour_variants to authenticated;

create policy product_colour_variants_public_read
  on public.product_colour_variants for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );

create policy product_colour_variants_admin_read
  on public.product_colour_variants for select
  to authenticated
  using (public.is_active_admin());

create policy product_colour_variants_admin_insert
  on public.product_colour_variants for insert
  to authenticated
  with check (public.is_active_admin());

create policy product_colour_variants_admin_update
  on public.product_colour_variants for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy product_colour_variants_admin_delete
  on public.product_colour_variants for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- product_images
-- =========================================================
alter table public.product_images enable row level security;

revoke all privileges on public.product_images from anon, authenticated;
grant select on public.product_images to anon, authenticated;
grant insert, update, delete on public.product_images to authenticated;

create policy product_images_public_read
  on public.product_images for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );

create policy product_images_admin_read
  on public.product_images for select
  to authenticated
  using (public.is_active_admin());

create policy product_images_admin_insert
  on public.product_images for insert
  to authenticated
  with check (public.is_active_admin());

create policy product_images_admin_update
  on public.product_images for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy product_images_admin_delete
  on public.product_images for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- site_settings (single public row)
-- =========================================================
alter table public.site_settings enable row level security;

revoke all privileges on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

create policy site_settings_public_read
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy site_settings_admin_update
  on public.site_settings for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- =========================================================
-- page_sections
-- =========================================================
alter table public.page_sections enable row level security;

revoke all privileges on public.page_sections from anon, authenticated;
grant select on public.page_sections to anon, authenticated;
grant insert, update, delete on public.page_sections to authenticated;

create policy page_sections_public_read_visible
  on public.page_sections for select
  to anon, authenticated
  using (is_visible = true);

create policy page_sections_admin_read_all
  on public.page_sections for select
  to authenticated
  using (public.is_active_admin());

create policy page_sections_admin_insert
  on public.page_sections for insert
  to authenticated
  with check (public.is_active_admin());

create policy page_sections_admin_update
  on public.page_sections for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy page_sections_admin_delete
  on public.page_sections for delete
  to authenticated
  using (public.is_active_admin());

-- =========================================================
-- homepage_carousel_slides
-- =========================================================
alter table public.homepage_carousel_slides enable row level security;

revoke all privileges on public.homepage_carousel_slides from anon, authenticated;
grant select on public.homepage_carousel_slides to anon, authenticated;
grant insert, update, delete on public.homepage_carousel_slides to authenticated;

create policy carousel_slides_public_read_live
  on public.homepage_carousel_slides for select
  to anon, authenticated
  using (
    status = 'published'
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  );

create policy carousel_slides_admin_read_all
  on public.homepage_carousel_slides for select
  to authenticated
  using (public.is_active_admin());

create policy carousel_slides_admin_insert
  on public.homepage_carousel_slides for insert
  to authenticated
  with check (public.is_active_admin());

create policy carousel_slides_admin_update
  on public.homepage_carousel_slides for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy carousel_slides_admin_delete
  on public.homepage_carousel_slides for delete
  to authenticated
  using (public.is_active_admin());
