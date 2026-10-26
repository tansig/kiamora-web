-- Administrator profiles and invitations.
-- Emails of administrators live in auth.users and admin_invitations only;
-- admin_profiles deliberately exposes no email column (DATABASE_DESIGN.md).

create table public.admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  role text not null check (role in ('super_admin', 'content_admin')),
  is_active boolean not null default false,
  invitation_status text not null default 'pending'
    check (invitation_status in ('pending', 'accepted', 'expired', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.admin_profiles is
  'Authorisation source for the admin portal. Rows are created only by the protected
   admin-directory Edge Function or a one-time reviewed SQL statement — never via public APIs.';

create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- The system must always keep at least one active super administrator
-- (SECURITY.md mandatory control 18). Applies to every writer, including service role.
create or replace function public.enforce_last_active_super_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  other_active_super_admins integer;
begin
  select count(*) into other_active_super_admins
  from public.admin_profiles ap
  where ap.role = 'super_admin'
    and ap.is_active = true
    and ap.id <> old.id;

  if tg_op = 'DELETE' then
    if old.role = 'super_admin' and old.is_active and other_active_super_admins = 0 then
      raise exception 'Cannot remove the last active super administrator.';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE'
     and old.role = 'super_admin'
     and old.is_active
     and (new.role <> 'super_admin' or new.is_active = false)
     and other_active_super_admins = 0 then
    raise exception 'Cannot demote or deactivate the last active super administrator.';
  end if;

  return new;
end;
$$;

create trigger trg_admin_profiles_last_super_admin
  before update of role, is_active or delete on public.admin_profiles
  for each row execute function public.enforce_last_active_super_admin();

create table public.admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  role text not null check (role in ('super_admin', 'content_admin')),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'expired', 'revoked')),
  invited_by uuid references public.admin_profiles (id) on delete set null,
  auth_user_id uuid references auth.users (id) on delete set null,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_invitations_expiry_after_creation
    check (expires_at > created_at)
);

comment on table public.admin_invitations is
  'Invitation bookkeeping. The invitation secret itself is owned by Supabase Auth;
   no tokens are stored here. Direct writes are blocked by RLS — invitations go
   through the protected admin-directory Edge Function.';

create trigger trg_admin_invitations_updated_at
  before update on public.admin_invitations
  for each row execute function public.set_updated_at();

-- At most one pending invitation per email address.
create unique index ux_admin_invitations_pending_email
  on public.admin_invitations (lower(email_normalized))
  where status = 'pending';

create index ix_admin_invitations_auth_user on public.admin_invitations (auth_user_id);
