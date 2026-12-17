import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string({ required_error: 'Falta NEXT_PUBLIC_SUPABASE_URL' })
    .url('NEXT_PUBLIC_SUPABASE_URL debe ser una URL válida'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string({ required_error: 'Falta NEXT_PUBLIC_SUPABASE_ANON_KEY' })
    .min(20, 'NEXT_PUBLIC_SUPABASE_ANON_KEY parece inválida'),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

// Next.js solo inyecta variables NEXT_PUBLIC_* en el cliente si se referencian
// de forma estática (process.env.NOMBRE), por eso no se pasa `process.env` completo.
const parsed = envSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Variables de entorno inválidas:\n${details}`);
}

export const env = parsed.data;
