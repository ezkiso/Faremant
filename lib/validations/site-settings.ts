import { z } from 'zod';
import { homePageContentSchema } from '@/lib/validations/home-content';

function optionalLine(max: number) {
  return z
    .string()
    .max(max, `Máximo ${max} caracteres`)
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = (value ?? '').replace(/\s+/g, ' ').trim();
      return trimmed.length > 0 ? trimmed : null;
    });
}

export const siteSettingsSchema = z.object({
  company_name: z
    .string({ required_error: 'Ingrese el nombre de la empresa' })
    .trim()
    .min(2, 'Ingrese el nombre de la empresa')
    .max(160, 'Máximo 160 caracteres'),
  slogan: optionalLine(200),
  phone: optionalLine(30).refine(
    (value) => value === null || /^\+?[0-9][0-9\s()-]{5,}$/.test(value),
    'Teléfono inválido (ej. +56 2 2345 6789)',
  ),
  whatsapp_number: z
    .string()
    .optional()
    .nullable()
    .transform((value) => (value ?? '').replace(/\D/g, ''))
    .refine(
      (digits) => digits.length === 0 || (digits.length >= 8 && digits.length <= 15),
      'Ingrese el número con código de país, solo dígitos (ej. 56912345678)',
    )
    .transform((digits) => (digits.length > 0 ? digits : null)),
  contact_email: optionalLine(254).refine(
    (value) => value === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
    'Ingrese un correo válido',
  ),
  address: optionalLine(300),
  hero_title: optionalLine(160),
  hero_subtitle: optionalLine(400),
  home_content: homePageContentSchema,
  show_prices: z.boolean(),
});

export type SiteSettingsInput = z.input<typeof siteSettingsSchema>;
