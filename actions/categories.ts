'use server';

import { revalidatePath } from 'next/cache';
import { getAdminContext, UNAUTHORIZED_RESULT, zodFieldErrors } from '@/lib/admin/session';
import type { ActionResult } from '@/lib/admin/types';
import { categorySchema } from '@/lib/validations/category';
import type { CategoryInsert } from '@/types/database';

function revalidateCategories() {
  revalidatePath('/');
  revalidatePath('/catalogo');
  revalidatePath('/admin');
  revalidatePath('/admin/categorias');
  revalidatePath('/admin/productos');
}

export async function saveCategoryAction(input: unknown): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Revise los campos marcados.', fieldErrors: zodFieldErrors(parsed.error) };
  }
  const data = parsed.data;

  const row: CategoryInsert = {
    name: data.name,
    slug: data.slug,
    description: data.description,
    display_order: data.display_order,
    is_active: data.is_active,
  };

  const query = data.id
    ? ctx.supabase.from('categories').update(row).eq('id', data.id)
    : ctx.supabase.from('categories').insert(row);

  const { error } = await query;
  if (error) {
    console.error('[saveCategoryAction]', error.code, error.message);
    if (error.code === '23505') {
      return { ok: false, message: 'Ya existe una categoría con ese slug.', fieldErrors: { slug: 'Este slug ya está en uso' } };
    }
    return { ok: false, message: 'No pudimos guardar la categoría.' };
  }

  revalidateCategories();
  return { ok: true, message: data.id ? 'Categoría actualizada.' : 'Categoría creada.' };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: 'Categoría inválida.' };

  const { error } = await ctx.supabase.from('categories').delete().eq('id', id);
  if (error) {
    console.error('[deleteCategoryAction]', error.code, error.message);
    if (error.code === '23503') {
      return {
        ok: false,
        message: 'No se puede eliminar: hay productos en esta categoría. Muévalos a otra categoría o desactívela.',
      };
    }
    return { ok: false, message: 'No pudimos eliminar la categoría.' };
  }

  revalidateCategories();
  return { ok: true, message: 'Categoría eliminada.' };
}

export async function setCategoryActiveAction(id: string, isActive: boolean): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: 'Categoría inválida.' };

  const { error } = await ctx.supabase.from('categories').update({ is_active: isActive }).eq('id', id);
  if (error) {
    console.error('[setCategoryActiveAction]', error.code, error.message);
    return { ok: false, message: 'No pudimos actualizar la categoría.' };
  }

  revalidateCategories();
  return { ok: true };
}
