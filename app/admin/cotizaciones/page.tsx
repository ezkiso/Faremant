import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { Pagination } from '@/components/admin/Pagination';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { sanitizeSearchTerm } from '@/lib/data/public';
import { createClient } from '@/lib/supabase/server';
import { cn, formatDateTime } from '@/lib/utils';
import { QUOTE_STATUSES, QUOTE_STATUS_LABELS, type QuoteRow, type QuoteStatus } from '@/types/database';

export const metadata: Metadata = { title: 'Cotizaciones B2B' };

const PAGE_SIZE = 20;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type QuoteListItem = Pick<
  QuoteRow,
  'id' | 'quote_number' | 'institution_name' | 'rut_empresa' | 'contact_name' | 'email' | 'status' | 'created_at'
>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminQuotesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawStatus = first(params.estado);
  const status: QuoteStatus | null = (QUOTE_STATUSES as readonly string[]).includes(rawStatus ?? '')
    ? (rawStatus as QuoteStatus)
    : null;
  const q = sanitizeSearchTerm(first(params.q) ?? '');
  const page = Math.min(500, Math.max(1, parseInt(first(params.page) ?? '1', 10) || 1));

  const supabase = await createClient();

  const countQueriesPromise = Promise.all([
    supabase.from('quotes').select('id', { count: 'exact', head: true }),
    ...QUOTE_STATUSES.map((s) => supabase.from('quotes').select('id', { count: 'exact', head: true }).eq('status', s)),
  ]);

  let query = supabase
    .from('quotes')
    .select('id, quote_number, institution_name, rut_empresa, contact_name, email, status, created_at', { count: 'exact' })
    .order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  if (q) {
    query = query.or(
      `quote_number.ilike.%${q}%,institution_name.ilike.%${q}%,contact_name.ilike.%${q}%,email.ilike.%${q}%,rut_empresa.ilike.%${q}%`,
    );
  }

  const from = (page - 1) * PAGE_SIZE;
  const [countQueries, { data, count, error }] = await Promise.all([
    countQueriesPromise,
    query.range(from, from + PAGE_SIZE - 1),
  ]);
  const totalAll = countQueries[0].count ?? 0;
  const countByStatus = new Map<QuoteStatus, number>(
    QUOTE_STATUSES.map((s, index) => [s, countQueries[index + 1]?.count ?? 0]),
  );
  if (error) console.error('[AdminQuotesPage]', error.message);

  const quotes: QuoteListItem[] = data ?? [];
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const hrefFor = (target: number, nextStatus: QuoteStatus | null = status) => {
    const search = new URLSearchParams();
    if (nextStatus) search.set('estado', nextStatus);
    if (q) search.set('q', q);
    if (target > 1) search.set('page', String(target));
    const text = search.toString();
    return text ? `/admin/cotizaciones?${text}` : '/admin/cotizaciones';
  };

  const tabs: Array<{ key: QuoteStatus | null; label: string; count: number }> = [
    { key: null, label: 'Todas', count: totalAll },
    ...QUOTE_STATUSES.map((s) => ({ key: s, label: QUOTE_STATUS_LABELS[s], count: countByStatus.get(s) ?? 0 })),
  ];

  return (
    <>
      <PageHeader title="Cotizaciones B2B" description="Bandeja de solicitudes recibidas desde el sitio público." />

      <nav aria-label="Filtrar por estado" className="mb-5 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.key === status;
          return (
            <Link
              key={tab.label}
              href={hrefFor(1, tab.key)}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                active ? 'border-brand bg-brand text-white' : 'border-steel-light bg-white text-navy hover:border-brand hover:text-brand',
              )}
            >
              {tab.label}
              <span className={cn('rounded-full px-2 py-0.5 text-xs', active ? 'bg-white/20' : 'bg-clinical text-steel-dark')}>{tab.count}</span>
            </Link>
          );
        })}
      </nav>

      <form method="get" className="surface-card mb-6 flex flex-col gap-3 p-4 sm:flex-row">
        {status && <input type="hidden" name="estado" value={status} />}
        <div className="relative flex-1">
          <label htmlFor="quotes-q" className="sr-only">Buscar cotización</label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" aria-hidden="true" />
          <input id="quotes-q" name="q" defaultValue={q} placeholder="Buscar por N°, institución, contacto, correo o RUT" className="field-input pl-10" />
        </div>
        <button type="submit" className="btn-navy">Buscar</button>
      </form>

      <div className="surface-card overflow-hidden">
        {quotes.length === 0 ? (
          <p className="p-10 text-center text-sm text-steel-dark">No hay cotizaciones con estos filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <caption className="sr-only">Listado de cotizaciones</caption>
              <thead className="border-b border-steel-light/70 bg-clinical text-steel-dark">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">N°</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Institución</th>
                  <th scope="col" className="px-4 py-3 font-semibold">RUT</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Contacto</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-light/60">
                {quotes.map((quote) => (
                  <tr key={quote.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      <Link href={`/admin/cotizaciones/${quote.id}`} className="hover:text-brand">{quote.quote_number}</Link>
                    </td>
                    <td className="px-4 py-3 font-semibold">{quote.institution_name}</td>
                    <td className="px-4 py-3 text-steel-dark">{quote.rut_empresa ?? '—'}</td>
                    <td className="px-4 py-3">
                      <p>{quote.contact_name}</p>
                      <p className="text-xs text-steel">{quote.email}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={quote.status} /></td>
                    <td className="px-4 py-3 text-steel-dark">{formatDateTime(quote.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/cotizaciones/${quote.id}`} className="btn-outline btn-sm">Gestionar</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-sm text-steel-dark">{total} {total === 1 ? 'cotización' : 'cotizaciones'}</p>
      <Pagination page={page} totalPages={totalPages} hrefFor={(target) => hrefFor(target)} />
    </>
  );
}
