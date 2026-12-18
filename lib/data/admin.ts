import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { QUOTE_STATUSES, type QuoteStatus } from '@/types/database';

export type AdminQuoteCounts = Record<QuoteStatus, number>;

function isQuoteStatus(status: string): status is QuoteStatus {
  return (QUOTE_STATUSES as readonly string[]).includes(status);
}

export const getAdminQuoteCounts = cache(async (): Promise<AdminQuoteCounts> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('admin_quote_status_counts');

  if (error) {
    if (error.code === 'PGRST202') {
      console.warn('[getAdminQuoteCounts] Falta aplicar supabase/migrations/006_admin_query_optimizations.sql; se usarán los conteos anteriores.');
    } else {
      console.error('[getAdminQuoteCounts]', error.code, error.message);
    }
    const fallbackCounts = await Promise.all(
      QUOTE_STATUSES.map(async (status) => {
        const { count, error: countError } = await supabase
          .from('quotes')
          .select('id', { count: 'exact', head: true })
          .eq('status', status);
        if (countError) {
          console.error('[getAdminQuoteCounts:fallback]', countError.code, countError.message);
        }
        return [status, count ?? 0] as const;
      }),
    );
    const counts: AdminQuoteCounts = { nueva: 0, en_revision: 0, cotizada: 0, cerrada: 0 };
    for (const [status, count] of fallbackCounts) counts[status] = count;
    return counts;
  }

  const counts: AdminQuoteCounts = { nueva: 0, en_revision: 0, cotizada: 0, cerrada: 0 };
  for (const row of data ?? []) {
    if (isQuoteStatus(row.status)) counts[row.status] = Number(row.quote_count);
  }
  return counts;
});

export const getNewQuotesCount = cache(async () => {
  const counts = await getAdminQuoteCounts();
  return counts.nueva;
});
