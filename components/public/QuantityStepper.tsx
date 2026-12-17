'use client';

import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { QUOTE_LIMITS } from '@/lib/validations/quote';
import { cn } from '@/lib/utils';

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  /** Nombre del equipo, para los textos accesibles. */
  label: string;
  min?: number;
  max?: number;
  compact?: boolean;
};

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = QUOTE_LIMITS.maxQuantity,
  compact = false,
}: QuantityStepperProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const buttonClass = cn(
    'flex items-center justify-center text-navy transition-colors hover:bg-clinical disabled:cursor-not-allowed disabled:text-steel-light',
    compact ? 'h-8 w-8' : 'h-10 w-10',
  );

  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-steel-light bg-white">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={`Disminuir cantidad de ${label}`}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        aria-label={`Cantidad de ${label}`}
        onChange={(event) => {
          const text = event.target.value.replace(/\D/g, '').slice(0, 5);
          setDraft(text);
          const parsed = parseInt(text, 10);
          if (Number.isFinite(parsed)) onChange(clamp(parsed));
        }}
        onBlur={() => setDraft(String(value))}
        className={cn(
          'border-x border-steel-light text-center text-sm font-semibold text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
          compact ? 'h-8 w-12' : 'h-10 w-16',
        )}
      />
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={`Aumentar cantidad de ${label}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
