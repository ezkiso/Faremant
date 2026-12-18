create or replace function public.admin_quote_status_counts()
returns table(status text, quote_count bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select q.status::text, count(*)
  from public.quotes q
  group by q.status;
$$;

revoke all on function public.admin_quote_status_counts() from public, anon;
grant execute on function public.admin_quote_status_counts() to authenticated;

create or replace function public.admin_category_product_counts()
returns table(category_id uuid, product_count bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.category_id, count(*)
  from public.products p
  group by p.category_id;
$$;

revoke all on function public.admin_category_product_counts() from public, anon;
grant execute on function public.admin_category_product_counts() to authenticated;
