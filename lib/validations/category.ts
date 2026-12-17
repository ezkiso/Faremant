import { z } from 'zod';

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string({ required_error: 'Ingrese el nombre' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  slug: z
    .string({ required_error: 'Ingrese el slug' })
    .trim()
    .min(2, 'El slug debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use minúsculas, números y guiones (ej. pabellon-quirurgico)'),
  description: z
    .string()
    .max(1000, 'Máximo 1000 caracteres')
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = (value ?? '').trim();
      return trimmed.length > 0 ? trimmed : null;
    }),
  display_order: z
    .number({ invalid_type_error: 'Orden inválido' })
    .int('Debe ser un número entero')
    .min(0, 'No puede ser negativo')
    .max(9999, 'Máximo 9999'),
  is_active: z.boolean(),
});

export type CategoryInput = z.input<typeof categorySchema>;
