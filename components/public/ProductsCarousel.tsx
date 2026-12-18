'use client';

import { useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type ProductsCarouselProps = {
  children: ReactNode;
  itemCount: number;
};

export function ProductsCarousel({ children, itemCount }: ProductsCarouselProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: -1 | 1) => {
    const list = listRef.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div className="mt-10">
      {itemCount > 1 && (
        <div className="mb-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Productos anteriores"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-steel-light bg-white text-navy hover:border-brand hover:text-brand"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Productos siguientes"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-steel-light bg-white text-navy hover:border-brand hover:text-brand"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
      <div
        ref={listRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Productos destacados"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-3 focus-visible:rounded-xl"
      >
        {children}
      </div>
    </div>
  );
}
