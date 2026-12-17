'use client';

import { useEffect } from 'react';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[admin]', error);
  }, [error]);

  return (
    <div role="alert" className="surface-card mx-auto max-w-lg p-8 text-center">
      <h1 className="font-display text-3xl font-bold">Algo salió mal</h1>
      <p className="mt-2 text-sm text-steel-dark">
        No pudimos cargar esta sección. Intente nuevamente; si el problema continúa, revise la conexión con Supabase.
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-5">
        Reintentar
      </button>
    </div>
  );
}
