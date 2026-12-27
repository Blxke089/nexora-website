-- NEXORA product images uploaded through Discord.
-- Images are public-read because they are displayed on the public product pages.
-- Only trusted server-side code using the Supabase service role may upload or replace objects.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nexora-product-images', 'nexora-product-images', true, 8388608, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

