-- Catalogue: categories, products, assignments, colour variants, images.
-- Money is stored as integer minor units. Slugs and product codes are unique
-- case-insensitively through lower()/upper() unique indexes.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  seo_title text check (seo_title is null or char_length(seo_title) <= 180),
  seo_description text check (seo_description is null or char_length(seo_description) <= 320),
  created_by uuid references public.admin_profiles (id) on delete set null,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index ux_categories_slug on public.categories (lower(slug));

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  product_code text not null,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text,
  description text,
  product_type text,
  collection_name text,
  price_display_type text not null default 'as_shown'
    check (price_display_type in ('as_shown', 'on_request', 'from')),
  indicative_price_minor bigint
    check (indicative_price_minor is null or indicative_price_minor >= 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  made_to_order boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  materials jsonb not null default '[]'::jsonb
    check (jsonb_typeof(materials) = 'array'),
  stone_details jsonb,
  configuration_details jsonb,
  -- Approved gap fix: the collection mockup filters by style and occasion.
  style_tags text[] not null default '{}'::text[],
  occasions text[] not null default '{}'::text[],
  customisation_details text,
  lead_time text,
  certification_details text,
  whatsapp_message text,
  seo_title text check (seo_title is null or char_length(seo_title) <= 180),
  seo_description text check (seo_description is null or char_length(seo_description) <= 320),
  sort_order integer not null default 0 check (sort_order >= 0),
  published_at timestamptz,
  created_by uuid references public.admin_profiles (id) on delete set null,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index ux_products_slug on public.products (lower(slug));
create unique index ux_products_code on public.products (upper(product_code));
create index ix_products_status on public.products (status);
create index ix_products_style_tags on public.products using gin (style_tags);
create index ix_products_occasions on public.products using gin (occasions);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Publication rules (ADMIN_REQUIREMENTS.md section 3): publishing validation is
-- stricter than draft validation and is enforced in the database so no client
-- can publish an incomplete product. Runs as definer so it sees all rows.
create or replace function public.enforce_product_publication_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'published' then
    if new.short_description is null or btrim(new.short_description) = '' then
      raise exception 'Product % cannot be published: short description is required.', new.product_code;
    end if;

    if new.description is null or btrim(new.description) = '' then
      raise exception 'Product % cannot be published: description is required.', new.product_code;
    end if;

    if not exists (
      select 1 from public.product_categories pc where pc.product_id = new.id
    ) then
      raise exception 'Product % cannot be published: at least one category is required.', new.product_code;
    end if;

    if not exists (
      select 1 from public.product_images pi
      where pi.product_id = new.id and btrim(coalesce(pi.alt_text, '')) <> ''
    ) then
      raise exception 'Product % cannot be published: at least one image with alt text is required.', new.product_code;
    end if;

    if (
      select count(*) from public.product_colour_variants v
      where v.product_id = new.id and v.is_active = true and v.is_default = true
    ) <> 1 then
      raise exception 'Product % cannot be published: exactly one default enabled gold colour is required.', new.product_code;
    end if;

    new.published_at := coalesce(new.published_at, now());
  end if;

  return new;
end;
$$;

create trigger trg_products_publication_rules
  before insert or update of status, short_description, description
  on public.products
  for each row execute function public.enforce_product_publication_rules();

create table public.product_categories (
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  primary key (product_id, category_id)
);

comment on constraint product_categories_category_id_fkey on public.product_categories is
  'RESTRICT: permanent category deletion requires resolving assignments first;
   deactivation is the everyday path.';

create index ix_product_categories_category on public.product_categories (category_id);

create table public.product_colour_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  gold_colour text not null check (gold_colour in ('yellow_gold', 'white_gold', 'rose_gold')),
  display_label text not null check (char_length(btrim(display_label)) between 1 and 60),
  swatch_hex text check (swatch_hex ~ '^#[0-9A-Fa-f]{6}$'),
  is_default boolean not null default false,
  is_active boolean not null default true,
  price_override_minor bigint
    check (price_override_minor is null or price_override_minor >= 0),
  configuration_details jsonb,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_by uuid references public.admin_profiles (id) on delete set null,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ux_product_colour_variants_product_colour unique (product_id, gold_colour)
);

-- At most one default per product among enabled variants (DATABASE_DESIGN.md).
create unique index ux_product_colour_variants_one_default
  on public.product_colour_variants (product_id)
  where is_default = true and is_active = true;

create trigger trg_product_colour_variants_updated_at
  before update on public.product_colour_variants
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  -- null colour_variant_id means a shared/general image.
  colour_variant_id uuid references public.product_colour_variants (id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  is_primary boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- One shared primary image per product; one primary image per colour variant.
create unique index ux_product_images_shared_primary
  on public.product_images (product_id)
  where is_primary = true and colour_variant_id is null;

create unique index ux_product_images_variant_primary
  on public.product_images (colour_variant_id)
  where is_primary = true;

create index ix_product_images_product on public.product_images (product_id);
create index ix_product_images_variant on public.product_images (colour_variant_id);
