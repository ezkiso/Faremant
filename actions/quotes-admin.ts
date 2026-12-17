'use server';

import { revalidatePath } from 'next/cache';
import { getAdminContext, UNAUTHORIZED_RESULT, zodFieldErrors } from '@/lib/admin/session';
import type { ActionResult } from '@/lib/admin/types';
import { updateQuoteSchema } from '@/lib/validations/admin-quote';

/** Cambia el estado de una cotización y guarda sus notas internas. */
export async function updateQuoteAction(input: unknown): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;

  const parsed = updateQuoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Revise los campos marcados.', fieldErrors: zodFieldErrors(parsed.error) };
  }

  const { id, status, internal_notes } = parsed.data;
  const { error } = await ctx.supabase.from('quotes').update({ status, internal_notes }).eq('id', id);
  if (error) {
    console.error('[updateQuoteAction]', error.code, error.message);
    return { ok: false, message: 'No pudimos actualizar la cotización.' };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/cotizaciones');
  revalidatePath(`/admin/cotizaciones/${id}`);
  return { ok: true, message: 'Cotización actualizada.' };
}

export async function deleteQuoteAction(id: string): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: 'Cotización inválida.' };

  const { error } = await ctx.supabase.from('quotes').delete().eq('id', id);
  if (error) {
    console.error('[deleteQuoteAction]', error.code, error.message);
    return { ok: false, message: 'No pudimos eliminar la cotización.' };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/cotizaciones');
  return { ok: true, message: 'Cotización eliminada.' };
}
