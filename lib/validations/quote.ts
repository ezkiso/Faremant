import { z } from 'zod';

// -----------------------------------------------------------------------------
// Límites (alineados con los CHECK de schema.sql y la RPC submit_quote)
// -----------------------------------------------------------------------------
export const QUOTE_LIMITS = {
  maxItems: 50,
  maxQuantity: 10000,
  maxItemNotes: 500,
  maxMessage: 2000,
  minMessageWithoutItems: 20,
  minSubmitDelayMs: 3000,
} as const;

// -----------------------------------------------------------------------------
// Saneamiento
// -----------------------------------------------------------------------------
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanLine(value: string): string {
  return value.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim();
}

function cleanMultiline(value: string): string {
  return value
    .replace(CONTROL_CHARS, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// -----------------------------------------------------------------------------
// RUT chileno (módulo 11)
// -----------------------------------------------------------------------------
export function cleanRut(value: string): string {
  return value.replace(/[^0-9kK]/g, '').toUpperCase();
}

export function computeRutDv(body: string): string {
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';
  return String(remainder);
}

export function isValidRut(value: string): boolean {
  if (!/^[0-9.\-\sKk]+$/.test(value)) return false;
  const cleaned = cleanRut(value);
  if (cleaned.length < 8 || cleaned.length > 9) return false;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  if (!/^\d+$/.test(body)) return false;
  return computeRutDv(body) === dv;
}

/** Formatea a 12.345.678-5 (compatible con el CHECK de la columna rut_empresa). */
export function formatRut(value: string): string {
  const cleaned = cleanRut(value);
  if (cleaned.length < 2) return value;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  return `${body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${dv}`;
}

// -----------------------------------------------------------------------------
// Esquema del formulario
// -----------------------------------------------------------------------------
const contactNameSchema = z
  .string({ required_error: 'Ingrese su nombre' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(2, 'Ingrese su nombre completo')
      .max(120, 'El nombre no puede superar los 120 caracteres'),
  );

const institutionSchema = z
  .string({ required_error: 'Ingrese el nombre de la institución' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(2, 'Ingrese el nombre de la clínica, hospital o empresa')
      .max(160, 'El nombre no puede superar los 160 caracteres'),
  );

const rutSchema = z
  .string({ required_error: 'Ingrese el RUT de la empresa' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(1, 'Ingrese el RUT de la empresa')
      .refine(isValidRut, 'RUT inválido. Revise el dígito verificador (ej. 12.345.678-5)')
      .transform(formatRut),
  );

const emailSchema = z
  .string({ required_error: 'Ingrese su correo' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(1, 'Ingrese su correo')
      .max(254, 'El correo es demasiado largo')
      .email('Ingrese un correo válido')
      .transform((value) => value.toLowerCase()),
  );

const phoneSchema = z
  .string({ required_error: 'Ingrese un teléfono de contacto' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(8, 'Ingrese un teléfono válido')
      .max(30, 'El teléfono es demasiado largo')
      .regex(/^\+?[0-9][0-9\s()-]*$/, 'Use solo números, espacios, guiones o el prefijo +')
      .refine((value) => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 8 && digits.length <= 15;
      }, 'El teléfono debe tener entre 8 y 15 dígitos'),
  );

const messageSchema = z
  .string()
  .default('')
  .transform(cleanMultiline)
  .pipe(
    z
      .string()
      .max(QUOTE_LIMITS.maxMessage, `El mensaje no puede superar los ${QUOTE_LIMITS.maxMessage} caracteres`),
  );

export const quoteFormSchema = z.object({
  contact_name: contactNameSchema,
  institution_name: institutionSchema,
  rut_empresa: rutSchema,
  email: emailSchema,
  phone: phoneSchema,
  message: messageSchema,
});

export const quoteItemSchema = z.object({
  productId: z.string().uuid('Producto inválido'),
  quantity: z
    .number({ invalid_type_error: 'Cantidad inválida' })
    .int('La cantidad debe ser un número entero')
    .min(1, 'La cantidad mínima es 1')
    .max(QUOTE_LIMITS.maxQuantity, `La cantidad máxima es ${QUOTE_LIMITS.maxQuantity}`),
  notes: z
    .string()
    .max(QUOTE_LIMITS.maxItemNotes, `Las notas no pueden superar los ${QUOTE_LIMITS.maxItemNotes} caracteres`)
    .optional()
    .transform((value) => {
      const cleaned = value ? cleanMultiline(value) : '';
      return cleaned.length > 0 ? cleaned : undefined;
    }),
});

export const submitQuoteSchema = quoteFormSchema
  .extend({
    items: z
      .array(quoteItemSchema)
      .max(QUOTE_LIMITS.maxItems, `Puede solicitar hasta ${QUOTE_LIMITS.maxItems} equipos por cotización`)
      .default([]),
    /** Campo trampa (honeypot): un usuario real nunca lo completa. */
    website: z.string().max(200).default(''),
    /** Marca de tiempo (ms) de cuando se abrió el formulario. */
    startedAt: z.number().int().nonnegative(),
  })
  .superRefine((data, ctx) => {
    if (data.items.length === 0 && data.message.length < QUOTE_LIMITS.minMessageWithoutItems) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message'],
        message: `Escriba su consulta (mínimo ${QUOTE_LIMITS.minMessageWithoutItems} caracteres) o agregue equipos del catálogo`,
      });
    }

    const seen = new Set<string>();
    for (const item of data.items) {
      if (seen.has(item.productId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items'],
          message: 'Hay equipos repetidos en el listado',
        });
        break;
      }
      seen.add(item.productId);
    }
  });

export type QuoteFormValues = z.input<typeof quoteFormSchema>;
export type SubmitQuoteInput = z.input<typeof submitQuoteSchema>;
export type SubmitQuoteData = z.output<typeof submitQuoteSchema>;

export type QuoteFieldName = keyof QuoteFormValues;
export type QuoteFieldErrors = Partial<Record<QuoteFieldName | 'items', string>>;

export type SubmitQuoteResult =
  | { ok: true; quoteNumber: string }
  | { ok: false; message: string; fieldErrors?: QuoteFieldErrors };
