'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { AddToQuoteButton } from '@/components/public/AddToQuoteButton';
import { QuantityStepper } from '@/components/public/QuantityStepper';
import { buildWhatsAppUrl } from '@/lib/utils';

type ProductPurchasePanelProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    sku: string;
    image: string | null;
  };
  whatsappNumber: string | null;
};

export function ProductPurchasePanel({ product, whatsappNumber }: ProductPurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);

  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hola FAREMANT SPA, quisiera consultar por el equipo "${product.name}" (SKU ${product.sku}).`,
  );

  return (
    <div className="surface-card space-y-4 p-5">
      <div>
        <span className="field-label">Cantidad</span>
        <QuantityStepper value={quantity} onChange={setQuantity} label={product.name} />
      </div>

      <AddToQuoteButton
        size="lg"
        className="w-full"
        label="Agregar a Solicitud de Cotización"
        quantity={quantity}
        product={{
          productId: product.id,
          slug: product.slug,
          name: product.name,
          sku: product.sku,
          image: product.image,
        }}
      />

      {whatsappUrl ? (
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp btn-lg w-full">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Consultar por WhatsApp
        </a>
      ) : (
        <Link href="/cotizar" className="btn-outline btn-lg w-full">
          Consultar por este equipo
        </Link>
      )}
    </div>
  );
}
