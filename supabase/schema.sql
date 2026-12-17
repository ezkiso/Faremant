-- =============================================================================
-- FAREMANT SPA - Esquema de base de datos (Fase 1)
-- Ejecutar completo en: Supabase Dashboard > SQL Editor
-- Es re-ejecutable: usa IF NOT EXISTS / DROP POLICY IF EXISTS / ON CONFLICT.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. TIPOS
-- -----------------------------------------------------------------------------
do $$
begin
  create type public.quote_status as enum ('nueva', 'en_revision', 'cotizada', 'cerrada');
exception
  when duplicate_object then null;
end $$;

-- -----------------------------------------------------------------------------
-- 2. FUNCIÓN GENÉRICA PARA updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. TABLAS
-- -----------------------------------------------------------------------------

-- 3.1 categories
create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 2 and 120),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description   text check (description is null or char_length(description) <= 1000),
  display_order integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- 3.2 products
-- price_clp es opcional: el sitio no muestra precios salvo que
-- site_settings.show_prices sea true.
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  category_id       uuid not null references public.categories (id) on delete restrict,
  sku               text not null unique check (char_length(sku) between 2 and 60),
  name              text not null check (char_length(name) between 2 and 160),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text check (short_description is null or char_length(short_description) <= 300),
  full_description  text check (full_description is null or char_length(full_description) <= 5000),
  material          text check (material is null or char_length(material) <= 120),
  technical_specs   jsonb not null default '{}'::jsonb
                    check (jsonb_typeof(technical_specs) = 'object'),
  features          text[] not null default '{}'
                    check (cardinality(features) <= 20),
  images            text[] not null default '{}'
                    check (cardinality(images) <= 10),
  price_clp         integer check (price_clp is null or price_clp >= 0),
  is_featured       boolean not null default false,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- 3.3 quotes
create sequence if not exists public.quote_number_seq start 1;

