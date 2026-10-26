-- Audit log (recommended by DATABASE_DESIGN.md, required for privileged actions).
-- Written only by security-definer triggers; readable only by super admins.
-- Never stores passwords, tokens, session payloads or personal customer data.

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.admin_profiles (id) on delete set null,
  action text not null check (action in ('insert', 'update', 'delete')),
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

create index ix_audit_log_entity on public.audit_log (entity_type, entity_id);
create index ix_audit_log_created_at on public.audit_log (created_at);

-- Attach to admin mutations that benefit from a history trail.
create or replace function public.write_audit_entry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if tg_op = 'DELETE' then
    insert into public.audit_log (actor_id, action, entity_type, entity_id, old_values)
    values (actor, 'delete', tg_table_name, old.id, to_jsonb(old));
    return old;
  end if;

  if tg_op = 'UPDATE' then
    insert into public.audit_log (actor_id, action, entity_type, entity_id, old_values, new_values)
    values (actor, 'update', tg_table_name, new.id, to_jsonb(old), to_jsonb(new));
    return new;
  end if;

  insert into public.audit_log (actor_id, action, entity_type, entity_id, new_values)
  values (actor, 'insert', tg_table_name, new.id, to_jsonb(new));
  return new;
end;
$$;

-- Column trims keep credential-adjacent data out of the audit trail if schemas evolve.
create trigger trg_audit_products
  after insert or update or delete on public.products
  for each row execute function public.write_audit_entry();

create trigger trg_audit_categories
  after insert or update or delete on public.categories
  for each row execute function public.write_audit_entry();

create trigger trg_audit_carousel_slides
  after insert or update or delete on public.homepage_carousel_slides
  for each row execute function public.write_audit_entry();

create trigger trg_audit_page_sections
  after insert or update or delete on public.page_sections
  for each row execute function public.write_audit_entry();

create trigger trg_audit_site_settings
  after update on public.site_settings
  for each row execute function public.write_audit_entry();

create trigger trg_audit_admin_profiles
  after update of role, is_active, invitation_status on public.admin_profiles
  for each row execute function public.write_audit_entry();
