import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { ActiveBadge } from '@/components/admin/StatusBadge';
import { PageHeader } from '@/components/admin/PageHeader';
import { Pagination } from '@/components/admin/Pagination';
import { ProductRowActions } from '@/components/admin/ProductRowActions';
import { ProductImage } from '@/components/public/ProductImage';
import { sanitizeSearchTerm } from '@/lib/data/public';
import { createClient } from '@/lib/supabase/server';
import { getPrimaryImage } from '@/lib/utils';
import type { ProductWithCategory } from '@/types/database';

export const metadata: Metadata = { title: 'Productos' };

const PAGE_SIZE = 15;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = sanitizeSearchTerm(first(params.q) ?? '');
  const categoria = first(params.categoria) ?? '';
  const estado = ['activos', 'inactivos', 'destacados', 'carrusel'].includes(first(params.estado) ?? '') ? first(params.estado)! : '';
  const page = Math.min(500, Math.max(1, parseInt(first(params.page) ?? '1', 10) || 1));

  const supabase = await createClient();
  const categoriesQuery = supabase.from('categories').select('id, name').order('display_order');

  let query = supabase
    .from('products')
    .select('id, category_id, sku, name, slug, material, images, is_featured, is_in_carousel, is_active, categories(id, name, slug)', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (q) query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%,material.ilike.%${q}%`);
  if (/^[0-9a-f-]{36}$/i.test(categoria)) query = query.eq('category_id', categoria);
  if (estado === 'activos') query = query.eq('is_active', true);
  if (estado === 'inactivos') query = query.eq('is_active', false);
  if (estado === 'destacados') query = query.eq('is_featured', true);
  if (estado === 'carrusel') query = query.eq('is_in_carousel', true);

  const from = (page - 1) * PAGE_SIZE;
  const [{ data: categories }, { data, count, error }] = await Promise.all([
    categoriesQuery,
    query.range(from, from + PAGE_SIZE - 1),
  ]);
  if (error) {
    if (error.code === '42703' && error.message.includes('is_in_carousel')) {
      console.warn('[AdminProductsPage] Falta aplicar supabase/migrations/005_independent_product_carousel.sql.');
    } else {
      console.error('[AdminProductsPage]', error.code, error.message);
    }
  }

  const products = data ?? [];
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const hrefFor = (target: number) => {
    const search = new URLSearchParams();
    if (q) search.set('q', q);
    if (categoria) search.set('categoria', categoria);
    if (estado) search.set('estado', estado);
    if (target > 1) search.set('page', String(target));
    const text = search.toString();
    return text ? `/admin/productos?${text}` : '/admin/productos';
  };

  return (
    <>
      <PageHeader
        title="Productos"
        description="Administre el catálogo: fotos, SKU, medidas y especificaciones técnicas."
        actions={
          <Link href="/admin/productos/nuevo" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo producto
          </Link>
        }
      />

      <form method="get" className="surface-card mb-6 grid gap-3 p-4 md:grid-cols-[1fr_14rem_11rem_auto]">
        <div className="relative">
          <label htmlFor="admin-q" className="sr-only">Buscar por nombre, SKU o material</label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" aria-hidden="true" />
          <input id="admin-q" name="q" defaultValue={q} placeholder="Buscar por nombre, SKU o material" className="field-input pl-10" />
        </div>
        <div>
          <label htmlFor="admin-categoria" className="sr-only">Categoría</label>
          <select id="admin-categoria" name="categoria" defaultValue={categoria} className="field-input">
            <option value="">Todas las categorías</option>
            {(categories ?? []).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="admin-estado" className="sr-only">Estado</label>
          <select id="admin-estado" name="estado" defaultValue={estado} className="field-input">
            <option value="">Todos los estados</option>
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
            <option value="destacados">Destacados</option>
            <option value="carrusel">En carrusel</option>
          </select>
        </div>
        <button type="submit" className="btn-navy">Filtrar</button>
      </form>

      <div className="surface-card overflow-hidden">
        {error ? (
          <div role="alert" className="m-4 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
            <p className="font-semibold">No se pudo cargar la lista de productos.</p>
            {error.code === '42703' && error.message.includes('is_in_carousel') ? (
              <p className="mt-1">
                La base de datos aún no tiene la columna del carrusel. Ejecute primero la migración
                <code className="mx-1 rounded bg-amber-100 px-1">005_independent_product_carousel.sql</code>
                y vuelva a cargar esta página.
              </p>
            ) : (
              <p className="mt-1">Revise la conexión con la base de datos e inténtelo nuevamente.</p>
            )}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold">No hay productos con esos filtros.</p>
            <Link href="/admin/productos/nuevo" className="btn-primary mt-4">Crear el primer producto</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">Listado de productos</caption>
              <thead className="border-b border-steel-light/70 bg-clinical text-steel-dark">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Producto</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Categoría</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-light/60">
                {products.map((product) => (
                  <tr key={product.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="steel-stage relative h-32 w-32 shrink-0 overflow-hidden rounded-lg border border-steel-light/70">
                          <ProductImage src={getPrimaryImage(product)} alt={product.name} sizes="56px" className="p-1" />
                        </div>
                        <div className="min-w-0">
                          <Link href={`/admin/productos/${product.id}/editar`} className="font-semibold hover:text-brand">{product.name}</Link>
                          <p className="text-xs text-steel">SKU {product.sku}{product.material ? ` · ${product.material}` : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-steel-dark">{product.categories?.name ?? 'Sin categoría'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <ActiveBadge active={product.is_active} />
                        {product.is_featured && <span className="badge">Destacado</span>}
                        {product.is_in_carousel && <span className="badge">En carrusel</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <ProductRowActions id={product.id} slug={product.slug} name={product.name} isActive={product.is_active} isFeatured={product.is_featured} isInCarousel={product.is_in_carousel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-sm text-steel-dark">{total} {total === 1 ? 'producto' : 'productos'}</p>
      <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
    </>
  );
}
