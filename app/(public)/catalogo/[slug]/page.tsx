import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/public/ProductCard';
import { ProductGallery } from '@/components/public/ProductGallery';
import { ProductPurchasePanel } from '@/components/public/ProductPurchasePanel';
import { getProductBySlug, getRelatedProducts, getSiteSettings } from '@/lib/data/public';
import { formatClp, formatSpecValue, getProductImages, humanizeKey } from '@/lib/utils';
import { absoluteUrl, makeMetaDescription, serializeJsonLd } from '@/lib/seo';
import type { Json } from '@/types/database';

type RouteParams = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: RouteParams }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Producto no encontrado' };

  const images = getProductImages(product);
  const description = makeMetaDescription(
    product.short_description,
    `${product.name}, equipo clínico en ${product.material ?? 'acero inoxidable'} de FAREMANT SPA.`,
  );
  const productUrl = absoluteUrl(`/catalogo/${product.slug}`);
  const socialImages = images.slice(0, 1).map((image) => ({ url: absoluteUrl(image), alt: product.name }));
  return {
    title: product.name,
    description,
    alternates: { canonical: `/catalogo/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      url: productUrl,
      images: socialImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: socialImages.map(({ url }) => url),
    },
  };
}

function toSpecRows(specs: Json): Array<[string, string]> {
  if (specs === null || typeof specs !== 'object' || Array.isArray(specs)) return [];
  return Object.entries(specs)
    .filter(([, value]) => value !== null && value !== undefined && formatSpecValue(value) !== '')
    .map(([key, value]) => [humanizeKey(key), formatSpecValue(value)]);
}

export default async function ProductPage({ params }: { params: RouteParams }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [settings, related] = await Promise.all([
    getSiteSettings(),
    getRelatedProducts(product.category_id, product.id, 3),
  ]);

  const images = getProductImages(product);
  const galleryMedia = product.images.length > 0 ? product.images : images;
  const visibleGalleryMedia = product.is_featured
    ? (images.length > 0 ? images : galleryMedia).slice(0, 1)
    : galleryMedia;
  const rows: Array<[string, string]> = [
    ['SKU', product.sku],
    ...(product.material ? ([['Material', product.material]] as Array<[string, string]>) : []),
    ...toSpecRows(product.technical_specs),
  ];

  const productUrl = absoluteUrl(`/catalogo/${product.slug}`);
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    url: productUrl,
    ...(images.length > 0 ? { image: images.map((image) => absoluteUrl(image)) } : {}),
    description: product.short_description ?? product.full_description ?? undefined,
    material: product.material ?? undefined,
    category: product.categories?.name,
    brand: { '@type': 'Brand', name: settings.company_name },
    ...(settings.show_prices && product.price_clp !== null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'CLP',
            price: product.price_clp,
            url: productUrl,
          },
        }
      : {}),
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Catálogo Clínico', item: absoluteUrl('/catalogo') },
      ...(product.categories
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.categories.name,
              item: absoluteUrl(`/catalogo?categoria=${encodeURIComponent(product.categories.slug)}`),
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: product.categories ? 4 : 3,
        name: product.name,
        item: productUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      <div className="bg-clinical">
        <nav aria-label="Ruta de navegación" className="container py-4 text-sm text-steel-dark">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-brand">
                Inicio
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <li>
              <Link href="/catalogo" className="hover:text-brand">
                Catálogo Clínico
              </Link>
            </li>
            {product.categories && (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <li>
                  <Link href={`/catalogo?categoria=${product.categories.slug}`} className="hover:text-brand">
                    {product.categories.name}
                  </Link>
                </li>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <li aria-current="page" className="font-semibold text-navy">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      <section className="bg-white py-10 sm:py-14">
        <div className="container grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={visibleGalleryMedia} name={product.name} />

          <div className="space-y-6">
            <div>
              {product.categories && <span className="badge">{product.categories.name}</span>}
              <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">{product.name}</h1>
              <p className="mt-2 text-sm text-steel">
                SKU {product.sku}
                {product.material ? ` · ${product.material}` : ''}
              </p>
              {product.short_description && (
                <p className="mt-4 text-lg leading-relaxed text-steel-dark">{product.short_description}</p>
              )}
              {settings.show_prices && product.price_clp !== null && (
                <p className="mt-4 text-lg font-semibold">
                  Precio referencial: <span className="text-brand">{formatClp(product.price_clp)}</span>
                </p>
              )}
            </div>

            {product.features.length > 0 && (
              <ul className="space-y-2.5">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-navy">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            <ProductPurchasePanel
              whatsappNumber={settings.whatsapp_number}
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                image: images[0] ?? null,
              }}
            />
          </div>
        </div>
      </section>

      <section className="bg-clinical py-12 sm:py-16">
        <div className="container grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="font-display text-3xl font-bold">Descripción</h2>
            <div className="mt-4 space-y-4 leading-relaxed text-steel-dark">
              {(product.full_description ?? product.short_description ?? '')
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold">Especificaciones técnicas</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-steel-light/70 bg-white shadow-card">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Especificaciones técnicas de {product.name}</caption>
                <tbody className="divide-y divide-steel-light/60">
                  {rows.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="w-2/5 bg-clinical/60 px-4 py-3 align-top font-semibold text-navy">
                        {label}
                      </th>
                      <td className="px-4 py-3 text-steel-dark">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className="container">
            <h2 className="font-display text-3xl font-bold">Otros equipos de {product.categories?.name ?? 'esta categoría'}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} showPrices={settings.show_prices} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
