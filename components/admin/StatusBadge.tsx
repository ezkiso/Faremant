import { QUOTE_STATUS_LABELS, type QuoteStatus } from '@/types/database';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<QuoteStatus, string> = {
  nueva: 'bg-brand-50 text-brand-700 ring-brand-200',
  en_revision: 'bg-amber-50 text-amber-800 ring-amber-200',
  cotizada: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cerrada: 'bg-clinical text-steel-dark ring-steel-light',
};

export function StatusBadge({ status }: { status: QuoteStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        STATUS_STYLES[status],
      )}
    >
      {QUOTE_STATUS_LABELS[status]}
    </span>
  );
}

export function ActiveBadge({ active, activeLabel = 'Activo', inactiveLabel = 'Inactivo' }: { active: boolean; activeLabel?: string; inactiveLabel?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        active ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-clinical text-steel-dark ring-steel-light',
      )}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
