-- NEXORA catalog presentation fields (safe additive upgrade)
alter table public.shop_categories
  add column if not exists description text not null default '',
  add column if not exists image_url text,
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

alter table public.products
  add column if not exists long_description text not null default '',
  add column if not exists gallery jsonb not null default '[]'::jsonb,
  add column if not exists features jsonb not null default '[]'::jsonb,
  add column if not exists requirements jsonb not null default '[]'::jsonb,
  add column if not exists version text not null default '',
  add column if not exists download_url text,
  add column if not exists payment_url text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.products
  add constraint products_gallery_is_array check (jsonb_typeof(gallery) = 'array'),
  add constraint products_features_is_array check (jsonb_typeof(features) = 'array'),
  add constraint products_requirements_is_array check (jsonb_typeof(requirements) = 'array');
