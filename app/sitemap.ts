import type { MetadataRoute } from 'next';
import { getActiveProductSitemapEntries } from '@/lib/data/public';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getActiveProductSitemapEntries();

  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: absoluteUrl('/catalogo'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...products.map((product) => ({
      url: absoluteUrl(`/catalogo/${encodeURIComponent(product.slug)}`),
      lastModified: new Date(product.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
