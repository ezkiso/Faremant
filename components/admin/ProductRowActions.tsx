'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ExternalLink, Images, Pencil, Star, Trash2 } from 'lucide-react';
import { deleteProductAction, setProductFlagAction } from '@/actions/products';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { cn } from '@/lib/utils';

type ProductRowActionsProps = {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  isFeatured: boolean;
  isInCarousel: boolean;
};

export function ProductRowActions({ id, slug, name, isActive, isFeatured, isInCarousel }: ProductRowActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const toggle = (field: 'is_active' | 'is_featured' | 'is_in_carousel', value: boolean) => {
    setError(null);
    startTransition(async () => {
      const result = await setProductFlagAction(id, field, value);
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center justify-end gap-1">
        <button
          type="button"
          disabled={isPending}
          onClick={() => toggle('is_featured', !isFeatured)}
          aria-pressed={isFeatured}
          aria-label={isFeatured ? `Quitar ${name} de destacados` : `Agregar ${name} a destacados`}
          className={cn('rounded-lg p-2 hover:bg-clinical', isFeatured ? 'text-amber-500' : 'text-steel')}
        >
          <Star className="h-4 w-4" fill={isFeatured ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => toggle('is_in_carousel', !isInCarousel)}
          aria-pressed={isInCarousel}
          aria-label={isInCarousel ? `Quitar ${name} del carrusel` : `Agregar ${name} al carrusel`}
          className={cn('rounded-lg p-2 hover:bg-clinical', isInCarousel ? 'text-brand' : 'text-steel')}
        >
          <Images className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => toggle('is_active', !isActive)}
          className="rounded-lg px-2.5 py-2 text-xs font-semibold text-navy hover:bg-clinical"
        >
          {isActive ? 'Desactivar' : 'Activar'}
        </button>
        {isActive && (
          <Link href={`/catalogo/${slug}`} target="_blank" aria-label={`Ver ${name} en el sitio`} className="rounded-lg p-2 text-steel hover:bg-clinical hover:text-brand">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        <Link href={`/admin/productos/${id}/editar`} aria-label={`Editar ${name}`} className="rounded-lg p-2 text-navy hover:bg-clinical hover:text-brand">
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Link>
        <ConfirmButton
          ariaLabel={`Eliminar ${name}`}
          confirmText="¿Eliminar producto y sus fotos?"
          className="px-2"
          onConfirm={async () => {
            const result = await deleteProductAction(id);
            if (!result.ok) setError(result.message);
            router.refresh();
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </ConfirmButton>
      </div>
      {error && <p role="alert" className="text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
