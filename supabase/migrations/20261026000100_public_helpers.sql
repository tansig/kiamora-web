-- Shared helper functions.
-- These are security definer on purpose: RLS policies for admin_profiles must not
-- recurse through admin_profiles itself. search_path is pinned to prevent
-- function hijacking through schema placement.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- True when the caller is an authenticated user with an active administrator profile.
create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = auth.uid()
      and ap.is_active = true
  );
$$;

-- True when the caller is an active super administrator.
create or replace function public.is_active_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = auth.uid()
      and ap.is_active = true
      and ap.role = 'super_admin'
  );
$$;
