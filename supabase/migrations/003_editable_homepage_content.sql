alter table public.site_settings
  add column if not exists home_content jsonb;

update public.site_settings
set home_content = '{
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
}'::jsonb
where home_content is null;

alter table public.site_settings
  alter column home_content set default '{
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
  }'::jsonb;

alter table public.site_settings
  alter column home_content set not null;
