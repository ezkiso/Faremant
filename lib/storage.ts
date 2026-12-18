import { env } from '@/lib/env';
import { STORAGE_BUCKET_PRODUCTS } from '@/types/database';

export const PRODUCT_IMAGES_PUBLIC_PREFIX = `${env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${STORAGE_BUCKET_PRODUCTS}/`;

/** Verdadero solo para URLs públicas del bucket `products-images` de este proyecto. */
export function isProductImageUrl(url: string): boolean {
  if (!url.startsWith(PRODUCT_IMAGES_PUBLIC_PREFIX)) return false;
  const rest = url.slice(PRODUCT_IMAGES_PUBLIC_PREFIX.length);
  return rest.length > 0 && !rest.includes('..') && !rest.includes('//');
}

/** Admite imágenes locales heredadas y archivos del bucket de productos. */
export function isValidProductMediaUrl(url: string): boolean {
  if (isProductImageUrl(url)) return true;
  if (!url.startsWith('/') || url.startsWith('//')) return false;

  const path = url.split(/[?#]/, 1)[0];
  if (path.split('/').includes('..')) return false;
  return /\.(?:avif|jpe?g|png|webp|gif|mp4|webm)$/i.test(path);
}

/** Ruta del objeto dentro del bucket a partir de su URL pública. */
export function storagePathFromUrl(url: string): string | null {
  if (!isProductImageUrl(url)) return null;
  const raw = url.slice(PRODUCT_IMAGES_PUBLIC_PREFIX.length).split('?')[0];
  try {
    const path = decodeURIComponent(raw);
    return path.length > 0 ? path : null;
  } catch {
    return null;
  }
}
