-- Website content: site settings (single validated row), page sections and
-- homepage carousel slides. Structured fields only — no arbitrary HTML.

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'Kiamora',
  announcement_text text,
  whatsapp_number text check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{8,15}$'),
  contact_email text
    check (contact_email is null or contact_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  contact_phone text,
  address_text text,
  business_hours text,
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://\S+$'),
  default_whatsapp_message text,
  default_seo_title text check (default_seo_title is null or char_length(default_seo_title) <= 180),
  default_seo_description text
    check (default_seo_description is null or char_length(default_seo_description) <= 320),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  price_display_policy text not null default 'as_shown'
    check (price_display_policy in ('as_shown', 'on_request', 'from', 'mixed')),
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.site_settings is
  'Single-row business settings. Values stay null until approved business content
   exists — never seed fake phone numbers or addresses.';

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_key text not null check (page_key ~ '^[a-z0-9-]{1,60}$'),
  section_key text not null check (section_key ~ '^[a-z0-9-]{1,60}$'),
  heading text,
  body text,
  image_path text,
  configuration jsonb not null default '{}'::jsonb,
  -- Sections stay invisible until a business owner approves their content.
  is_visible boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_by uuid references public.admin_profiles (id) on delete set null,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ux_page_sections_page_section unique (page_key, section_key)
);

create trigger trg_page_sections_updated_at
  before update on public.page_sections
  for each row execute function public.set_updated_at();

create table public.homepage_carousel_slides (
  id uuid primary key default gen_random_uuid(),
  eyebrow text check (eyebrow is null or char_length(eyebrow) <= 80),
  heading text not null check (char_length(btrim(heading)) between 1 and 160),
  supporting_text text check (supporting_text is null or char_length(supporting_text) <= 240),
  desktop_image_path text,
  mobile_image_path text,
  image_alt_text text check (image_alt_text is null or char_length(image_alt_text) <= 240),
  desktop_focal_x integer not null default 50 check (desktop_focal_x between 0 and 100),
  desktop_focal_y integer not null default 50 check (desktop_focal_y between 0 and 100),
  mobile_focal_x integer not null default 50 check (mobile_focal_x between 0 and 100),
  mobile_focal_y integer not null default 50 check (mobile_focal_y between 0 and 100),
  primary_cta_label text,
  primary_cta_url text,
  secondary_cta_label text,
  secondary_cta_url text,
  -- Approved gap fix: mockup slide 02 places copy on the right.
  content_position text not null default 'left' check (content_position in ('left', 'right')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer not null default 0 check (sort_order >= 0),
  published_at timestamptz,
  created_by uuid references public.admin_profiles (id) on delete set null,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint carousel_slides_primary_cta_pair
    check ((primary_cta_label is null) = (primary_cta_url is null)),
  constraint carousel_slides_secondary_cta_pair
    check ((secondary_cta_label is null) = (secondary_cta_url is null)),
  -- Validated destinations only: absolute https or site-relative. No javascript: URLs.
  constraint carousel_slides_primary_cta_destination
    check (primary_cta_url is null or primary_cta_url ~* '^(https://\S+|/[a-z0-9\-/._~]*)$'),
  constraint carousel_slides_secondary_cta_destination
    check (secondary_cta_url is null or secondary_cta_url ~* '^(https://\S+|/[a-z0-9\-/._~]*)$'),
  constraint carousel_slides_schedule_window
    check (starts_at is null or ends_at is null or ends_at > starts_at)
);

comment on table public.homepage_carousel_slides is
  'Anonymous readers see only published slides inside their schedule window;
   administrators manage drafts through RLS policies.';

create trigger trg_homepage_carousel_slides_updated_at
  before update on public.homepage_carousel_slides
  for each row execute function public.set_updated_at();

create index ix_carousel_slides_public_order
  on public.homepage_carousel_slides (sort_order)
  where status = 'published';
