-- NEXORA category folders: optional images and presentation metadata.
alter table public.shop_categories
  add column if not exists image_url text,
  add column if not exists description text not null default '',
  add column if not exists sort_order integer not null default 0;

create index if not exists shop_categories_sort_order_idx
  on public.shop_categories(sort_order, lower(name));
