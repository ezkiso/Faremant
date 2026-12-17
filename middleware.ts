import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database';
import { env } from '@/lib/env';

/**
 * Protección de rutas:
 *  - /admin y /admin/** exigen una sesión válida verificada contra Supabase Auth.
 *    Sin sesión, redirige a /login?next=<ruta>.
 *  - /login con sesión activa redirige a /admin.
 * Además refresca los tokens y reescribe las cookies de sesión (HTTP-only).
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser() valida el JWT con el servidor de Supabase. No usar getSession()
  // para decisiones de autorización.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isLoginRoute = pathname === '/login';

  const redirectTo = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    // Conserva las cookies de sesión refrescadas en la redirección.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set('Cache-Control', 'private, no-store');
    return redirect;
  };

  if (isAdminRoute && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = '';
    // `next` solo se genera aquí a partir de una ruta /admin, nunca desde input externo.
    loginUrl.searchParams.set('next', pathname);
    return redirectTo(loginUrl);
  }

  if (isLoginRoute && user) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = '/admin';
    adminUrl.search = '';
    return redirectTo(adminUrl);
  }

  if (isAdminRoute || isLoginRoute) {
    response.headers.set('Cache-Control', 'private, no-store');
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};
