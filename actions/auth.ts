'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { loginSchema, safeAdminRedirect } from '@/lib/validations/auth';

export type LoginState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  email?: string;
};

async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || requestHeaders.get('x-real-ip') || 'unknown';
}

/** Inicio de sesión del administrador (no existe registro público). */
export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = String(formData.get('email') ?? '');

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: String(formData.get('password') ?? ''),
    next: String(formData.get('next') ?? '') || undefined,
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return {
      email: rawEmail,
      fieldErrors: { email: flat.email?.[0], password: flat.password?.[0] },
    };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return {
      email: parsed.data.email,
      error: `Demasiados intentos. Intente nuevamente en ${minutes} minuto${minutes === 1 ? '' : 's'}.`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // Mensaje genérico: no revela si el correo existe.
    return { email: parsed.data.email, error: 'Correo o contraseña incorrectos.' };
  }

  redirect(safeAdminRedirect(parsed.data.next));
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
