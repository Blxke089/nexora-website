-- NEXORA three-level shop hierarchy: top category -> folder -> product
create table if not exists public.shop_top_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  image_url text,
  sort_order integer not null default 0,
  created_by_discord_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists shop_top_categories_name_lower_uidx
  on public.shop_top_categories (lower(name));
alter table public.shop_top_categories enable row level security;

alter table public.shop_categories
  add column if not exists top_category_id uuid references public.shop_top_categories(id) on delete set null;

create index if not exists shop_categories_top_category_id_idx
  on public.shop_categories(top_category_id);

-- Seed the initial main category requested by the shop owner.
insert into public.shop_top_categories (name, description, sort_order)
values ('FiveM', 'Entdecke unsere FiveM-Produkte und Erweiterungen.', 0)
on conflict do nothing;

-- Attach existing FiveM folders to the seeded top category.
update public.shop_categories
set top_category_id = (
  select id from public.shop_top_categories where lower(name) = lower('FiveM') limit 1
)
where top_category_id is null;
