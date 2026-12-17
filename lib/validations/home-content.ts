import { z } from 'zod';
import { isProductImageUrl } from '@/lib/storage';

const idSchema = z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9-]+$/);

function isAllowedImageSource(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return !value.split(/[?#]/, 1)[0].split('/').includes('..');
  }
  return isProductImageUrl(value);
}

export const homeCarouselSlideSchema = z.object({
  id: idSchema,
  src: z
    .string()
    .trim()
    .min(1, 'Seleccione o indique una imagen')
    .max(2048)
    .refine(isAllowedImageSource, 'Use una imagen del sitio o súbala desde el panel'),
  alt: z.string().trim().min(3, 'Describa la imagen').max(240),
  label: z.string().trim().min(2, 'Ingrese el nombre del producto').max(120),
});

export const homePillarSchema = z.object({
  id: idSchema,
  icon: z.enum(['shield', 'cog', 'wrench']),
  title: z.string().trim().min(3, 'Ingrese un título').max(160),
  text: z.string().trim().min(3, 'Ingrese una descripción').max(500),
});

export const homePageContentSchema = z.object({
  hero_primary_label: z.string().trim().min(2).max(60),
  hero_secondary_label: z.string().trim().min(2).max(60),
  carousel_eyebrow: z.string().trim().min(2).max(40),
  catalog_button_label: z.string().trim().min(2).max(60),
  catalog_slides: z.array(homeCarouselSlideSchema).min(1, 'Agregue al menos una imagen').max(20),
  about_title: z.string().trim().min(3).max(160),
  about_description: z.string().trim().min(3).max(700),
  pillars: z.array(homePillarSchema).min(1, 'Agregue al menos una característica').max(6),
  featured_title: z.string().trim().min(2).max(120),
  featured_description: z.string().trim().min(3).max(400),
  featured_catalog_label: z.string().trim().min(2).max(60),
  empty_featured_title: z.string().trim().min(2).max(120),
  empty_featured_description: z.string().trim().min(3).max(400),
  empty_featured_cta_label: z.string().trim().min(2).max(60),
  cta_title: z.string().trim().min(3).max(160),
  cta_description: z.string().trim().min(3).max(400),
  cta_primary_label: z.string().trim().min(2).max(60),
  cta_secondary_label: z.string().trim().min(2).max(60),
});

export type HomePageContentInput = z.infer<typeof homePageContentSchema>;
