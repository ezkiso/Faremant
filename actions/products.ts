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

function generateProductSku(categorySlug: string, existingSkus: string[]): string {
  const series = new Map<string, { max: number; width: number; count: number }>();
  for (const sku of existingSkus) {
    const match = sku.match(/^(.*?)(\d+)$/);
    if (!match) continue;

    const number = Number(match[2]);
    if (!Number.isSafeInteger(number)) continue;
    const current = series.get(match[1]);
    series.set(match[1], {
      max: Math.max(current?.max ?? 0, number),
      width: Math.max(current?.width ?? 0, match[2].length),
      count: (current?.count ?? 0) + 1,
    });
  }

  const preferred = [...series.entries()].sort(
    ([, a], [, b]) => b.count - a.count || b.max - a.max,
  )[0];
  const prefix = preferred?.[0] ?? `FRM-${categorySlug.split('-')[0].slice(0, 3).toUpperCase()}-`;
  const nextNumber = (preferred?.[1].max ?? 0) + 1;
  const width = preferred?.[1].width ?? 3;
  return `${prefix}${String(nextNumber).padStart(width, '0')}`;
}

/** Crea o actualiza un producto (si viene `id`, actualiza). */
export async function saveProductAction(input: unknown): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  const { supabase } = ctx;

  let productInput = input;
  if (typeof input === 'object' && input !== null && !Array.isArray(input)) {
    const record = input as Record<string, unknown>;
    if (
      typeof record.category_id === 'string' &&
      /^[0-9a-f-]{36}$/i.test(record.category_id) &&
      (typeof record.sku !== 'string' || record.sku.trim() === '')
    ) {
      const { data: category, error: categoryError } = await supabase
        .from('categories')
        .select('slug')
        .eq('id', record.category_id)
        .maybeSingle();
      if (categoryError) {
        console.error('[saveProductAction] No se pudo consultar la categoría', categoryError.code, categoryError.message);
        return { ok: false, message: 'No se pudo verificar la categoría para generar el SKU.', fieldErrors: { category_id: 'No se pudo verificar esta categoría' } };
      }
      if (!category) {
        return { ok: false, message: 'La categoría seleccionada no existe.', fieldErrors: { category_id: 'Seleccione una categoría válida' } };
      }

      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('sku')
        .eq('category_id', record.category_id);
      if (productsError) {
        console.error('[saveProductAction] No se pudieron consultar los SKU de la categoría', productsError.code, productsError.message);
        return { ok: false, message: 'No se pudieron consultar los SKU existentes para generar uno nuevo.' };
      }

      const existingSkus = (products ?? []).map(({ sku }) => sku);
      let generatedSku = generateProductSku(category.slug, existingSkus);
      let isUnique = false;
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const { data: conflict, error: conflictError } = await supabase
          .from('products')
          .select('id')
          .eq('sku', generatedSku)
          .maybeSingle();
        if (conflictError) {
          console.error('[saveProductAction] No se pudo comprobar el SKU generado', conflictError.code, conflictError.message);
          return { ok: false, message: 'No se pudo comprobar si el SKU generado está disponible. Ingrese uno manualmente.', fieldErrors: { sku: 'No se pudo verificar este SKU' } };
        }
        if (!conflict || conflict.id === record.id) {
          isUnique = true;
          break;
        }
        existingSkus.push(generatedSku);
        generatedSku = generateProductSku(category.slug, existingSkus);
      }
      if (!isUnique) {
        return { ok: false, message: 'No se pudo generar un SKU único. Ingrese uno manualmente.', fieldErrors: { sku: 'Asigne un SKU manualmente' } };
      }

      productInput = { ...record, sku: generatedSku };
    }
  }

  const parsed = productSchema.safeParse(productInput);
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
    is_in_carousel: data.is_in_carousel,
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

function mapProductError(error: { code?: string; message?: string; details?: string; hint?: string } | null): ActionResult {
  console.error('[saveProductAction]', error?.code, error?.message);
  const diagnostic = [error?.message, error?.details, error?.hint].filter(Boolean).join(' ').toLowerCase();
  if (error?.code === '23505') {
    if (diagnostic.includes('sku')) {
      return { ok: false, message: 'Ya existe un producto con ese SKU.', fieldErrors: { sku: 'Este SKU ya está en uso' } };
    }
    if (diagnostic.includes('slug')) {
      return { ok: false, message: 'Ya existe un producto con ese slug.', fieldErrors: { slug: 'Este slug ya está en uso' } };
    }
  }
  if (error?.code === '23503') {
    return { ok: false, message: 'La categoría seleccionada no existe.', fieldErrors: { category_id: 'Categoría inválida' } };
  }
  if (error?.code === '23514') {
    const checks: Array<[string, string, string]> = [
      ['products_sku_check', 'sku', 'El SKU debe tener entre 2 y 60 caracteres.'],
      ['products_name_check', 'name', 'El nombre debe tener entre 2 y 160 caracteres.'],
      ['products_slug_check', 'slug', 'El slug debe contener solo minúsculas, números y guiones.'],
      ['products_short_description_check', 'short_description', 'La descripción corta supera los 300 caracteres.'],
      ['products_full_description_check', 'full_description', 'La descripción completa supera los 5000 caracteres.'],
      ['products_material_check', 'material', 'El material supera los 120 caracteres.'],
      ['products_technical_specs_check', 'specs', 'Las especificaciones técnicas deben tener un formato válido.'],
      ['products_features_check', 'features', 'No se permiten más de 20 características.'],
      ['products_images_check', 'images', 'No se permiten más de 10 imágenes.'],
      ['products_price_clp_check', 'price_clp', 'El precio debe ser un entero no negativo.'],
    ];
    const matched = checks.find(([constraint]) => diagnostic.includes(constraint));
    if (matched) {
      return { ok: false, message: matched[2], fieldErrors: { [matched[1]]: matched[2] } };
    }
    return { ok: false, message: 'La base de datos rechazó un valor por una restricción de producto. Revise SKU, slug, imágenes y límites de texto.' };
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
  field: 'is_active' | 'is_featured' | 'is_in_carousel',
  value: boolean,
): Promise<ActionResult> {
  const ctx = await getAdminContext();
  if (!ctx) return UNAUTHORIZED_RESULT;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['is_active', 'is_featured', 'is_in_carousel'].includes(field)) {
    return { ok: false, message: 'Solicitud inválida.' };
  }

  const { data, error } = await ctx.supabase
    .from('products')
    .update(
      field === 'is_active'
        ? { is_active: value }
        : field === 'is_featured'
          ? { is_featured: value }
          : { is_in_carousel: value },
    )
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
