-- NEXORA product catalog.
-- Run in Supabase SQL Editor. Browser clients receive no direct table policies;
-- trusted writes/reads are performed by the Edge Function using its server key.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 90),
  category text not null check (char_length(category) between 1 and 50),
  description text not null check (char_length(description) between 1 and 900),
  price numeric(10,2) not null check (price >= 0),
  image_url text not null,
  status text not null default 'draft' check (status in ('draft','published','unpublished')),
  created_by_discord_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists products_status_created_at_idx
  on public.products (status, created_at desc);

alter table public.products enable row level security;

-- Intentionally no anon/authenticated policies: public browser access is denied.
-- Public catalog reads will be added through a separate safe read-only endpoint.
