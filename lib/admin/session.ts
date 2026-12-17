import 'server-only';

import type { User } from '@supabase/supabase-js';
import type { ZodError } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { ActionResult } from '@/lib/admin/types';

export type AdminSupabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Verifica la sesión real en Supabase Auth. Devuelve null si no hay sesión válida.
 * Toda Server Action de /admin debe llamar a esta función antes de tocar la base de datos.
 */
export async function getAdminContext(): Promise<{ supabase: AdminSupabase; user: User } | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { supabase, user };
}

export const UNAUTHORIZED_RESULT: ActionResult = {
  ok: false,
  message: 'Su sesión expiró. Inicie sesión nuevamente.',
};

/** Primer mensaje de error por campo (ruta con puntos para campos anidados). */
export function zodFieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
