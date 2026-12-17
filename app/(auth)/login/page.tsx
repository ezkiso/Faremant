import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/components/admin/LoginForm';
import { BrandLogo } from '@/components/public/BrandLogo';
import { HeroWaves } from '@/components/public/Waves';
import { safeAdminRedirect } from '@/lib/validations/auth';

export const metadata: Metadata = {
  title: 'Acceso administradores',
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = rawNext ? safeAdminRedirect(rawNext) : undefined;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-navy-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <HeroWaves idPrefix="login" className="opacity-80" />
        <div className="relative">
          <BrandLogo variant="light" showTagline={false} />
        </div>
        <div className="relative max-w-md">
          <h2 className="font-display text-5xl font-bold leading-tight text-white">Soluciones que mantienen la salud</h2>
          <p className="mt-4 text-lg text-slate-200">
            Gestione el catálogo, las cotizaciones B2B y la configuración del sitio de FAREMANT SPA.
          </p>
        </div>
        <p className="relative text-sm text-slate-300">Calidad y Confianza en Equipos Médicos</p>
      </section>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <BrandLogo showTagline={false} />
          </div>
          <h1 className="font-display text-4xl font-bold">Acceso administradores</h1>
          <p className="mt-2 text-sm text-steel-dark">
            Ingrese con la cuenta de administrador. Este acceso es solo para personal autorizado de FAREMANT SPA.
          </p>
          <div className="mt-8">
            <LoginForm next={next} />
          </div>
          <Link href="/" className="mt-8 block text-center text-sm font-semibold text-brand hover:underline">
            Volver al sitio público
          </Link>
        </div>
      </section>
    </div>
  );
}
