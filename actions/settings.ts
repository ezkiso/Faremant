'use server';

import { revalidatePath } from 'next/cache';
import { getAdminContext, UNAUTHORIZED_RESULT, zodFieldErrors } from '@/lib/admin/session';
import type { ActionResult } from '@/lib/admin/types';
import { siteSettingsSchema } from '@/lib/validations/site-settings';

export async function saveSiteSettingsAction(input: unknown): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;

  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Revise los campos marcados.', fieldErrors: zodFieldErrors(parsed.error) };
  }

  const { error } = await ctx.supabase.from('site_settings').upsert({ id: 1, ...parsed.data });
  if (error) {
    console.error('[saveSiteSettingsAction]', error.code, error.message);
    if (error.code === '23514') {
      return { ok: false, message: 'Algún valor no cumple el formato esperado. Revise el formulario.' };
    }
    return { ok: false, message: 'No pudimos guardar la configuración.' };
  }

  // La configuración se usa en todo el sitio público.
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Configuración guardada.' };
}
