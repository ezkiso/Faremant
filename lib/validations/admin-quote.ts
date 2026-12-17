import { z } from 'zod';
import { QUOTE_STATUSES } from '@/types/database';

export const updateQuoteSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(QUOTE_STATUSES, { errorMap: () => ({ message: 'Estado inválido' }) }),
  internal_notes: z
    .string()
    .max(5000, 'Máximo 5000 caracteres')
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = (value ?? '').replace(/\r\n?/g, '\n').trim();
      return trimmed.length > 0 ? trimmed : null;
    }),
});

export type UpdateQuoteInput = z.input<typeof updateQuoteSchema>;
