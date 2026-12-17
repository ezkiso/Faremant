import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
};

export default function PublicNotFound() {
  return (
    <section className="container section-pad text-center">
      <h1 className="font-display text-5xl font-bold">No encontramos esta página</h1>
      <p className="mx-auto mt-4 max-w-md text-steel-dark">
        El equipo o la sección que busca no existe o ya no está disponible en nuestro catálogo.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/catalogo" className="btn-primary btn-lg">
          Ver catálogo clínico
        </Link>
        <Link href="/" className="btn-outline btn-lg">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
