import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/PageHeader';
import { ProductForm } from '@/components/admin/ProductForm';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Editar producto' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).maybeSingle(),
    supabase.from('categories').select('id, name').order('display_order'),
  ]);

  if (!product) notFound();

  return (
    <>
      <PageHeader title="Editar producto" description={`${product.name} · SKU ${product.sku}`} />
      <ProductForm categories={categories ?? []} product={product} />
    </>
  );
}
