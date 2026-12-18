import type { Metadata } from 'next';
import { CategoriesManager } from '@/components/admin/CategoriesManager';
import { PageHeader } from '@/components/admin/PageHeader';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Categorías' };

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const [{ data: categories, error: categoriesError }, { data: productCounts, error: countsError }] = await Promise.all([
    supabase.from('categories').select('*').order('display_order', { ascending: true }),
    supabase.rpc('admin_category_product_counts'),
  ]);

  if (categoriesError) console.error('[AdminCategoriesPage:categories]', categoriesError.code, categoriesError.message);

  const counts = new Map<string, number>();
  if (countsError) {
    console.error('[AdminCategoriesPage:counts]', countsError.code, countsError.message);
    const { data: productRows, error: productsError } = await supabase.from('products').select('category_id');
    if (productsError) {
      console.error('[AdminCategoriesPage:counts:fallback]', productsError.code, productsError.message);
    } else {
      for (const row of productRows ?? []) {
        counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
      }
    }
  } else {
    for (const row of productCounts ?? []) {
      counts.set(row.category_id, Number(row.product_count));
    }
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
