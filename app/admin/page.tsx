import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardList, Hourglass, Inbox, Package } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { getNewQuotesCount } from '@/lib/data/admin';
import { createClient } from '@/lib/supabase/server';
import { cn, formatDateTime } from '@/lib/utils';
import type { QuoteRow } from '@/types/database';

export const metadata: Metadata = { title: 'Dashboard' };

type RecentQuote = Pick<QuoteRow, 'id' | 'quote_number' | 'institution_name' | 'contact_name' | 'status' | 'created_at'>;

type Metric = {
  label: string;
  value: number;
  hint: string;
  icon: typeof Package;
  href: string;
  highlight?: boolean;
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [products, newQuotes, inReview, allQuotes, recent] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_active', true),
    getNewQuotesCount(),
    supabase.from('quotes').select('id', { count: 'exact', head: true }).eq('status', 'en_revision'),
    supabase.from('quotes').select('id', { count: 'exact', head: true }),
    supabase
      .from('quotes')
      .select('id, quote_number, institution_name, contact_name, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const recentQuotes: RecentQuote[] = recent.data ?? [];

  const metrics: Metric[] = [
    {
      label: 'Productos activos',
      value: products.count ?? 0,
      hint: 'Visibles hoy en el catálogo público',
      icon: Package,
      href: '/admin/productos?estado=activos',
    },
    {
      label: 'Cotizaciones nuevas',
      value: newQuotes,
      hint: 'Pendientes de atención',
      icon: Inbox,
      href: '/admin/cotizaciones?estado=nueva',
      highlight: newQuotes > 0,
    },
    {
      label: 'Cotizaciones en proceso',
      value: inReview.count ?? 0,
      hint: 'En revisión por el equipo comercial',
      icon: Hourglass,
      href: '/admin/cotizaciones?estado=en_revision',
    },
    {
      label: 'Total histórico',
      value: allQuotes.count ?? 0,
      hint: 'Solicitudes recibidas desde el inicio',
      icon: ClipboardList,
      href: '/admin/cotizaciones',
    },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Resumen del negocio B2B en tiempo real." />

      <section aria-label="Métricas" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, hint, icon: Icon, href, highlight }) => (
          <Link
            key={label}
            href={href}
            className={cn(
              'surface-card block p-5 transition-shadow hover:shadow-card-hover',
              highlight && 'border-brand ring-2 ring-brand/20',
            )}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-steel-dark">{label}</p>
              <span className={cn('flex h-10 w-10 items-center justify-center rounded-lg', highlight ? 'bg-brand text-white' : 'bg-brand-50 text-brand')}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-5xl font-bold leading-none">{value}</p>
            <p className="mt-2 text-xs text-steel">{hint}</p>
          </Link>
        ))}
      </section>

      <section aria-labelledby="recent-title" className="surface-card mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-steel-light/70 px-5 py-4">
          <h2 id="recent-title" className="font-display text-2xl font-bold">
            Últimas solicitudes de cotización
          </h2>
          <Link href="/admin/cotizaciones" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            Ver todas
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {recentQuotes.length === 0 ? (
          <p className="p-8 text-center text-sm text-steel-dark">
            Aún no hay solicitudes. Cuando un cliente envíe una cotización desde el sitio, aparecerá aquí.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Últimas cinco solicitudes de cotización</caption>
              <thead className="bg-clinical text-steel-dark">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">N°</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Institución</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Recibida</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Gestionar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-light/60">
                {recentQuotes.map((quote) => (
                  <tr key={quote.id}>
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{quote.quote_number}</td>
                    <td className="px-5 py-3">
                      <p className="font-semibold">{quote.institution_name}</p>
                      <p className="text-xs text-steel">{quote.contact_name}</p>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={quote.status} />
                    </td>
                    <td className="px-5 py-3 text-steel-dark">{formatDateTime(quote.created_at)}</td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/admin/cotizaciones/${quote.id}`} className="btn-outline btn-sm">
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
