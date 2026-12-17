import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Ingrese su correo' })
    .trim()
    .toLowerCase()
    .min(1, 'Ingrese su correo')
    .max(254, 'El correo es demasiado largo')
    .email('Ingrese un correo válido'),
  password: z
    .string({ required_error: 'Ingrese su contraseña' })
    .min(1, 'Ingrese su contraseña')
    .max(200, 'La contraseña es demasiado larga'),
  next: z.string().max(200).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Solo se permite volver a rutas internas del panel. */
export function safeAdminRedirect(next: string | undefined | null): string {
  if (!next) return '/admin';
  if (!/^\/admin(\/[A-Za-z0-9\-_.]+)*\/?$/.test(next) || next.includes('..')) return '/admin';
  return next;
}
