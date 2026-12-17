'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  PRODUCT_SORTS,
  PRODUCT_SORT_LABELS,
  buildCatalogHref,
  type ProductSort,
} from '@/lib/catalog-url';
import { cn } from '@/lib/utils';

type CatalogFiltersProps = {
  categories: { id: string; name: string; slug: string }[];
  activeCategory?: string;
  search: string;
  sort: ProductSort;
};

export function CatalogFilters({ categories, activeCategory, search, sort }: CatalogFiltersProps) {
  const router = useRouter();
  const [term, setTerm] = useState(search);

  useEffect(() => {
    setTerm(search);
  }, [search]);

  // Búsqueda con retardo para no consultar en cada tecla.
  useEffect(() => {
    const normalized = term.trim();
    if (normalized === search) return;
    const timer = setTimeout(() => {
      router.replace(buildCatalogHref({ categoria: activeCategory, q: normalized, orden: sort }), {
        scroll: false,
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [term, search, activeCategory, sort, router]);

  const chipClass = (active: boolean) =>
    cn(
      'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
      active
        ? 'border-brand bg-brand text-white'
        : 'border-steel-light bg-white text-navy hover:border-brand hover:text-brand',
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row">
        <form
          role="search"
          className="relative flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            router.replace(buildCatalogHref({ categoria: activeCategory, q: term.trim(), orden: sort }), {
              scroll: false,
            });
          }}
        >
          <label htmlFor="catalog-search" className="sr-only">
            Buscar por nombre, SKU o material
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" aria-hidden="true" />
          <input
            id="catalog-search"
            type="search"
            value={term}
            maxLength={60}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar por nombre, SKU o material (ej. AISI 304)"
            className="field-input pl-10 pr-10"
          />
          {term && (
            <button
              type="button"
              onClick={() => setTerm('')}
              aria-label="Borrar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-steel hover:bg-clinical hover:text-navy"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="md:w-60">
          <label htmlFor="catalog-sort" className="sr-only">
            Ordenar productos
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(event) =>
              router.replace(
                buildCatalogHref({ categoria: activeCategory, q: search, orden: event.target.value }),
                { scroll: false },
              )
            }
            className="field-input"
          >
            {PRODUCT_SORTS.map((option) => (
              <option key={option} value={option}>
                {PRODUCT_SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
        <Link
          href={buildCatalogHref({ q: search, orden: sort })}
          aria-current={!activeCategory ? 'true' : undefined}
          className={chipClass(!activeCategory)}
        >
          Todos los equipos
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={buildCatalogHref({ categoria: category.slug, q: search, orden: sort })}
            aria-current={activeCategory === category.slug ? 'true' : undefined}
            className={chipClass(activeCategory === category.slug)}
          >
            {category.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
