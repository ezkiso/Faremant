'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPrimaryImage } from '@/lib/utils';
import type { ProductWithCategory } from '@/types/database';

type CatalogCarouselProps = {
  products: ProductWithCategory[];
  eyebrow: string;
};

export function CatalogCarousel({ products, eyebrow }: CatalogCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentIndex = products.length > 0 ? activeIndex % products.length : 0;
  const product = products[currentIndex];

  if (!product) return null;

  const showPrevious = () => setActiveIndex((index) => (index - 1 + products.length) % products.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % products.length);
  const image = getPrimaryImage(product);

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Productos del catálogo"
      className="overflow-hidden rounded-3xl border border-steel-light/70 bg-white shadow-panel"
    >
      <div className="steel-stage relative aspect-square">
        <Link href={`/catalogo/${product.slug}`} aria-label={`Ver ${product.name}`}>
          {image ? (
            <Image
              key={image}
              src={image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              priority={currentIndex === 0}
              className="object-contain p-4 transition-opacity duration-300 sm:p-6"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-steel">Imagen no disponible</div>
          )}
        </Link>
        {products.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Producto anterior"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-md transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Producto siguiente"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-md transition-colors hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      <div className="border-t border-steel-light/70 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand">{eyebrow}</p>
            <Link href={`/catalogo/${product.slug}`} className="mt-1 block truncate font-display text-2xl font-bold leading-tight hover:text-brand">
              {product.name}
            </Link>
            {product.categories && <p className="mt-1 text-xs text-steel">{product.categories.name}</p>}
          </div>
          <span className="shrink-0 text-xs font-medium text-steel" aria-live="polite">
            {currentIndex + 1} / {products.length}
          </span>
        </div>
        {products.length > 1 && (
          <div className="mt-4 flex justify-center gap-2" aria-label="Seleccionar producto">
            {products.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Ver producto ${index + 1}: ${slide.name}`}
                aria-current={index === currentIndex ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all ${
                  index === currentIndex ? 'w-6 bg-brand' : 'w-2.5 bg-steel-light hover:bg-brand-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
