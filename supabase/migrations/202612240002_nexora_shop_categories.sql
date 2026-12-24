-- NEXORA shop categories: explicit folders managed from Discord.
create table if not exists public.shop_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 50),
  created_by_discord_id text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists shop_categories_name_lower_uidx
  on public.shop_categories (lower(name));
alter table public.shop_categories enable row level security;

-- Keep existing product categories when upgrading the current shop.
insert into public.shop_categories (name, created_by_discord_id)
select distinct trim(category), 'system'
from public.products
where trim(category) <> ''
on conflict do nothing;
