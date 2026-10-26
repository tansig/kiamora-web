-- Safe seed data (DATABASE_DESIGN.md seed section).
-- Everything is draft/hidden until approved business content exists.
-- No fake phone numbers, email addresses or customer claims.

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

insert into public.categories (name, slug, description, is_active, sort_order)
values
  ('Rings', 'rings', '[CONTENT REQUIRED] Rings category description pending business approval.', false, 10),
  ('Earrings', 'earrings', '[CONTENT REQUIRED] Earrings category description pending business approval.', false, 20),
  ('Necklaces', 'necklaces', '[CONTENT REQUIRED] Necklaces category description pending business approval.', false, 30)
on conflict do nothing;

-- One draft example product. Draft status keeps it out of every public page,
-- the sitemap and all public API reads regardless of its contents.
insert into public.products (
  product_code,
  name,
  slug,
  short_description,
  description,
  product_type,
  price_display_type,
  status,
  style_tags,
  occasions,
  customisation_details,
  lead_time
)
values (
  'KM-EXAMPLE-001',
  'Example Solitaire Design',
  'example-solitaire-design',
  '[CONTENT REQUIRED] Short description pending business approval.',
  '[CONTENT REQUIRED] Full design story pending business approval.',
  'Ring',
  'as_shown',
  'draft',
  '{}',
  '{}',
  '[CONTENT REQUIRED] Customisation options pending business approval.',
  '[CONTENT REQUIRED] Lead time pending business approval.'
)
on conflict do nothing;

insert into public.product_colour_variants (
  product_id, gold_colour, display_label, swatch_hex, is_default, is_active, sort_order
)
select
  p.id,
  v.colour,
  v.label,
  v.hex,
  v.is_default,
  true,
  v.ord
from public.products p,
     (values
        ('yellow_gold', 'Yellow Gold', '#D6B768', true,  10),
        ('white_gold',  'White Gold',  '#D8D8D3', false, 20),
        ('rose_gold',   'Rose Gold',   '#C9907D', false, 30)
     ) as v(colour, label, hex, is_default, ord)
where p.slug = 'example-solitaire-design'
on conflict do nothing;

insert into public.page_sections (page_key, section_key, heading, body, is_visible, sort_order)
values
  ('home', 'brand-manifesto', '[CONTENT REQUIRED] Manifesto heading', '[CONTENT REQUIRED] Manifesto body pending business approval.', false, 10),
  ('about', 'brand-story', '[CONTENT REQUIRED] Brand story heading', '[CONTENT REQUIRED] Brand story pending business approval.', false, 10),
  ('bespoke', 'process-intro', '[CONTENT REQUIRED] Bespoke process heading', '[CONTENT REQUIRED] Bespoke process description pending business approval.', false, 10)
on conflict (page_key, section_key) do nothing;
