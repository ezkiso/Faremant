'use client';

import { useState } from 'react';
import { ProductImage } from '@/components/public/ProductImage';
import { cn } from '@/lib/utils';

type ProductGalleryProps = {
  images: string[];
  name: string;
};

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? null;
  const isVideo =
    current?.toLowerCase().endsWith('.mp4') || current?.toLowerCase().endsWith('.webm');

  return (
    <div className="space-y-3">
      <div className="steel-stage relative aspect-square overflow-hidden rounded-2xl border border-steel-light/70 shadow-card">
        {isVideo ? (
          <video
            src={current ?? undefined}
            controls
            autoPlay
            muted
            loop
            playsInline
            poster={images.find((src) => !src.toLowerCase().match(/\.(mp4|webm)$/)) ?? undefined}
            className="h-full w-full object-contain bg-white"
            aria-label={`Video de ${name}`}
          />
        ) : (
          <ProductImage src={current} alt={name} sizes="(min-width: 1024px) 50vw, 100vw" priority className="p-6 sm:p-10" />
        )}
      </div>

      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2" aria-label="Miniaturas del producto">
          {images.map((src, thumbIndex) => (
            <li key={`${src}-${thumbIndex}`}>
              <button
                type="button"
                onClick={() => setIndex(thumbIndex)}
                aria-label={`Ver imagen ${thumbIndex + 1} de ${images.length}`}
                aria-current={thumbIndex === index ? 'true' : undefined}
                className={cn(
                  'steel-stage relative aspect-square w-full overflow-hidden rounded-lg border-2 transition-colors',
                  thumbIndex === index ? 'border-brand' : 'border-steel-light/70 hover:border-brand-300',
                )}
              >
                {src.toLowerCase().endsWith('.mp4') || src.toLowerCase().endsWith('.webm') ? (
                  <div className="flex h-full items-center justify-center bg-navy text-xs font-bold text-white">VIDEO</div>
                ) : (
                  <ProductImage src={src} alt={`${name}, vista ${thumbIndex + 1}`} sizes="120px" className="p-1.5" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
