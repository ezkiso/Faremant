-- =============================================================================
-- FAREMANT SPA - Migración Fase 2
-- Permite cotizaciones libres de proyecto a medida (sin productos del catálogo).
-- Si la lista de ítems está vacía, el mensaje debe describir el proyecto
-- (mínimo 20 caracteres). Ejecutar en el SQL Editor de Supabase.
-- (Proyectos nuevos: ya está incluido en supabase/schema.sql.)
-- =============================================================================
create or replace function public.submit_quote(
  p_contact_name     text,
  p_institution_name text,
  p_rut_empresa      text,
  p_email            text,
  p_phone            text,
  p_message          text,
  p_items            jsonb
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote_id uuid;
  v_number   text;
  v_item     jsonb;
  v_product  record;
begin
  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) > 50 then
    raise exception 'La solicitud puede incluir hasta 50 productos'
      using errcode = '22023';
  end if;

  if jsonb_array_length(p_items) = 0
     and char_length(btrim(coalesce(p_message, ''))) < 20 then
    raise exception 'Describa su proyecto a medida o agregue equipos del catálogo'
      using errcode = '22023';
  end if;

  insert into public.quotes (
    contact_name, institution_name, rut_empresa, email, phone, message
  ) values (
    btrim(p_contact_name),
    btrim(p_institution_name),
    nullif(btrim(p_rut_empresa), ''),
    lower(btrim(p_email)),
    btrim(p_phone),
    nullif(btrim(p_message), '')
  )
  returning id, quote_number into v_quote_id, v_number;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select p.id, p.name
      into v_product
      from public.products p
     where p.id = (v_item ->> 'product_id')::uuid
       and p.is_active;

    if not found then
      raise exception 'Uno de los productos ya no está disponible'
        using errcode = '22023';
    end if;

    insert into public.quote_items (
      quote_id, product_id, product_name_snapshot, quantity, notes
    ) values (
      v_quote_id,
      v_product.id,
      v_product.name,
      (v_item ->> 'quantity')::integer,
      nullif(left(btrim(coalesce(v_item ->> 'notes', '')), 500), '')
    );
  end loop;

  return v_number;
end;
$$;

revoke all on function public.submit_quote(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.submit_quote(text, text, text, text, text, text, jsonb)
  to anon, authenticated;
