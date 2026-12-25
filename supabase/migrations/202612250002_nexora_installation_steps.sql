-- NEXORA: product-specific installation instructions
alter table public.products
  add column if not exists installation_steps jsonb not null default '[]'::jsonb;

alter table public.products
  add constraint products_installation_steps_is_array
  check (jsonb_typeof(installation_steps) = 'array');
