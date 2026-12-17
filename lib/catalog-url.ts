// Módulo puro (sin dependencias de servidor): lo usan páginas de servidor y componentes de cliente.

export const PRODUCT_SORTS = ['destacados', 'recientes', 'nombre', 'nombre-desc', 'sku'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
export const DEFAULT_SORT: ProductSort = 'destacados';

export const PRODUCT_SORT_LABELS: Record<ProductSort, string> = {
  destacados: 'Destacados primero',
  recientes: 'Más recientes',
  nombre: 'Nombre (A–Z)',
  'nombre-desc': 'Nombre (Z–A)',
  sku: 'SKU',
};

export function parseSort(value: string | undefined): ProductSort {
  return (PRODUCT_SORTS as readonly string[]).includes(value ?? '')
    ? (value as ProductSort)
    : DEFAULT_SORT;
}

export type CatalogParams = {
  categoria?: string;
  q?: string;
  orden?: string;
  page?: number;
};

export function buildCatalogHref(params: CatalogParams): string {
  const search = new URLSearchParams();
  if (params.categoria) search.set('categoria', params.categoria);
  if (params.q) search.set('q', params.q);
  if (params.orden && params.orden !== DEFAULT_SORT) search.set('orden', params.orden);
  if (params.page && params.page > 1) search.set('page', String(params.page));
  const query = search.toString();
  return query ? `/catalogo?${query}` : '/catalogo';
}
