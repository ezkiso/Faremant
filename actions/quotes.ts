'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  QUOTE_LIMITS,
  submitQuoteSchema,
  type QuoteFieldErrors,
  type SubmitQuoteResult,
} from '@/lib/validations/quote';
import type { SubmitQuoteArgs } from '@/types/database';

const FIELD_NAMES = new Set([
  'contact_name',
  'institution_name',
  'rut_empresa',
  'email',
  'phone',
  'message',
  'items',
]);

const GENERIC_ERROR = 'No pudimos procesar su solicitud. Intente nuevamente en unos minutos.';

async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return requestHeaders.get('x-real-ip') ?? 'unknown';
}

/**
 * Registra una solicitud de cotización B2B (con o sin productos del catálogo).
 * Flujo: validación Zod en servidor → honeypot y tiempo mínimo → límite de
 * frecuencia por IP → RPC `submit_quote` (inserta quotes + quote_items de forma
 * atómica y devuelve el número de seguimiento).
 */
export async function submitQuoteAction(input: unknown): Promise<SubmitQuoteResult> {
  const parsed = submitQuoteSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: QuoteFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? '');
      if (FIELD_NAMES.has(key) && !fieldErrors[key as keyof QuoteFieldErrors]) {
        fieldErrors[key as keyof QuoteFieldErrors] = issue.message;
      }
    }
    return {
      ok: false,
      message: 'Revise los campos marcados e intente nuevamente.',
      fieldErrors,
    };
  }

  const data = parsed.data;

  // Anti-spam básico: campo trampa y tiempo mínimo de llenado.
  if (data.website !== '') {
    return { ok: false, message: GENERIC_ERROR };
  }
  if (Date.now() - data.startedAt < QUOTE_LIMITS.minSubmitDelayMs) {
    return {
      ok: false,
      message: 'Por favor revise los datos e intente enviar nuevamente en unos segundos.',
    };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`quote:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return {
      ok: false,
      message: `Ha enviado varias solicitudes seguidas. Intente nuevamente en ${minutes} minuto${minutes === 1 ? '' : 's'}.`,
    };
  }

  const args: SubmitQuoteArgs = {
    p_contact_name: data.contact_name,
    p_institution_name: data.institution_name,
    p_rut_empresa: data.rut_empresa,
    p_email: data.email,
    p_phone: data.phone,
    p_message: data.message.length > 0 ? data.message : null,
    p_items: data.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      notes: item.notes ?? null,
    })),
  };

  const supabase = await createClient();
  const { data: quoteNumber, error } = await supabase.rpc('submit_quote', args);

  if (error || typeof quoteNumber !== 'string') {
    console.error('[submitQuoteAction] Error al registrar la cotización', {
      code: error?.code,
      message: error?.message,
    });

    if (error?.code === '22023') {
      return { ok: false, message: error.message };
    }
    if (error?.code === '23514') {
      return { ok: false, message: 'Algunos datos no son válidos. Revise el formulario e intente nuevamente.' };
    }
    return { ok: false, message: GENERIC_ERROR };
  }

  return { ok: true, quoteNumber };
}
