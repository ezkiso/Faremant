import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ActionResult } from '@/lib/admin/types';

export function ResultBanner({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  const ok = result.ok;
  const text = result.message ?? (ok ? 'Cambios guardados.' : 'Ocurrió un error.');
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={
        ok
          ? 'flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900'
          : 'flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800'
      }
    >
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      )}
      <p>{text}</p>
    </div>
  );
}