create table if not exists public.quotes (
  id               uuid primary key default gen_random_uuid(),
  quote_number     text not null unique default (
                     'COT-'
                     || to_char(now() at time zone 'America/Santiago', 'YYYY')
                     || '-'
                     || lpad(nextval('public.quote_number_seq')::text, 5, '0')
                   ),
  contact_name     text not null check (char_length(contact_name) between 2 and 120),
  institution_name text not null check (char_length(institution_name) between 2 and 160),
  rut_empresa      text check (rut_empresa is null
                     or rut_empresa ~ '^[0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-[0-9kK]$'),
  email            text not null check (char_length(email) <= 254
                     and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone            text not null check (char_length(phone) between 6 and 30),
  message          text check (message is null or char_length(message) <= 2000),
  status           public.quote_status not null default 'nueva',
  internal_notes   text check (internal_notes is null or char_length(internal_notes) <= 5000),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- 3.4 quote_items
create table if not exists public.quote_items (
  id                    uuid primary key default gen_random_uuid(),
  quote_id              uuid not null references public.quotes (id) on delete cascade,
  product_id            uuid references public.products (id) on delete set null,
  product_name_snapshot text not null check (char_length(product_name_snapshot) between 1 and 160),
  quantity              integer not null default 1 check (quantity between 1 and 10000),
  notes                 text check (notes is null or char_length(notes) <= 500)
);

-- 3.5 site_settings (tabla de una sola fila: id siempre = 1)
create table if not exists public.site_settings (
  id              smallint primary key default 1 check (id = 1),
  company_name    text not null check (char_length(company_name) between 2 and 160),
  slogan          text check (slogan is null or char_length(slogan) <= 200),
  phone           text check (phone is null or char_length(phone) <= 30),
  whatsapp_number text check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{8,15}$'),
  contact_email   text check (contact_email is null or contact_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  address         text check (address is null or char_length(address) <= 300),
  hero_title      text check (hero_title is null or char_length(hero_title) <= 160),
  hero_subtitle   text check (hero_subtitle is null or char_length(hero_subtitle) <= 400),
  home_content    jsonb not null default '{
    "hero_primary_label": "Explorar Catálogo",
    "hero_secondary_label": "Solicitar cotización",
    "carousel_eyebrow": "Catálogo",
    "catalog_button_label": "Explorar catálogo completo",
    "catalog_slides": [
      {"id":"slide-01","src":"/instagram/post-01.jpg","alt":"Camilla clínica tapizada para consulta","label":"Camillas de consulta"},
      {"id":"slide-02","src":"/instagram/post-02.jpg","alt":"Alargador de acero inoxidable para pabellón","label":"Alargador para pabellón"},
      {"id":"slide-03","src":"/instagram/post-03.jpg","alt":"Soporte para chalecos plomados","label":"Soportes para radiología"},
      {"id":"slide-04","src":"/instagram/post-04-white.jpg","alt":"Arco balcánico de acero inoxidable con sistema de poleas","label":"Arco balcánico"},
      {"id":"slide-05","src":"/instagram/post-05.jpg","alt":"Bandeja de acero inoxidable","label":"Bandejas clínicas"},
      {"id":"slide-06","src":"/instagram/post-06.jpg","alt":"Mueble clínico de acero inoxidable","label":"Mobiliario clínico"},
      {"id":"slide-07","src":"/instagram/post-08.jpg","alt":"Escabel clínico con pasamanos","label":"Escabeles para radiología"},
      {"id":"slide-08","src":"/instagram/post-09.jpg","alt":"Soporte articulado de pared para monitor","label":"Soportes para monitores"},
      {"id":"slide-09","src":"/instagram/post-10.jpg","alt":"Porta suero para sala de operaciones","label":"Porta sueros"},
      {"id":"slide-10","src":"/instagram/post-13.jpg","alt":"Porta suero con canastillo y soporte para tablet","label":"Porta sueros con accesorios"}
    ],
    "about_title": "Equipamiento pensado para el entorno clínico",
    "about_description": "En FAREMANT SPA reunimos experiencia en equipamiento clínico y acero inoxidable para apoyar el trabajo diario de consultas, hospitales y centros de salud.",
    "pillars": [
      {"id":"pillar-01","icon":"shield","title":"Acero inoxidable de alta resistencia","text":"Equipos construidos para resistir la limpieza y desinfección constantes de un recinto clínico."},
      {"id":"pillar-02","icon":"cog","title":"Diseño robusto y seguro","text":"Estructuras estables y de movimiento seguro, pensadas para el trabajo diario del personal de salud."},
      {"id":"pillar-03","icon":"wrench","title":"Diseño funcional","text":"Equipos pensados para integrarse de forma práctica al trabajo cotidiano de los recintos de salud."}
    ],
    "featured_title": "Productos destacados",
    "featured_description": "Equipos de nuestro catálogo clínico listos para agregar a su solicitud de cotización.",
    "featured_catalog_label": "Ver todo el catálogo",
    "empty_featured_title": "Estamos actualizando el catálogo.",
    "empty_featured_description": "Mientras tanto, envíenos su requerimiento y le prepararemos una propuesta.",
    "empty_featured_cta_label": "Solicitar cotización",
    "cta_title": "¿Busca equipamiento para su recinto?",
    "cta_description": "Consulte por los equipos del catálogo y reciba asesoría para su cotización.",
    "cta_primary_label": "Enviar mi requerimiento",
    "cta_secondary_label": "Explorar catálogo"
  }'::jsonb,
  show_prices     boolean not null default false,
  updated_at      timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. ÍNDICES
-- -----------------------------------------------------------------------------
create index if not exists categories_active_order_idx
  on public.categories (display_order) where is_active;

create index if not exists products_category_id_idx
  on public.products (category_id);

create index if not exists products_featured_idx
  on public.products (created_at desc) where is_active and is_featured;

create index if not exists products_active_created_idx
  on public.products (created_at desc) where is_active;

create index if not exists products_technical_specs_gin_idx
  on public.products using gin (technical_specs);

create index if not exists quotes_status_created_idx
  on public.quotes (status, created_at desc);

create index if not exists quotes_created_idx
  on public.quotes (created_at desc);

create index if not exists quote_items_quote_id_idx
  on public.quote_items (quote_id);

create index if not exists quote_items_product_id_idx
  on public.quote_items (product_id);

-- -----------------------------------------------------------------------------
-- 5. TRIGGERS updated_at (products, quotes, site_settings)
-- -----------------------------------------------------------------------------
drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_quotes_updated_at on public.quotes;
create trigger trg_quotes_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. FUNCIONES DE APOYO PARA COTIZACIONES PÚBLICAS
-- -----------------------------------------------------------------------------

-- 6.1 Comprueba (saltándose RLS) que una cotización es nueva y recién creada.
-- Se usa en la política de INSERT público de quote_items: el visitante anónimo
-- no puede leer 'quotes', así que la validación se hace con SECURITY DEFINER.
create or replace function public.is_recent_open_quote(p_quote_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.quotes q
    where q.id = p_quote_id
      and q.status = 'nueva'
      and q.created_at > now() - interval '5 minutes'
  );
$$;

revoke all on function public.is_recent_open_quote(uuid) from public;
grant execute on function public.is_recent_open_quote(uuid) to anon, authenticated;

-- 6.2 RPC atómica recomendada para el carrito de cotización:
-- crea la cotización y sus ítems en una sola transacción, toma el nombre del
-- producto desde la base de datos (no del cliente) y devuelve quote_number.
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

-- -----------------------------------------------------------------------------
-- 7. PRIVILEGIOS (mínimo necesario por rol, además de RLS)
-- -----------------------------------------------------------------------------
revoke all on public.categories, public.products, public.quotes,
              public.quote_items, public.site_settings
  from anon, authenticated;

-- Visitantes públicos (anon)
grant select on public.categories, public.products, public.site_settings to anon;
-- Solo estas columnas pueden ser escritas por un visitante: no puede fijar
-- status, internal_notes ni quote_number.
grant insert (id, contact_name, institution_name, rut_empresa, email, phone, message)
  on public.quotes to anon;
grant insert (quote_id, product_id, product_name_snapshot, quantity, notes)
  on public.quote_items to anon;
grant usage on sequence public.quote_number_seq to anon, authenticated;

-- Administradores (authenticated)
grant select, insert, update, delete
  on public.categories, public.products, public.quotes,
     public.quote_items, public.site_settings
  to authenticated;

-- -----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------
alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.quotes        enable row level security;
alter table public.quote_items   enable row level security;
alter table public.site_settings enable row level security;

-- 8.1 categories
drop policy if exists "categories_public_select_active" on public.categories;
create policy "categories_public_select_active"
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all"
  on public.categories for all
  to authenticated
  using (true) with check (true);

-- 8.2 products
drop policy if exists "products_public_select_active" on public.products;
create policy "products_public_select_active"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all"
  on public.products for all
  to authenticated
  using (true) with check (true);

-- 8.3 site_settings
drop policy if exists "site_settings_public_select" on public.site_settings;
create policy "site_settings_public_select"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_all" on public.site_settings;
create policy "site_settings_admin_all"
  on public.site_settings for all
  to authenticated
  using (true) with check (true);

-- 8.4 quotes: INSERT público controlado, sin lectura pública
drop policy if exists "quotes_public_insert" on public.quotes;
create policy "quotes_public_insert"
  on public.quotes for insert
  to anon, authenticated
  with check (status = 'nueva' and internal_notes is null);

drop policy if exists "quotes_admin_all" on public.quotes;
create policy "quotes_admin_all"
  on public.quotes for all
  to authenticated
  using (true) with check (true);

-- 8.5 quote_items: INSERT público solo sobre cotizaciones recién creadas y
-- productos activos; sin lectura pública.
drop policy if exists "quote_items_public_insert" on public.quote_items;
create policy "quote_items_public_insert"
  on public.quote_items for insert
  to anon, authenticated
  with check (
    quantity between 1 and 10000
    and public.is_recent_open_quote(quote_id)
    and (
      product_id is null
      or exists (
        select 1 from public.products p
        where p.id = product_id and p.is_active = true
      )
    )
  );

drop policy if exists "quote_items_admin_all" on public.quote_items;
create policy "quote_items_admin_all"
  on public.quote_items for all
  to authenticated
  using (true) with check (true);

-- -----------------------------------------------------------------------------
-- 9. STORAGE: bucket público products-images
-- Solo WebP, PNG y JPG, máximo 5 MB por archivo (validación a nivel de bucket).
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'products-images',
  'products-images',
  true,
  5242880,
  array['image/webp', 'image/png', 'image/jpeg']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "products_images_public_select" on storage.objects;
create policy "products_images_public_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products-images');

drop policy if exists "products_images_admin_insert" on storage.objects;
create policy "products_images_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products-images');

drop policy if exists "products_images_admin_update" on storage.objects;
create policy "products_images_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products-images')
  with check (bucket_id = 'products-images');

drop policy if exists "products_images_admin_delete" on storage.objects;
create policy "products_images_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products-images');

-- -----------------------------------------------------------------------------
-- 10. DATOS SEMILLA
-- -----------------------------------------------------------------------------

-- 10.1 Configuración del sitio (teléfono, WhatsApp, correo y dirección se
-- completan desde /admin/configuracion con los datos reales de la empresa).
insert into public.site_settings (
  id, company_name, slogan, hero_title, hero_subtitle, show_prices
) values (
  1,
  'FAREMANT SPA',
  'Soluciones que mantienen la salud',
  'Calidad y Confianza en Equipos Médicos',
  'Equipamiento en acero inoxidable e ingeniería de mantenimiento para clínicas, hospitales, pabellones quirúrgicos y centros de rehabilitación.',
  false
)
on conflict (id) do nothing;

-- 10.2 Categorías principales
insert into public.categories (name, slug, description, display_order, is_active) values
  ('Pabellón Quirúrgico', 'pabellon-quirurgico',
   'Equipamiento en acero inoxidable para pabellones y salas quirúrgicas.', 1, true),
  ('Movilidad y Traslado', 'movilidad-y-traslado',
   'Equipos para el traslado y la movilidad segura de pacientes e insumos clínicos.', 2, true),
  ('Rehabilitación', 'rehabilitacion',
   'Equipamiento para centros de rehabilitación y kinesiología.', 3, true),
  ('Mobiliario Clínico', 'mobiliario-clinico',
   'Mobiliario robusto y de fácil limpieza para entornos clínicos y hospitalarios.', 4, true)
on conflict (slug) do nothing;

-- 10.3 Primer producto real: Alargador para Pabellón
-- images queda vacío a propósito: se sube la foto desde /admin y se guarda la
-- URL pública del bucket products-images.
insert into public.products (
  category_id, sku, name, slug,
  short_description, full_description, material,
  technical_specs, features, images,
  is_featured, is_active
)
select
  c.id,
  'FRM-PAB-001',
  'Alargador para Pabellón',
  'alargador-para-pabellon',
  'Torre de acero inoxidable de alta resistencia con ganchos y base rodante, ideal para pabellones quirúrgicos.',
  'El Alargador para Pabellón es una torre de acero inoxidable de alta resistencia con columna de sección cuadrada, ganchos laterales y un gancho superior curvado, montada sobre una base de cuatro apoyos con ruedas giratorias de grado hospitalario. Su diseño robusto y seguro, junto con su fácil instalación y uso, lo hacen ideal para pabellones quirúrgicos.',
  'Acero inoxidable AISI 304',
  jsonb_build_object(
    'estructura', 'Columna de sección cuadrada con ventanas de aligeramiento',
    'base', '4 apoyos en acero inoxidable',
    'ruedas', '4 ruedas giratorias de grado hospitalario',
    'ganchos', '2 ganchos laterales y 1 gancho superior curvado',
    'acabado', 'Acero inoxidable satinado'
  ),
  array[
    'Acero inoxidable de alta resistencia',
    'Diseño robusto y seguro',
    'Fácil instalación y uso',
    'Ideal para pabellones quirúrgicos',
    'Base de 4 apoyos con ruedas giratorias de grado hospitalario',
    'Ganchos superiores para colgar accesorios'
  ],
  '{}'::text[],
  true,
  true
from public.categories c
where c.slug = 'pabellon-quirurgico'
on conflict (sku) do nothing;

-- Publicaciones Instagram incorporadas al catálogo público
insert into public.categories (name, slug, description, display_order, is_active) values
  ('Radiología', 'radiologia',
   'Equipamiento auxiliar para radiología y apoyo al personal clínico.', 5, true)
on conflict (slug) do nothing;

insert into public.products (
  category_id, sku, name, slug, short_description, full_description,
  material, technical_specs, features, images, is_featured, is_active
)
select c.id, v.sku, v.name, v.slug, v.short_description, v.full_description, v.material,
       v.technical_specs, v.features, v.images, v.is_featured, true
from (
  values
    ('pabellon-quirurgico','FRM-PAB-001','Alargador para Pabellón','alargador-para-pabellon','Torre de acero inoxidable con ganchos y base rodante.','Alargador fabricado en acero inoxidable para pabellones quirúrgicos. Incorpora columna estructural, ganchos de apoyo y base con ruedas.','Acero inoxidable','{"estructura":"Columna reforzada","ruedas":"4 ruedas giratorias","acabado":"Acero inoxidable satinado"}'::jsonb,array['Acero inoxidable','Base con ruedas','Ganchos laterales y superiores'],array['/instagram/post-02.jpg'],true),
    ('mobiliario-clinico','FRM-MOB-001','Camilla de Consulta','camilla-de-consulta','Camilla en acero inoxidable con tapizado en tevinil.','Camilla fabricada en acero inoxidable para consulta médica, con tapizado cómodo en tevinil y estructura resistente.','Acero inoxidable y tevinil','{"estructura":"Acero inoxidable","tapizado":"Tevinil","uso":"Consulta médica"}'::jsonb,array['Acero inoxidable','Tapizado tevinil','Estructura estable'],array['/instagram/post-01.jpg'],true),
    ('radiologia','FRM-RAD-001','Soporte para Chalecos Plomados','soporte-chalecos-plomados','Soporte inoxidable para chalecos plomados.','Soporte fabricado en acero inoxidable para almacenar y ordenar chalecos plomados en salas de radiología.','Acero inoxidable','{"material":"Acero inoxidable","uso":"Almacenamiento de chalecos plomados"}'::jsonb,array['Acero inoxidable','Diseño estable','Uso clínico'],array['/instagram/post-03.jpg'],true),
    ('mobiliario-clinico','FRM-MOB-002','Bandejas a Medida','bandejas-a-medida','Bandejas fabricadas a medida para procesos clínicos.','Bandejas en acero inoxidable fabricadas a medida para esterilización y equipos especializados.','Acero inoxidable','{"fabricacion":"Medidas personalizadas","uso":"Esterilización y equipos clínicos"}'::jsonb,array['Fabricación a medida','Acero inoxidable','Limpieza sencilla'],array['/instagram/post-05.jpg'],true),
    ('mobiliario-clinico','FRM-MOB-003','Mueble para Sala de Urgencias','mueble-sala-urgencias','Mueble a medida en acero inoxidable con puertas acrílicas.','Mobiliario a medida para sala de urgencias, construido en acero inoxidable con puertas de acrílico.','Acero inoxidable y acrílico','{"estructura":"Acero inoxidable","puertas":"Acrílico","fabricacion":"A medida"}'::jsonb,array['Diseño a medida','Puertas de acrílico','Acero inoxidable'],array['/instagram/post-06.jpg'],true),
    ('radiologia','FRM-RAD-002','Escabel con Pasamanos','escabel-con-pasamanos','Escabel con pasamanos, ruedas con freno y superficie antideslizante.','Escabel fabricado para sala de rayos, con pasamanos, superficie antideslizante, ruedas con freno y pintura electroestática.','Acero con pintura electroestática','{"pasamanos":"Incluidos","ruedas":"Con freno","piso":"Antideslizante","acabado":"Pintura electroestática"}'::jsonb,array['Pasamanos','Ruedas con freno','Superficie antideslizante'],array['/instagram/post-08.jpg'],true),
    ('pabellon-quirurgico','FRM-PAB-002','Soporte Articulado para Monitor','soporte-articulado-monitor','Soporte de pared articulado para monitor clínico.','Soporte articulado para fijación de monitor en pared, diseñado para sala clínica o de operaciones.','Acero inoxidable','{"fijacion":"Pared","movimiento":"Articulado","uso":"Soporte de monitor"}'::jsonb,array['Montaje en pared','Movimiento articulado','Fabricación metálica'],array['/instagram/post-09.jpg'],false),
    ('pabellon-quirurgico','FRM-PAB-003','Porta Suero para Sala de Operaciones','porta-suero-sala-operaciones','Porta suero para fijar monitores y equipos en sala de operaciones.','Porta suero diseñado para fijación en sala de operaciones y apoyo a equipos clínicos.','Acero inoxidable','{"fijacion":"Sala de operaciones","aplicacion":"Soporte de sueros y dispositivos"}'::jsonb,array['Acero inoxidable','Fijación clínica','Diseño funcional'],array['/instagram/post-10.jpg'],true),
    ('pabellon-quirurgico','FRM-PAB-004','Arco Balcánico','arcos-balcanicos','Arco balcánico de acero inoxidable con poleas, cuerdas, pesas y trapecio de mano.',E'Estructura: Marco de acero inoxidable con barras que van en la cabecera y piecera.\n\nSistema de poleas: Incluye roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis.\n\nTrapecio de mano: Barra o triángulo superior que permite al paciente erguirse o cambiar de posición por sí mismo.','Acero inoxidable','{"estructura":"Marco de acero inoxidable con barras en la cabecera y piecera","sistema_de_poleas":"Roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis","trapecio_de_mano":"Barra o triángulo superior para que el paciente pueda erguirse o cambiar de posición"}'::jsonb,array['Marco de acero inoxidable','Poleas, cuerdas y pesas','Trapecio de mano'],array['/instagram/post-04-white.jpg','/instagram/arco-balcanico-02.jpg','/instagram/post-11.jpg','/instagram/arcos-balcanicos.mp4'],true),
    ('pabellon-quirurgico','FRM-PAB-005','Porta Suero con Soporte Giratorio','porta-suero-soporte-giratorio','Porta suero con canastillo y soporte giratorio para tablet.','Porta suero con canastillo integrado y soporte giratorio para tablet o dispositivo clínico.','Acero inoxidable','{"accesorios":"Canastillo","soporte":"Giratorio para tablet","movilidad":"Base rodante"}'::jsonb,array['Canastillo integrado','Soporte giratorio','Uso clínico'],array['/instagram/post-13.jpg'],true)
) as v(category_slug,sku,name,slug,short_description,full_description,material,technical_specs,features,images,is_featured)
join public.categories c on c.slug = v.category_slug
on conflict (sku) do nothing;

update public.products
set is_active = false
where sku = 'FRM-REH-001'
  and slug = 'cama-de-traccion';

update public.products p
set category_id = c.id,
    name = 'Arco Balcánico',
    short_description = 'Arco balcánico de acero inoxidable con poleas, cuerdas, pesas y trapecio de mano.',
    full_description = E'Estructura: Marco de acero inoxidable con barras que van en la cabecera y piecera.\n\nSistema de poleas: Incluye roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis.\n\nTrapecio de mano: Barra o triángulo superior que permite al paciente erguirse o cambiar de posición por sí mismo.',
    material = 'Acero inoxidable',
    technical_specs = '{"estructura":"Marco de acero inoxidable con barras en la cabecera y piecera","sistema_de_poleas":"Roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis","trapecio_de_mano":"Barra o triángulo superior para que el paciente pueda erguirse o cambiar de posición"}'::jsonb,
    features = array['Marco de acero inoxidable','Poleas, cuerdas y pesas','Trapecio de mano'],
    images = array['/instagram/post-04-white.jpg','/instagram/arco-balcanico-02.jpg','/instagram/post-11.jpg','/instagram/arcos-balcanicos.mp4'],
    is_active = true
from public.categories c
where p.sku = 'FRM-PAB-004'
  and c.slug = 'pabellon-quirurgico';
