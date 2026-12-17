'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Loader2, Save, Trash2 } from 'lucide-react';
import { deleteQuoteAction, updateQuoteAction } from '@/actions/quotes-admin';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { ResultBanner } from '@/components/admin/ResultBanner';
import type { ActionResult } from '@/lib/admin/types';
import { cn } from '@/lib/utils';
import { QUOTE_STATUSES, QUOTE_STATUS_LABELS, type QuoteStatus } from '@/types/database';

type QuoteStatusPanelProps = {
  id: string;
  status: QuoteStatus;
  internalNotes: string | null;
};

export function QuoteStatusPanel({ id, status: initialStatus, internalNotes }: QuoteStatusPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<QuoteStatus>(initialStatus);
  const [notes, setNotes] = useState(internalNotes ?? '');
  const [result, setResult] = useState<ActionResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    setResult(null);
    setErrors({});
    startTransition(async () => {
      try {
        const response = await updateQuoteAction({ id, status, internal_notes: notes });
        setResult(response);
        if (!response.ok && response.fieldErrors) setErrors(response.fieldErrors);
        if (response.ok) router.refresh();
      } catch {
        setResult({ ok: false, message: 'No pudimos guardar. Revise su conexión e intente nuevamente.' });
      }
    });
  };

  return (
    <section aria-labelledby="quote-manage-title" className="surface-card space-y-5 p-5 sm:p-6">
      <h2 id="quote-manage-title" className="font-display text-2xl font-bold">
        Gestión comercial
      </h2>

      <fieldset>
        <legend className="field-label">Estado de la cotización</legend>
        <div className="grid grid-cols-2 gap-2">
          {QUOTE_STATUSES.map((option) => (
            <label
              key={option}
              className={cn(
                'flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-brand',
                status === option
                  ? 'border-brand bg-brand text-white'
                  : 'border-steel-light bg-white text-navy hover:border-brand',
              )}
            >
              <input
                type="radio"
                name="quote-status"
                value={option}
                checked={status === option}
                onChange={() => setStatus(option)}
                className="sr-only"
              />
              {QUOTE_STATUS_LABELS[option]}
            </label>
          ))}
        </div>
        {errors.status && <p role="alert" className="field-error">{errors.status}</p>}
      </fieldset>

      <div>
        <label htmlFor="quote-notes" className="field-label">
          Notas internas
        </label>
        <textarea
          id="quote-notes"
          rows={6}
          maxLength={5000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Seguimiento, valores acordados, próximos pasos… (solo visible para el equipo)"
          className="field-input resize-y"
        />
        <p className="mt-1.5 text-[13px] text-steel">{notes.length}/5000 · El cliente nunca ve estas notas.</p>
        {errors.internal_notes && <p role="alert" className="field-error">{errors.internal_notes}</p>}
      </div>

      <ResultBanner result={result} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={save} disabled={isPending} className="btn-primary">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          Guardar cambios
        </button>
        <ConfirmButton
          confirmText="¿Eliminar esta cotización?"
          onConfirm={async () => {
            const response = await deleteQuoteAction(id);
            if (response.ok) {
              router.push('/admin/cotizaciones');
              router.refresh();
            } else {
              setResult(response);
            }
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Eliminar
        </ConfirmButton>
      </div>
    </section>
  );
}
