import { z } from 'zod';
import { isValidProductMediaUrl } from '@/lib/storage';

function optionalText(max: number, message: string) {
  return z
    .string()
    .max(max, message)
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = (value ?? '').trim();
      return trimmed.length > 0 ? trimmed : null;
    });
}

export const specRowSchema = z.object({
  key: z.string().trim().min(1, 'Ingrese el nombre de la especificación').max(60, 'Máximo 60 caracteres'),
  value: z.string().trim().min(1, 'Ingrese el valor').max(200, 'Máximo 200 caracteres'),
});

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string({ required_error: 'Seleccione una categoría' }).uuid('Seleccione una categoría'),
  sku: z
    .string({ required_error: 'Ingrese el SKU' })
    .trim()
    .min(2, 'El SKU debe tener al menos 2 caracteres')
    .max(60, 'Máximo 60 caracteres')
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'Use solo letras, números, punto, guion o guion bajo')
    .transform((value) => value.toUpperCase()),
  name: z
    .string({ required_error: 'Ingrese el nombre' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(160, 'Máximo 160 caracteres'),
  slug: z
    .string({ required_error: 'Ingrese el slug' })
    .trim()
    .min(2, 'El slug debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use minúsculas, números y guiones (ej. alargador-para-pabellon)'),
  short_description: optionalText(300, 'Máximo 300 caracteres'),
  full_description: optionalText(5000, 'Máximo 5000 caracteres'),
  material: optionalText(120, 'Máximo 120 caracteres'),
  specs: z
    .array(specRowSchema)
    .max(30, 'Máximo 30 especificaciones')
    .superRefine((rows, ctx) => {
      const seen = new Set<string>();
      rows.forEach((row, index) => {
        const key = row.key.toLowerCase();
        if (seen.has(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [index, 'key'],
            message: 'Esta especificación está repetida',
          });
        }
        seen.add(key);
      });
    }),
  features: z
    .array(z.string().trim().min(1, 'La característica no puede estar vacía').max(200, 'Máximo 200 caracteres'))
    .max(20, 'Máximo 20 características'),
  images: z
    .array(z.string().refine(isValidProductMediaUrl, 'Imagen no válida'))
    .max(10, 'Máximo 10 imágenes por producto'),
  price_clp: z
    .number({ invalid_type_error: 'Precio inválido' })
    .int('El precio debe ser un número entero')
    .min(0, 'El precio no puede ser negativo')
    .max(999_999_999, 'Precio demasiado alto')
    .nullable(),
  is_featured: z.boolean(),
  is_in_carousel: z.boolean(),
  is_active: z.boolean(),
});

export type ProductInput = z.input<typeof productSchema>;
export type ProductData = z.output<typeof productSchema>;
