# FAREMANT SPA - Sitio público y panel de administración

Contiene el proyecto completo (Fase 1 + Fase 2) listo para instalar.

## Puesta en marcha

1. `npm install`
2. Copiar `.env.example` a `.env.local` y completar la URL y la anon key de Supabase.
   Define `NEXT_PUBLIC_SITE_URL` con el dominio canónico de producción (`https://faremant.vercel.app` por ahora).
   En Vercel, configura el mismo valor en las variables de entorno de Production y vuelve a desplegar.
3. Base de datos:
   - Proyecto nuevo: ejecutar `supabase/schema.sql` completo.
   - Proyecto existente: ejecutar las migraciones pendientes. `002_submit_quote_sin_productos.sql`
     habilita cotizaciones de proyecto a medida; `003_editable_homepage_content.sql` habilita la edición de la portada;
     `004_product_carousel.sql` simplifica la selección del carrusel; `005_independent_product_carousel.sql`
     separa el carrusel de los productos destacados; `006_admin_query_optimizations.sql` reduce cargas
     innecesarias en el panel.
4. Supabase > Authentication: desactivar "Allow new users to sign up" y crear el usuario administrador.
5. `npm run dev` y abrir http://localhost:3000

## Acceso al panel

- Abrir `/login` para iniciar sesión; `/admin` redirige allí si no hay una sesión activa.
- El panel requiere un usuario creado previamente en Supabase Authentication. No hay registro público.
- Tras iniciar sesión, `/admin` permite administrar productos, categorías, cotizaciones y configuración.

Versiones: Next.js 15, React 19, Tailwind 3.4 y Zod 3 (no actualizar a Zod 4 sin ajustar `required_error`).
Verificación realizada: `npm run typecheck` sin errores y compilación de Tailwind correcta.

## Archivos nuevos o modificados en la Fase 2

- Estilos: `tailwind.config.ts`, `app/globals.css`, `app/layout.tsx`, `components/public/Waves.tsx`
- Carrito: `context/QuoteCartContext.tsx`
- Navegación y tarjetas: `Navbar`, `Footer`, `ProductCard`, `BrandLogo`, `ProductImage`, `QuantityStepper`,
  `AddToQuoteButton`, `CatalogFilters`, `ProductGallery`, `ProductPurchasePanel`, `QuoteForm` (en `components/public/`)
- Páginas: `app/(public)/` -> `layout.tsx`, `page.tsx`, `catalogo/page.tsx`, `catalogo/[slug]/page.tsx`, `cotizar/page.tsx`, `not-found.tsx`
- Validación y envío: `lib/validations/quote.ts`, `actions/quotes.ts` (`submitQuoteAction`), `lib/rate-limit.ts`
- Panel: `app/(auth)/login/`, `app/admin/`, `components/admin/`, `actions/auth.ts`, `lib/admin/`
- Portada editable: `components/admin/HomePageContentEditor.tsx`, `lib/home-content.ts`,
  `supabase/migrations/003_editable_homepage_content.sql`
- Datos: `lib/data/public.ts`, `lib/catalog-url.ts`, `lib/storage.ts`, `lib/utils.ts`
- Imagen para compartir: `public/brand/og-image-logo.png` (1200 × 630, solo el logo)
- SQL: `supabase/migrations/002_submit_quote_sin_productos.sql` (y `schema.sql` actualizado)

## Pendientes conocidos

- El producto semilla no tiene fotos en Storage: mientras tanto se usa `public/brand/alargador-pabellon.jpg`
  (la ficha gráfica completa). Al subir fotos desde /admin (Fase 3), esas fotos tienen prioridad.
- Teléfono, WhatsApp, correo y dirección se completan en `site_settings`; sin WhatsApp, los botones de WhatsApp se ocultan.
- El límite de envíos (5 cada 10 min por IP) es en memoria: sirve como freno básico. Para protección fuerte,
  agregar Cloudflare Turnstile o un contador compartido en una fase posterior.
