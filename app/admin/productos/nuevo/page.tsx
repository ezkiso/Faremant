import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { ProductForm } from '@/components/admin/ProductForm';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Nuevo producto' };

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from('categories').select('id, name').order('display_order');

  return (
    <>
      <PageHeader title="Nuevo producto" description="Complete la ficha técnica y suba las fotografías del equipo." />
      <ProductForm categories={categories ?? []} />
    </>
  );
}
