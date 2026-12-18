do $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'products'
      and column_name = 'is_in_carousel'
  ) then
    alter table public.products
      add column is_in_carousel boolean not null default false;

    update public.products
    set is_in_carousel = is_featured;
  end if;
end $$;

create index if not exists products_carousel_idx
  on public.products (created_at desc) where is_active and is_in_carousel;

update public.site_settings
set home_content = jsonb_set(
  jsonb_set(
    coalesce(home_content, '{}'::jsonb),
    '{carousel_eyebrow}',
    to_jsonb(coalesce(home_content->>'carousel_eyebrow', 'Productos del catálogo')),
    true
  ),
  '{catalog_button_label}',
  to_jsonb(coalesce(home_content->>'catalog_button_label', 'Explorar catálogo completo')),
  true
)
where home_content is not null;
