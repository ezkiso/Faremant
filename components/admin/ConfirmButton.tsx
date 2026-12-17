'use client';

import { useState, useTransition, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ConfirmButtonProps = {
  children: ReactNode;
  confirmText?: string;
  onConfirm: () => Promise<void> | void;
  className?: string;
  ariaLabel?: string;
};

/** Botón destructivo con confirmación en dos pasos (sin diálogos nativos). */
export function ConfirmButton({
  children,
  confirmText = '¿Eliminar definitivamente?',
  onConfirm,
  className,
  ariaLabel,
}: ConfirmButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setConfirming(true)}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50',
          className,
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <span role="alert" className="inline-flex flex-wrap items-center gap-2 rounded-lg bg-red-50 px-3 py-1.5 text-sm">
      <span className="font-semibold text-red-800">{confirmText}</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await onConfirm();
            setConfirming(false);
          })
        }
        className="inline-flex items-center gap-1 rounded-md bg-red-700 px-2.5 py-1 font-semibold text-white hover:bg-red-800 disabled:opacity-60"
      >
        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        Sí, eliminar
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setConfirming(false)}
        className="rounded-md px-2.5 py-1 font-semibold text-navy hover:bg-white"
      >
        Cancelar
      </button>
    </span>
  );
}
