import type { Metadata } from 'next';
import Link from 'next/link';
import { BedDouble, Cog, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react';
import { HeroWaves, WaveDivider } from '@/components/public/Waves';
import { ProductCard } from '@/components/public/ProductCard';
import { CatalogCarousel } from '@/components/public/CatalogCarousel';
import { getCarouselProducts, getFeaturedProducts, getSiteSettings } from '@/lib/data/public';
import { absoluteUrl, serializeJsonLd } from '@/lib/seo';
import type { HomePillarIcon } from '@/types/database';

export const metadata: Metadata = {
  title: { absolute: 'FAREMANT SPA | Equipos médicos en acero inoxidable' },
  description:
    'Equipamiento clínico en acero inoxidable para consultas, clínicas, hospitales y pabellones quirúrgicos en Chile.',
};

const PILLAR_ICONS: Record<HomePillarIcon, LucideIcon> = {
  shield: ShieldCheck,
  cog: Cog,
  wrench: Wrench,
};

export default async function HomePage() {
  const [settings, featured, carouselProducts] = await Promise.all([
    getSiteSettings(),
    getFeaturedProducts(6),
    getCarouselProducts(),
  ]);
  const homeContent = settings.home_content;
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
        <div className={`container relative grid items-center gap-6 pb-16 pt-6 sm:gap-8 sm:pb-20 sm:pt-8 lg:gap-10 lg:pb-20 lg:pt-10 ${carouselProducts.length > 0 ? 'lg:grid-cols-[1.1fr_0.9fr]' : ''}`}>
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand shadow-sm ring-1 ring-steel-light sm:text-sm">
              <BedDouble className="h-4 w-4" aria-hidden="true" />
              {settings.slogan ?? 'Soluciones que mantienen la salud'}
            </p>
            <h1 className="mt-3 text-balance font-display text-4xl font-bold leading-[1.02] sm:mt-4 sm:text-5xl lg:text-6xl">
              {settings.hero_title ?? 'Calidad y Confianza en Equipos Médicos'}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-steel-dark sm:mt-4 sm:text-lg">
              {settings.hero_subtitle ??
                'Equipamiento clínico en acero inoxidable para consultas, clínicas, hospitales y pabellones quirúrgicos.'}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row">
              <Link href="/catalogo" className="btn-primary btn-lg">
                {homeContent.hero_primary_label}
              </Link>
              <Link href="/cotizar" className="btn-navy btn-lg">
                {homeContent.hero_secondary_label}
              </Link>
            </div>
          </div>
          {carouselProducts.length > 0 && (
            <div className="relative">
              <CatalogCarousel products={carouselProducts} eyebrow={homeContent.carousel_eyebrow} />
              <Link href="/catalogo" className="btn-primary mt-3 w-full">
                {homeContent.catalog_button_label}
              </Link>
            </div>
          )}
        </div>
        <WaveDivider className="absolute inset-x-0 bottom-0 text-white" idPrefix="home-hero-div" />
      </section>

      {/* Propuesta de valor */}
      <section id="nosotros" className="bg-white pb-16 pt-6 sm:pb-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance font-display text-4xl font-bold sm:text-5xl">
              {homeContent.about_title}
            </h2>
            <p className="mt-4 text-steel-dark">
              {homeContent.about_description}
            </p>
          </div>

          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {homeContent.pillars.map(({ id, icon, title, text }) => {
              const Icon = PILLAR_ICONS[icon];
              return (
                <li key={id} className="flex gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div className="border-l-2 border-brand pl-4">
                    <h3 className="font-display text-xl font-bold leading-tight">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-steel-dark">{text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Productos destacados */}
      <section className="section-pad bg-clinical">
        <div className="container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-4xl font-bold sm:text-5xl">{homeContent.featured_title}</h2>
              <p className="mt-2 max-w-xl text-steel-dark">{homeContent.featured_description}</p>
            </div>
            <Link href="/catalogo" className="btn-outline self-start sm:self-auto">
              {homeContent.featured_catalog_label}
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
              <p className="font-semibold">{homeContent.empty_featured_title}</p>
              <p className="mt-1 text-sm text-steel-dark">{homeContent.empty_featured_description}</p>
              <Link href="/cotizar" className="btn-primary mt-5">
                {homeContent.empty_featured_cta_label}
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
                {homeContent.cta_title}
              </h2>
              <p className="mt-4 text-lg text-slate-200">
                {homeContent.cta_description}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/cotizar" className="btn-white btn-lg">
                  {homeContent.cta_primary_label}
                </Link>
                <Link href="/catalogo" className="btn-ghost-light btn-lg">
                  {homeContent.cta_secondary_label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
