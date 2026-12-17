import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { env } from '@/lib/env';
import { cn } from '@/lib/utils';

const SUPABASE_HOSTNAME = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname;

/** Solo se renderizan imágenes locales o del Storage de Supabase configurado. */
function isAllowedSrc(src: string): boolean {
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && url.hostname === SUPABASE_HOSTNAME;
  } catch {
    return false;
  }
}

type ProductImageProps = {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Imagen de producto que llena su contenedor (el padre debe ser `relative` con altura definida). */
export function ProductImage({ src, alt, sizes, priority = false, className }: ProductImageProps) {
  if (!src || !isAllowedSrc(src)) {
    return (
      <div
        role="img"
        aria-label={`Imagen no disponible de ${alt}`}
        className="flex h-full w-full flex-col items-center justify-center gap-2 text-steel"
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />
        <span className="text-xs font-medium">Imagen no disponible</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn('object-contain p-4 sm:p-6', className)}
    />
  );
}
