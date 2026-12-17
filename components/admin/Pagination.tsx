import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type PaginationProps = {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
};

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;
  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );

  return (
    <nav aria-label="Paginación" className="mt-6 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className="btn-outline btn-sm" aria-label="Página anterior">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </Link>
      )}
      {numbers.map((n, i) => {
        const previous = numbers[i - 1];
        return (
          <span key={n} className="flex items-center gap-1.5">
            {previous !== undefined && n - previous > 1 && <span className="px-1 text-steel">…</span>}
            <Link
              href={hrefFor(n)}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Página ${n}`}
              className={cn(
                'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold',
                n === page ? 'bg-brand text-white' : 'text-navy hover:bg-white',
              )}
            >
              {n}
            </Link>
          </span>
        );
      })}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className="btn-outline btn-sm" aria-label="Página siguiente">
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
