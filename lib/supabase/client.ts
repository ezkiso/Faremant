import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';
import { env } from '@/lib/env';

/**
 * Cliente Supabase para Client Components.
 * Usa únicamente la clave anónima: todo el acceso queda sujeto a RLS.
 * Nunca uses aquí la service_role key.
 */
export function createClient() {
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
