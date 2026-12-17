import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Json, ProductRow } from '@/types/database';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export function formatClp(value: number): string {
  return clpFormatter.format(value);
}

/**
 * Imágenes locales de respaldo para productos que todavía no tienen fotos
 * subidas a Supabase Storage. En cuanto se sube una foto desde /admin
 * (products.images), esa foto tiene prioridad y este mapa deja de usarse.
 */
const LOCAL_PRODUCT_IMAGES: Readonly<Record<string, string>> = {
  'alargador-para-pabellon': '/brand/alargador-pabellon.jpg',
};

export function getProductImages(product: Pick<ProductRow, 'slug' | 'images'>): string[] {
  if (product.images.length > 0) {
    return product.images.filter((src) => !src.toLowerCase().endsWith('.mp4') && !src.toLowerCase().endsWith('.webm'));
  }
  const fallback = LOCAL_PRODUCT_IMAGES[product.slug];
  return fallback ? [fallback] : [];
}

export function getPrimaryImage(product: Pick<ProductRow, 'slug' | 'images'>): string | null {
  return getProductImages(product)[0] ?? null;
}

export function humanizeKey(key: string): string {
  const text = key.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatSpecValue(value: Json | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return JSON.stringify(value);
}

/** Construye un enlace wa.me con mensaje precargado, o null si no hay número válido. */
export function buildWhatsAppUrl(number: string | null | undefined, message: string): string | null {
  const digits = (number ?? '').replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Convierte texto a slug URL-safe (sin tildes, minúsculas, guiones). */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const dateTimeFormatter = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Santiago',
});

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

const dateFormatter = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeZone: 'America/Santiago' });

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}
