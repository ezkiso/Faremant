import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CatalogFilters } from '@/components/public/CatalogFilters';
import { ProductCard } from '@/components/public/ProductCard';
import { WaveDivider } from '@/components/public/Waves';
import { buildCatalogHref, parseSort } from '@/lib/catalog-url';
import {
  CATALOG_PAGE_SIZE,
  getActiveCategories,
  getCatalogProducts,
  getSiteSettings,
  sanitizeSearchTerm,
} from '@/lib/data/public';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Catálogo Clínico',
  description:
    'Catálogo de equipos médicos en acero inoxidable para pabellones quirúrgicos, movilidad y traslado, rehabilitación y mobiliario clínico.',
  alternates: { canonical: '/catalogo' },
  openGraph: {
    title: 'Catálogo Clínico de FAREMANT SPA',
    description:
      'Equipos médicos en acero inoxidable para pabellones quirúrgicos, movilidad, rehabilitación y mobiliario clínico.',
    url: '/catalogo',
    images: [
      {
        url: '/brand/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FAREMANT SPA: equipamiento médico en acero inoxidable',
      },
    ],
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = sanitizeSearchTerm(first(params.q) ?? '');
  const sort = parseSort(first(params.orden));
  const page = Math.min(500, Math.max(1, parseInt(first(params.page) ?? '1', 10) || 1));

  const [settings, categories] = await Promise.all([getSiteSettings(), getActiveCategories()]);
  const activeCategory = categories.find((category) => category.slug === first(params.categoria));

  const { products, total } = await getCatalogProducts({
    categoryId: activeCategory?.id,
    search,
    sort,
    page,
  });

  const totalPages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  const hrefFor = (target: number) =>
    buildCatalogHref({ categoria: activeCategory?.slug, q: search, orden: sort, page: target });

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );

  return (
    <>
      <section className="relative bg-navy-gradient pt-12 text-white">
        <div className="container pb-20 sm:pb-24">
          <h1 className="font-display text-5xl font-bold text-white sm:text-6xl">Catálogo Clínico</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-200">
            Equipamiento en acero inoxidable para pabellones quirúrgicos, movilidad, rehabilitación y mobiliario clínico.
          </p>
        </div>
        <WaveDivider className="absolute inset-x-0 bottom-0 text-white" idPrefix="cat-hero" />
      </section>

      <section className="bg-white pb-16 pt-8 sm:pb-24">
        <div className="container space-y-8">
          <CatalogFilters
            categories={categories.map(({ id, name, slug }) => ({ id, name, slug }))}
            activeCategory={activeCategory?.slug}
            search={search}
            sort={sort}
          />

          <div className="flex items-center justify-between border-b border-steel-light/70 pb-3">
            <p className="text-sm text-steel-dark" aria-live="polite">
              {total === 0
                ? 'Sin resultados'
                : `${total} ${total === 1 ? 'equipo' : 'equipos'}${activeCategory ? ` en ${activeCategory.name}` : ''}${search ? ` para “${search}”` : ''}`}
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} showPrices={settings.show_prices} priority={index < 4} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-steel-light bg-clinical p-10 text-center">
              <h2 className="font-display text-2xl font-bold">No encontramos equipos con esos filtros</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-steel-dark">
                Pruebe con otro término o quite los filtros. Si necesita ayuda para identificar un equipo, contáctenos.
              </p>
              <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/catalogo" className="btn-outline">
                  Quitar filtros
                </Link>
                <Link href="/cotizar" className="btn-primary">
                  Consultar por equipos
                </Link>
              </div>
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label="Paginación del catálogo" className="flex items-center justify-center gap-1.5 pt-4">
              {page > 1 && (
                <Link href={hrefFor(page - 1)} className="btn-outline btn-sm" aria-label="Página anterior">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Anterior
                </Link>
              )}
              {pageNumbers.map((n, i) => {
                const previous = pageNumbers[i - 1];
                return (
                  <span key={n} className="flex items-center gap-1.5">
                    {previous !== undefined && n - previous > 1 && <span className="px-1 text-steel">…</span>}
                    <Link
                      href={hrefFor(n)}
                      aria-current={n === page ? 'page' : undefined}
                      aria-label={`Página ${n}`}
                      className={cn(
                        'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold',
                        n === page ? 'bg-brand text-white' : 'text-navy hover:bg-clinical',
                      )}
                    >
                      {n}
                    </Link>
                  </span>
                );
              })}
              {page < totalPages && (
                <Link href={hrefFor(page + 1)} className="btn-outline btn-sm" aria-label="Página siguiente">
                  Siguiente
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
