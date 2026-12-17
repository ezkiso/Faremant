import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { getNewQuotesCount } from '@/lib/data/admin';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { default: 'Panel de administración', template: '%s | Panel FAREMANT' },
  robots: { index: false, follow: false },
};

// El panel siempre muestra datos en vivo y depende de la sesión.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const [authResult, newQuotes] = await Promise.all([
    supabase.auth.getUser(),
    getNewQuotesCount(),
  ]);
  const user = authResult.data.user;

  // Segunda barrera tras el middleware (defensa en profundidad).
  if (!user) redirect('/login');

  return (
    <AdminSidebar userEmail={user.email ?? 'Administrador'} newQuotes={newQuotes}>
      {children}
    </AdminSidebar>
  );
}
