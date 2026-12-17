import type { Metadata } from 'next';
import Link from 'next/link';
import { BedDouble, Cog, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react';
import { HeroWaves, WaveDivider } from '@/components/public/Waves';
import { ProductCard } from '@/components/public/ProductCard';
import { CatalogCarousel, type CatalogSlide } from '@/components/public/CatalogCarousel';
import { getFeaturedProducts, getSiteSettings } from '@/lib/data/public';
import { absoluteUrl, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'FAREMANT SPA | Equipos médicos en acero inoxidable' },
  description:
    'Equipamiento clínico en acero inoxidable para consultas, clínicas, hospitales y pabellones quirúrgicos en Chile.',
};

type Pillar = { icon: LucideIcon; title: string; text: string };

const PILLARS: Pillar[] = [
  {
    icon: ShieldCheck,
    title: 'Acero inoxidable de alta resistencia',
    text: 'Equipos construidos para resistir la limpieza y desinfección constantes de un recinto clínico.',
  },
  {
    icon: Cog,
    title: 'Diseño robusto y seguro',
    text: 'Estructuras estables y de movimiento seguro, pensadas para el trabajo diario del personal de salud.',
  },
  {
    icon: Wrench,
    title: 'Diseño funcional',
    text: 'Equipos pensados para integrarse de forma práctica al trabajo cotidiano de los recintos de salud.',
  },
];

const CATALOG_SLIDES: CatalogSlide[] = [
  { src: '/instagram/post-01.jpg', alt: 'Camilla clínica tapizada para consulta', label: 'Camillas de consulta' },
  { src: '/instagram/post-02.jpg', alt: 'Alargador de acero inoxidable para pabellón', label: 'Alargador para pabellón' },
  { src: '/instagram/post-03.jpg', alt: 'Soporte para chalecos plomados', label: 'Soportes para radiología' },
  { src: '/instagram/post-04-white.jpg', alt: 'Arco balcánico de acero inoxidable con sistema de poleas', label: 'Arco balcánico' },
  { src: '/instagram/post-05.jpg', alt: 'Bandeja de acero inoxidable', label: 'Bandejas clínicas' },
  { src: '/instagram/post-06.jpg', alt: 'Mueble clínico de acero inoxidable', label: 'Mobiliario clínico' },
  { src: '/instagram/post-08.jpg', alt: 'Escabel clínico con pasamanos', label: 'Escabeles para radiología' },
  { src: '/instagram/post-09.jpg', alt: 'Soporte articulado de pared para monitor', label: 'Soportes para monitores' },
  { src: '/instagram/post-10.jpg', alt: 'Porta suero para sala de operaciones', label: 'Porta sueros' },
  { src: '/instagram/post-13.jpg', alt: 'Porta suero con canastillo y soporte para tablet', label: 'Porta sueros con accesorios' },
];

export default async function HomePage() {
  const [settings, featured] = await Promise.all([getSiteSettings(), getFeaturedProducts(6)]);
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.company_name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/brand/logo-faremant.jpg'),
    ...(settings.phone || settings.contact_email
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            availableLanguage: 'Spanish',
            ...(settings.phone ? { telephone: settings.phone } : {}),
            ...(settings.contact_email ? { email: settings.contact_email } : {}),
          },
        }
      : {}),
  };
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.company_name,
    url: absoluteUrl('/'),
    inLanguage: 'es-CL',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }} />
      {/* Héroe */}
      <section className="relative overflow-hidden bg-clinical">
        <HeroWaves idPrefix="home-hero" />
        <div className="container relative grid items-center gap-10 pb-24 pt-12 sm:pb-28 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-32 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-brand shadow-sm ring-1 ring-steel-light">
              <BedDouble className="h-4 w-4" aria-hidden="true" />
              {settings.slogan ?? 'Soluciones que mantienen la salud'}
            </p>
            <h1 className="mt-5 text-balance font-display text-5xl font-bold leading-[1.02] sm:text-6xl lg:text-7xl">
              {settings.hero_title ?? 'Calidad y Confianza en Equipos Médicos'}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel-dark">
              {settings.hero_subtitle ??
                'Equipamiento clínico en acero inoxidable para consultas, clínicas, hospitales y pabellones quirúrgicos.'}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalogo" className="btn-primary btn-lg">
                Explorar Catálogo
              </Link>
              <Link href="/cotizar" className="btn-navy btn-lg">
                Solicitar cotización
              </Link>
            </div>
          </div>

          <div className="relative">
            <CatalogCarousel slides={CATALOG_SLIDES} />
            <Link href="/catalogo" className="btn-primary mt-4 w-full">
              Explorar catálogo completo
            </Link>
          </div>
        </div>
        <WaveDivider className="absolute inset-x-0 bottom-0 text-white" idPrefix="home-hero-div" />
      </section>

      {/* Propuesta de valor */}
      <section id="nosotros" className="bg-white pb-16 pt-6 sm:pb-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance font-display text-4xl font-bold sm:text-5xl">
              Equipamiento pensado para el entorno clínico
            </h2>
            <p className="mt-4 text-steel-dark">
              En FAREMANT SPA reunimos experiencia en equipamiento clínico y acero inoxidable para apoyar el trabajo
              diario de consultas, hospitales y centros de salud.
            </p>
          </div>

          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <div className="border-l-2 border-brand pl-4">
                  <h3 className="font-display text-xl font-bold leading-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-steel-dark">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Productos destacados */}
      <section className="section-pad bg-clinical">
        <div className="container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-4xl font-bold sm:text-5xl">Productos destacados</h2>
              <p className="mt-2 max-w-xl text-steel-dark">
                Equipos de nuestro catálogo clínico listos para agregar a su solicitud de cotización.
              </p>
            </div>
            <Link href="/catalogo" className="btn-outline self-start sm:self-auto">
              Ver todo el catálogo
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product, index) => (
                <ProductCard key={product.id} product={product} showPrices={settings.show_prices} priority={index < 3} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-steel-light bg-white p-10 text-center">
              <p className="font-semibold">Estamos actualizando el catálogo.</p>
              <p className="mt-1 text-sm text-steel-dark">
                Mientras tanto, envíenos su requerimiento y le prepararemos una propuesta.
              </p>
              <Link href="/cotizar" className="btn-primary mt-5">
                Solicitar cotización
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Llamada a la acción final */}
      <section className="bg-white pb-16 sm:pb-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-navy-gradient px-6 py-14 text-center sm:px-12 sm:py-20">
            <div className="bg-waves-bottom absolute inset-0 opacity-90" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-balance font-display text-4xl font-bold text-white sm:text-5xl">
                ¿Busca equipamiento para su recinto?
              </h2>
              <p className="mt-4 text-lg text-slate-200">
                Consulte por los equipos del catálogo y reciba asesoría para su cotización.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/cotizar" className="btn-white btn-lg">
                  Enviar mi requerimiento
                </Link>
                <Link href="/catalogo" className="btn-ghost-light btn-lg">
                  Explorar catálogo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
