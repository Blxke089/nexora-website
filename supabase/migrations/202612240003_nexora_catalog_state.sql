create table if not exists public.shop_catalog_state (
  id text primary key default 'main' check (id = 'main'),
  discord_message_id text,
  updated_at timestamptz not null default now()
);

alter table public.shop_catalog_state enable row level security;

insert into public.shop_catalog_state (id)
values ('main')
on conflict (id) do nothing;
