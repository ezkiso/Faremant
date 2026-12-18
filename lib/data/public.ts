import 'server-only';

import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_HOME_CONTENT } from '@/lib/home-content';
import type { ProductSort } from '@/lib/catalog-url';
import type { CategoryRow, ProductRow, ProductWithCategory, SiteSettingsRow } from '@/types/database';

const PRODUCT_SELECT = '*, categories(id, name, slug)';
export const CATALOG_PAGE_SIZE = 12;
const reportedMissingTables = new Set<string>();

function logDataError(source: string, error: { code: string; message: string }): void {
  if (error.code !== 'PGRST205' && error.code !== '42P01') {
    console.error(`[${source}]`, error.code, error.message);
    return;
  }

  const table = error.message.match(/public\.([a-zA-Z0-9_]+)/)?.[1] ?? source;
  if (reportedMissingTables.has(table)) return;

  reportedMissingTables.add(table);
  console.warn(
    `[${source}] Supabase no tiene disponible public.${table}. Se usarán datos de respaldo; ejecute supabase/schema.sql para inicializar las tablas.`,
  );
}

const FALLBACK_CATEGORIES: CategoryRow[] = [
  { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico', description: 'Equipamiento para pabellones y salas quirúrgicas.', display_order: 1, is_active: true, created_at: new Date(0).toISOString() },
  { id: 'cat-movilidad', name: 'Movilidad y Traslado', slug: 'movilidad-y-traslado', description: 'Equipos para movilidad segura de pacientes e insumos.', display_order: 2, is_active: true, created_at: new Date(0).toISOString() },
  { id: 'cat-rehabilitacion', name: 'Rehabilitación', slug: 'rehabilitacion', description: 'Equipamiento para rehabilitación y kinesiología.', display_order: 3, is_active: true, created_at: new Date(0).toISOString() },
  { id: 'cat-mobiliario', name: 'Mobiliario Clínico', slug: 'mobiliario-clinico', description: 'Mobiliario clínico resistente y fácil de limpiar.', display_order: 4, is_active: true, created_at: new Date(0).toISOString() },
  { id: 'cat-radiologia', name: 'Radiología', slug: 'radiologia', description: 'Equipamiento auxiliar para salas de radiología.', display_order: 5, is_active: true, created_at: new Date(0).toISOString() },
];

const FALLBACK_PRODUCTS = ([
  { id: 'fallback-alargador', category_id: 'cat-pabellon', sku: 'FRM-PAB-001', name: 'Alargador para Pabellón', slug: 'alargador-para-pabellon', short_description: 'Torre de acero inoxidable con ganchos y base rodante.', full_description: 'Alargador fabricado en acero inoxidable para pabellones quirúrgicos. Incorpora columna estructural, ganchos de apoyo y base con ruedas.', material: 'Acero inoxidable', technical_specs: { estructura: 'Columna reforzada', ruedas: '4 ruedas giratorias', acabados: 'Acero inoxidable satinado' }, features: ['Acero inoxidable', 'Base con ruedas', 'Ganchos laterales y superiores'], images: ['/instagram/post-02.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z', categories: { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico' } },
  { id: 'fallback-camilla', category_id: 'cat-mobiliario', sku: 'FRM-MOB-001', name: 'Camilla de Consulta', slug: 'camilla-de-consulta', short_description: 'Camilla en acero inoxidable con tapizado en tevinil.', full_description: 'Camilla fabricada en acero inoxidable para consulta médica, con tapizado cómodo en tevinil y estructura resistente.', material: 'Acero inoxidable y tevinil', technical_specs: { estructura: 'Acero inoxidable', tapizado: 'Tevinil', uso: 'Consulta médica' }, features: ['Acero inoxidable', 'Tapizado tevinil', 'Estructura estable'], images: ['/instagram/post-01.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-05T00:00:00.000Z', updated_at: '2026-08-05T00:00:00.000Z', categories: { id: 'cat-mobiliario', name: 'Mobiliario Clínico', slug: 'mobiliario-clinico' } },
  { id: 'fallback-chalecos', category_id: 'cat-radiologia', sku: 'FRM-RAD-001', name: 'Soporte para Chalecos Plomados', slug: 'soporte-chalecos-plomados', short_description: 'Soporte inoxidable para chalecos plomados.', full_description: 'Soporte fabricado en acero inoxidable para almacenar y ordenar chalecos plomados en salas de radiología.', material: 'Acero inoxidable', technical_specs: { material: 'Acero inoxidable', uso: 'Almacenamiento de chalecos plomados' }, features: ['Acero inoxidable', 'Diseño estable', 'Uso clínico'], images: ['/instagram/post-03.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-07-27T00:00:00.000Z', updated_at: '2026-07-27T00:00:00.000Z', categories: { id: 'cat-radiologia', name: 'Radiología', slug: 'radiologia' } },
  { id: 'fallback-bandejas', category_id: 'cat-mobiliario', sku: 'FRM-MOB-002', name: 'Bandejas a Medida', slug: 'bandejas-a-medida', short_description: 'Bandejas fabricadas a medida para procesos clínicos.', full_description: 'Bandejas en acero inoxidable fabricadas a medida para esterilización y equipos especializados.', material: 'Acero inoxidable', technical_specs: { fabricación: 'Medidas personalizadas', uso: 'Esterilización y equipos clínicos' }, features: ['Fabricación a medida', 'Acero inoxidable', 'Limpieza sencilla'], images: ['/instagram/post-05.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-22T00:00:00.000Z', updated_at: '2026-08-22T00:00:00.000Z', categories: { id: 'cat-mobiliario', name: 'Mobiliario Clínico', slug: 'mobiliario-clinico' } },
  { id: 'fallback-mueble-urgencias', category_id: 'cat-mobiliario', sku: 'FRM-MOB-003', name: 'Mueble para Sala de Urgencias', slug: 'mueble-sala-urgencias', short_description: 'Mueble a medida en acero inoxidable con puertas acrílicas.', full_description: 'Mobiliario a medida para sala de urgencias, construido en acero inoxidable con puertas de acrílico.', material: 'Acero inoxidable y acrílico', technical_specs: { estructura: 'Acero inoxidable', puertas: 'Acrílico', fabricación: 'A medida' }, features: ['Diseño a medida', 'Puertas de acrílico', 'Acero inoxidable'], images: ['/instagram/post-06.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-10T00:00:00.000Z', updated_at: '2026-08-10T00:00:00.000Z', categories: { id: 'cat-mobiliario', name: 'Mobiliario Clínico', slug: 'mobiliario-clinico' } },
  { id: 'fallback-escabel', category_id: 'cat-radiologia', sku: 'FRM-RAD-002', name: 'Escabel con Pasamanos', slug: 'escabel-con-pasamanos', short_description: 'Escabel con pasamanos, ruedas con freno y superficie antideslizante.', full_description: 'Escabel fabricado para sala de rayos, con pasamanos, superficie antideslizante, ruedas con freno y pintura electroestática.', material: 'Acero con pintura electroestática', technical_specs: { pasamanos: 'Incluidos', ruedas: 'Con freno', piso: 'Antideslizante', acabado: 'Pintura electroestática' }, features: ['Pasamanos', 'Ruedas con freno', 'Superficie antideslizante'], images: ['/instagram/post-08.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-10T00:00:00.000Z', updated_at: '2026-08-10T00:00:00.000Z', categories: { id: 'cat-radiologia', name: 'Radiología', slug: 'radiologia' } },
  { id: 'fallback-monitor', category_id: 'cat-pabellon', sku: 'FRM-PAB-002', name: 'Soporte Articulado para Monitor', slug: 'soporte-articulado-monitor', short_description: 'Soporte de pared articulado para monitor clínico.', full_description: 'Soporte articulado para fijación de monitor en pared, diseñado para sala clínica o de operaciones.', material: 'Acero inoxidable', technical_specs: { fijación: 'Pared', movimiento: 'Articulado', uso: 'Soporte de monitor' }, features: ['Montaje en pared', 'Movimiento articulado', 'Fabricación metálica'], images: ['/instagram/post-09.jpg'], price_clp: null, is_featured: false, is_active: true, created_at: '2026-08-10T00:00:00.000Z', updated_at: '2026-08-10T00:00:00.000Z', categories: { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico' } },
  { id: 'fallback-portasuero', category_id: 'cat-pabellon', sku: 'FRM-PAB-003', name: 'Porta Suero para Sala de Operaciones', slug: 'porta-suero-sala-operaciones', short_description: 'Porta suero para fijar monitores y equipos en sala de operaciones.', full_description: 'Porta suero diseñado para fijación en sala de operaciones y apoyo a equipos clínicos.', material: 'Acero inoxidable', technical_specs: { fijación: 'Sala de operaciones', aplicación: 'Soporte de sueros y dispositivos' }, features: ['Acero inoxidable', 'Fijación clínica', 'Diseño funcional'], images: ['/instagram/post-10.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-10T00:00:00.000Z', updated_at: '2026-08-10T00:00:00.000Z', categories: { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico' } },
  { id: 'fallback-arcos', category_id: 'cat-pabellon', sku: 'FRM-PAB-004', name: 'Arco Balcánico', slug: 'arcos-balcanicos', short_description: 'Arco balcánico de acero inoxidable con poleas, cuerdas, pesas y trapecio de mano.', full_description: 'Estructura: Marco de acero inoxidable con barras que van en la cabecera y piecera.\n\nSistema de poleas: Incluye roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis.\n\nTrapecio de mano: Barra o triángulo superior que permite al paciente erguirse o cambiar de posición por sí mismo.', material: 'Acero inoxidable', technical_specs: { estructura: 'Marco de acero inoxidable con barras en la cabecera y piecera', sistema_de_poleas: 'Roldanas, cuerdas y pesas para terapias de tracción esquelética o cutánea en extremidades y pelvis', trapecio_de_mano: 'Barra o triángulo superior para que el paciente pueda erguirse o cambiar de posición' }, features: ['Marco de acero inoxidable', 'Poleas, cuerdas y pesas', 'Trapecio de mano'], images: ['/instagram/post-04-white.jpg', '/instagram/arco-balcanico-02.jpg', '/instagram/post-11.jpg', '/instagram/arcos-balcanicos.mp4'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-31T00:00:00.000Z', updated_at: '2026-08-31T00:00:00.000Z', categories: { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico' } },
  { id: 'fallback-portatablet', category_id: 'cat-pabellon', sku: 'FRM-PAB-005', name: 'Porta Suero con Soporte Giratorio', slug: 'porta-suero-soporte-giratorio', short_description: 'Porta suero con canastillo y soporte giratorio para tablet.', full_description: 'Porta suero con canastillo integrado y soporte giratorio para tablet o dispositivo clínico.', material: 'Acero inoxidable', technical_specs: { accesorios: 'Canastillo', soporte: 'Giratorio para tablet', movilidad: 'Base rodante' }, features: ['Canastillo integrado', 'Soporte giratorio', 'Uso clínico'], images: ['/instagram/post-13.jpg'], price_clp: null, is_featured: true, is_active: true, created_at: '2026-08-10T00:00:00.000Z', updated_at: '2026-08-10T00:00:00.000Z', categories: { id: 'cat-pabellon', name: 'Pabellón Quirúrgico', slug: 'pabellon-quirurgico' } },
] satisfies Array<Omit<ProductWithCategory, 'is_in_carousel'>>).map((product) => ({
  ...product,
  is_in_carousel: product.is_featured,
}));

export const DEFAULT_SITE_SETTINGS: SiteSettingsRow = {
  id: 1,
  company_name: 'FAREMANT SPA',
  slogan: 'Soluciones que mantienen la salud',
  phone: null,
  whatsapp_number: null,
  contact_email: null,
  address: null,
  hero_title: 'Calidad y Confianza en Equipos Médicos',
  hero_subtitle:
    'Equipamiento clínico y mobiliario en acero inoxidable para consultas, urgencias, pabellones y centros de rehabilitación.',
  home_content: DEFAULT_HOME_CONTENT,
  show_prices: false,
  updated_at: new Date(0).toISOString(),
};

export const getSiteSettings = cache(async (): Promise<SiteSettingsRow> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
  if (error) {
    logDataError('getSiteSettings', error);
  }
  return data
    ? {
        ...DEFAULT_SITE_SETTINGS,
        ...data,
        home_content: { ...DEFAULT_HOME_CONTENT, ...(data.home_content ?? {}) },
      }
    : DEFAULT_SITE_SETTINGS;
});

export const getActiveCategories = cache(async (): Promise<CategoryRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) {
    logDataError('getActiveCategories', error);
    return FALLBACK_CATEGORIES;
  }
  return data?.length ? data : FALLBACK_CATEGORIES;
});

export async function getFeaturedProducts(limit = 6): Promise<ProductWithCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) {
    logDataError('getFeaturedProducts', error);
    return FALLBACK_PRODUCTS.filter((product) => product.is_featured).slice(0, limit);
  }
  return (data ?? []) as unknown as ProductWithCategory[];
}

export async function getCarouselProducts(): Promise<ProductWithCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .eq('is_in_carousel', true)
    .order('created_at', { ascending: false });
  if (error) {
    if (error.code === '42703' && error.message.includes('is_in_carousel')) {
      console.warn('[getCarouselProducts] Falta aplicar supabase/migrations/005_independent_product_carousel.sql; se usarán los productos destacados.');
      return getFeaturedProducts(6);
    }
    logDataError('getCarouselProducts', error);
    return [];
  }
  return (data ?? []) as unknown as ProductWithCategory[];
}

/** Elimina caracteres con significado especial en filtros PostgREST / ILIKE. */
export function sanitizeSearchTerm(raw: string): string {
  return raw
    .replace(/[%_,()*\\"'`;:<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export type CatalogQuery = {
  categoryId?: string;
  search: string;
  sort: ProductSort;
  page: number;
};

export async function getCatalogProducts(
  query: CatalogQuery,
): Promise<{ products: ProductWithCategory[]; total: number }> {
  const supabase = await createClient();

  let builder = supabase
    .from('products')
    .select(PRODUCT_SELECT, { count: 'exact' })
    .eq('is_active', true);

  if (query.categoryId) {
    builder = builder.eq('category_id', query.categoryId);
  }

  if (query.search) {
    const term = query.search;
    builder = builder.or(`name.ilike.%${term}%,sku.ilike.%${term}%,material.ilike.%${term}%`);
  }

  switch (query.sort) {
    case 'recientes':
      builder = builder.order('created_at', { ascending: false });
      break;
    case 'nombre':
      builder = builder.order('name', { ascending: true });
      break;
    case 'nombre-desc':
      builder = builder.order('name', { ascending: false });
      break;
    case 'sku':
      builder = builder.order('sku', { ascending: true });
      break;
    default:
      builder = builder
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });
  }

  const from = (query.page - 1) * CATALOG_PAGE_SIZE;
  const { data, error, count } = await builder.range(from, from + CATALOG_PAGE_SIZE - 1);

  if (error) {
    logDataError('getCatalogProducts', error);
    const filtered = filterFallbackCatalog(FALLBACK_PRODUCTS, query);
    return { products: filtered.slice((query.page - 1) * CATALOG_PAGE_SIZE, query.page * CATALOG_PAGE_SIZE), total: filtered.length };
  }
  const products = (data ?? []) as unknown as ProductWithCategory[];
  if (!products.length) {
    const filtered = filterFallbackCatalog(FALLBACK_PRODUCTS, query);
    return { products: filtered.slice((query.page - 1) * CATALOG_PAGE_SIZE, query.page * CATALOG_PAGE_SIZE), total: filtered.length };
  }
  return { products, total: count ?? 0 };
}

export type ProductSitemapEntry = Pick<ProductRow, 'slug' | 'updated_at'>;

export async function getActiveProductSitemapEntries(): Promise<ProductSitemapEntry[]> {
  const supabase = await createClient();
  const pageSize = 500;
  const entries: ProductSitemapEntry[] = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('products')
      .select('slug, updated_at')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .order('slug', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      logDataError('getActiveProductSitemapEntries', error);
      return FALLBACK_PRODUCTS.filter((product) => product.is_active).map(({ slug, updated_at }) => ({
        slug,
        updated_at,
      }));
    }

    entries.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }

  return entries.length
    ? entries
    : FALLBACK_PRODUCTS.filter((product) => product.is_active).map(({ slug, updated_at }) => ({ slug, updated_at }));
}

function filterFallbackCatalog(products: ProductWithCategory[], query: CatalogQuery): ProductWithCategory[] {
  let filtered = [...products];

  if (query.categoryId) {
    filtered = filtered.filter((product) => product.category_id === query.categoryId);
  }
  if (query.search) {
    const term = query.search.toLocaleLowerCase('es');
    filtered = filtered.filter((product) =>
      [product.name, product.sku, product.material ?? '', product.short_description ?? '']
        .join(' ')
        .toLocaleLowerCase('es')
        .includes(term),
    );
  }

  switch (query.sort) {
    case 'recientes':
      filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));
      break;
    case 'nombre':
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      break;
    case 'nombre-desc':
      filtered.sort((a, b) => b.name.localeCompare(a.name, 'es'));
      break;
    case 'sku':
      filtered.sort((a, b) => a.sku.localeCompare(b.sku, 'es'));
      break;
  }

  return filtered;
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductWithCategory | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) {
    logDataError('getProductBySlug', error);
    return FALLBACK_PRODUCTS.find((product) => product.slug === slug) ?? null;
  }
  return (data as unknown as ProductWithCategory | null) ?? FALLBACK_PRODUCTS.find((product) => product.slug === slug) ?? null;
});

export async function getRelatedProducts(
  categoryId: string,
  excludeProductId: string,
  limit = 3,
): Promise<ProductWithCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .eq('category_id', categoryId)
    .neq('id', excludeProductId)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) {
    logDataError('getRelatedProducts', error);
      return FALLBACK_PRODUCTS
      .filter((product) => product.category_id === categoryId && product.id !== excludeProductId)
      .slice(0, limit);
  }
  const products = (data ?? []) as unknown as ProductWithCategory[];
  return products.length
    ? products
    : FALLBACK_PRODUCTS
        .filter((product) => product.category_id === categoryId && product.id !== excludeProductId)
        .slice(0, limit);
}
