'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardPlus } from 'lucide-react';
import { useQuoteCart, type AddQuoteItemInput } from '@/context/QuoteCartContext';
import { cn } from '@/lib/utils';

type AddToQuoteButtonProps = {
  product: AddQuoteItemInput;
  quantity?: number;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

type Feedback = 'idle' | 'added' | 'updated' | 'limit';

export function AddToQuoteButton({
  product,
  quantity = 1,
  label = 'Agregar a Cotización',
  className,
  size = 'md',
}: AddToQuoteButtonProps) {
  const { addItem } = useQuoteCart();
  const [feedback, setFeedback] = useState<Feedback>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleClick = () => {
    const result = addItem(product, quantity);
    setFeedback(result);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback('idle'), 2200);
  };

  const text =
    feedback === 'added'
      ? 'Agregado al listado'
      : feedback === 'updated'
        ? 'Cantidad actualizada'
        : feedback === 'limit'
          ? 'Listado completo (máx. 50)'
          : label;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'btn-primary',
          size === 'sm' && 'btn-sm',
          size === 'lg' && 'btn-lg',
          feedback === 'limit' && 'bg-red-700 hover:bg-red-700',
          className,
        )}
      >
        {feedback === 'added' || feedback === 'updated' ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ClipboardPlus className="h-4 w-4" aria-hidden="true" />
        )}
        {text}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {feedback === 'added' && `${product.name} agregado al listado de cotización`}
        {feedback === 'updated' && `Cantidad de ${product.name} actualizada en el listado`}
        {feedback === 'limit' && 'El listado alcanzó el máximo de 50 equipos'}
      </span>
    </>
  );
}
