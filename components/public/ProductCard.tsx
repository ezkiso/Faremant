import Link from 'next/link';
import { AddToQuoteButton } from '@/components/public/AddToQuoteButton';
import { ProductImage } from '@/components/public/ProductImage';
import { formatClp, getPrimaryImage } from '@/lib/utils';
import type { ProductWithCategory } from '@/types/database';

type ProductCardProps = {
  product: ProductWithCategory;
  showPrices: boolean;
  priority?: boolean;
};

export function ProductCard({ product, showPrices, priority = false }: ProductCardProps) {
  const image = getPrimaryImage(product);
  const href = `/catalogo/${product.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-steel-light/70 bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <Link href={href} className="steel-stage block aspect-square" aria-label={`Ver ficha técnica de ${product.name}`}>
        <div className="relative h-full w-full">
          <ProductImage
            src={image}
            alt={product.name}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            priority={priority}
            className="p-2 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        {product.categories && (
          <span className="badge absolute left-3 top-3 shadow-sm">{product.categories.name}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold leading-tight">
          <Link href={href} className="hover:text-brand">
            {product.name}
          </Link>
        </h3>

        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-steel">
          <div className="flex gap-1">
            <dt className="font-semibold text-steel-dark">SKU</dt>
            <dd>{product.sku}</dd>
          </div>
          {product.material && (
            <div className="flex gap-1">
              <dt className="font-semibold text-steel-dark">Material</dt>
              <dd>{product.material}</dd>
            </div>
          )}
        </dl>

        {product.short_description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-steel-dark">{product.short_description}</p>
        )}

        {showPrices && product.price_clp !== null && (
          <p className="mt-3 text-sm font-semibold text-navy">
            Precio referencial: <span className="text-brand">{formatClp(product.price_clp)}</span>
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-5">
          <Link href={href} className="btn-outline btn-sm">
            Ver Ficha Técnica
          </Link>
          <AddToQuoteButton
            size="sm"
            product={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              sku: product.sku,
              image,
            }}
          />
        </div>
      </div>
    </article>
  );
}
