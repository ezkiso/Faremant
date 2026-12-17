-- Actualiza el equipo de tracción al producto correcto y adjunta sus medios.
-- Ejecutar en SQL Editor para bases existentes. En proyectos nuevos, schema.sql
-- ya contiene estos datos.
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
