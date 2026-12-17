'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type CatalogSlide = {
  id: string;
  src: string;
  alt: string;
  label: string;
};

type CatalogCarouselProps = {
  slides: CatalogSlide[];
  eyebrow: string;
};

export function CatalogCarousel({ slides, eyebrow }: CatalogCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const activeSlide = slides[currentIndex];

  if (!activeSlide) return null;

  const showPrevious = () => setActiveIndex((currentIndex - 1 + slides.length) % slides.length);
  const showNext = () => setActiveIndex((currentIndex + 1) % slides.length);

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Imágenes del catálogo clínico"
      className="overflow-hidden rounded-3xl border border-steel-light/70 bg-white shadow-panel"
    >
      <div className="steel-stage relative aspect-square">
        <Image
          key={activeSlide.id}
          src={activeSlide.src}
          alt={activeSlide.alt}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          priority={currentIndex === 0}
          className="object-contain p-4 transition-opacity duration-300 sm:p-6"
        />
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Imagen anterior"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-md transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Imagen siguiente"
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
            <p className="mt-1 truncate font-display text-2xl font-bold leading-tight">{activeSlide.label}</p>
          </div>
          <span className="shrink-0 text-xs font-medium text-steel" aria-live="polite">
            {currentIndex + 1} / {slides.length}
          </span>
        </div>
        {slides.length > 1 && (
          <div className="mt-4 flex justify-center gap-2" aria-label="Seleccionar imagen">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Ver imagen ${index + 1}: ${slide.label}`}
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
