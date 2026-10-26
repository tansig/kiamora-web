-- Storage buckets and object policies (SECURITY.md storage section).
-- Public reads; writes only for active administrators. Upload validation is
-- enforced by the bucket itself: MIME allowlist and a 5 MiB size limit.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-images',
    'product-images',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'site-assets',
    'site-assets',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- =========================================================
-- product-images
-- =========================================================

create policy product_images_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy product_images_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_active_admin());

create policy product_images_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_active_admin())
  with check (bucket_id = 'product-images' and public.is_active_admin());

create policy product_images_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_active_admin());

-- =========================================================
-- site-assets
-- =========================================================

create policy site_assets_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-assets');

create policy site_assets_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-assets' and public.is_active_admin());

create policy site_assets_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-assets' and public.is_active_admin())
  with check (bucket_id = 'site-assets' and public.is_active_admin());

create policy site_assets_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-assets' and public.is_active_admin());
