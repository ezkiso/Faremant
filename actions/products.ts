'use server';

import { revalidatePath } from 'next/cache';
import { getAdminContext, UNAUTHORIZED_RESULT, zodFieldErrors } from '@/lib/admin/session';
import type { ActionResult } from '@/lib/admin/types';
import { isProductImageUrl, storagePathFromUrl } from '@/lib/storage';
import { detectImageKind, validateImageMeta } from '@/lib/validations/image-upload';
import { productSchema } from '@/lib/validations/product';
import { STORAGE_BUCKET_PRODUCTS, type Json, type ProductInsert } from '@/types/database';

function revalidateCatalog(slug?: string) {
  revalidatePath('/');
  revalidatePath('/catalogo');
  if (slug) revalidatePath(`/catalogo/${slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/productos');
}

function specsToJson(rows: Array<{ key: string; value: string }>): Json {
  const result: { [key: string]: Json } = {};
  for (const row of rows) result[row.key] = row.value;
  return result;
}

/** Crea o actualiza un producto (si viene `id`, actualiza). */
export async function saveProductAction(input: unknown): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  const { supabase } = ctx;

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Revise los campos marcados.', fieldErrors: zodFieldErrors(parsed.error) };
  }
  const data = parsed.data;

  const row: ProductInsert = {
    category_id: data.category_id,
    sku: data.sku,
    name: data.name,
    slug: data.slug,
    short_description: data.short_description,
    full_description: data.full_description,
    material: data.material,
    technical_specs: specsToJson(data.specs),
    features: data.features,
    images: data.images,
    price_clp: data.price_clp,
    is_featured: data.is_featured,
    is_active: data.is_active,
  };

  let productId = data.id;
  let removedImages: string[] = [];

  if (productId) {
    const { data: previous } = await supabase.from('products').select('images').eq('id', productId).maybeSingle();
    removedImages = (previous?.images ?? []).filter((url) => !data.images.includes(url));

    const { error } = await supabase.from('products').update(row).eq('id', productId);
    if (error) return mapProductError(error);
  } else {
    const { data: created, error } = await supabase.from('products').insert(row).select('id').single();
    if (error || !created) return mapProductError(error);
    productId = created.id;
  }

  // Limpieza de fotos que ya no se usan (mejor esfuerzo: un fallo aquí no invalida el guardado).
  const paths = removedImages.map(storagePathFromUrl).filter((path): path is string => path !== null);
  if (paths.length > 0) {
    const { error } = await supabase.storage.from(STORAGE_BUCKET_PRODUCTS).remove(paths);
    if (error) console.error('[saveProductAction] No se pudieron borrar imágenes', error.message);
  }

  revalidateCatalog(data.slug);
  return { ok: true, id: productId, message: 'Producto guardado correctamente.' };
}

function mapProductError(error: { code?: string; message?: string } | null): ActionResult {
  console.error('[saveProductAction]', error?.code, error?.message);
  if (error?.code === '23505') {
    const message = error.message ?? '';
    if (message.includes('sku')) {
      return { ok: false, message: 'Ya existe un producto con ese SKU.', fieldErrors: { sku: 'Este SKU ya está en uso' } };
    }
    if (message.includes('slug')) {
      return { ok: false, message: 'Ya existe un producto con ese slug.', fieldErrors: { slug: 'Este slug ya está en uso' } };
    }
  }
  if (error?.code === '23503') {
    return { ok: false, message: 'La categoría seleccionada no existe.', fieldErrors: { category_id: 'Categoría inválida' } };
  }
  if (error?.code === '23514') {
    return { ok: false, message: 'Algún valor no cumple las restricciones de la base de datos. Revise el formulario.' };
  }
  return { ok: false, message: 'No pudimos guardar el producto. Intente nuevamente.' };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: 'Producto inválido.' };

  const { supabase } = ctx;
  const { data: product } = await supabase.from('products').select('images, slug').eq('id', id).maybeSingle();

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    console.error('[deleteProductAction]', error.code, error.message);
    return { ok: false, message: 'No pudimos eliminar el producto.' };
  }

  const paths = (product?.images ?? []).map(storagePathFromUrl).filter((path): path is string => path !== null);
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from(STORAGE_BUCKET_PRODUCTS).remove(paths);
    if (storageError) console.error('[deleteProductAction] Storage', storageError.message);
  }

  revalidateCatalog(product?.slug);
  return { ok: true, message: 'Producto eliminado.' };
}

export async function setProductFlagAction(
  id: string,
  field: 'is_active' | 'is_featured',
  value: boolean,
): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id) || (field !== 'is_active' && field !== 'is_featured')) {
    return { ok: false, message: 'Solicitud inválida.' };
  }

  const { data, error } = await ctx.supabase
    .from('products')
    .update(field === 'is_active' ? { is_active: value } : { is_featured: value })
    .eq('id', id)
    .select('slug')
    .maybeSingle();

  if (error) {
    console.error('[setProductFlagAction]', error.code, error.message);
    return { ok: false, message: 'No pudimos actualizar el producto.' };
  }

  revalidateCatalog(data?.slug);
  return { ok: true };
}

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

/** Sube una imagen al bucket products-images (WebP, PNG o JPG; máx. 5 MB; se valida el contenido real). */
export async function uploadProductImageAction(formData: FormData): Promise<UploadResult> {
  const ctx = await getAdminContext();
  if (!ctx) return { ok: false, message: UNAUTHORIZED_RESULT.ok ? '' : UNAUTHORIZED_RESULT.message };

  const file = formData.get('file');
  if (!(file instanceof File)) return { ok: false, message: 'No se recibió ningún archivo.' };

  const metaError = validateImageMeta({ size: file.size, type: file.type, name: file.name });
  if (metaError) return { ok: false, message: metaError };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageKind(bytes);
  if (!kind) {
    return { ok: false, message: `“${file.name}”: el contenido no es una imagen WebP, PNG o JPG válida.` };
  }

  const path = `products/${crypto.randomUUID()}.${kind.ext}`;
  const { error } = await ctx.supabase.storage.from(STORAGE_BUCKET_PRODUCTS).upload(path, bytes, {
    contentType: kind.mime,
    cacheControl: '31536000',
    upsert: false,
  });

  if (error) {
    console.error('[uploadProductImageAction]', error.message);
    return { ok: false, message: `No pudimos subir “${file.name}”. Intente nuevamente.` };
  }

  const { data } = ctx.supabase.storage.from(STORAGE_BUCKET_PRODUCTS).getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}

/** Descarta una imagen subida en esta sesión pero nunca guardada. Nunca borra imágenes en uso. */
export async function discardUploadedImageAction(url: string): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!isProductImageUrl(url)) return { ok: false, message: 'Imagen inválida.' };

  const path = storagePathFromUrl(url);
  if (!path) return { ok: false, message: 'Imagen inválida.' };

  const { count } = await ctx.supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .contains('images', [url]);
  if ((count ?? 0) > 0) return { ok: true };

  const { error } = await ctx.supabase.storage.from(STORAGE_BUCKET_PRODUCTS).remove([path]);
  if (error) console.error('[discardUploadedImageAction]', error.message);
  return { ok: true };
}
