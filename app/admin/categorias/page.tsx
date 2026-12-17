import type { Metadata } from 'next';
import { CategoriesManager } from '@/components/admin/CategoriesManager';
import { PageHeader } from '@/components/admin/PageHeader';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Categorías' };

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: productRows }] = await Promise.all([
    supabase.from('categories').select('*').order('display_order', { ascending: true }),
    supabase.from('products').select('category_id'),
  ]);

  const counts = new Map<string, number>();
  for (const row of productRows ?? []) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return (
    <>
      <PageHeader
        title="Categorías"
        description="Organice el catálogo clínico: orden de visualización, visibilidad y descripción."
      />
      <CategoriesManager
        categories={(categories ?? []).map((category) => ({ ...category, productCount: counts.get(category.id) ?? 0 }))}
      />
    </>
  );
}
