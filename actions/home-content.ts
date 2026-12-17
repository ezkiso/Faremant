'use server';

import { getAdminContext, UNAUTHORIZED_RESULT } from '@/lib/admin/session';
import { detectImageKind, validateImageMeta } from '@/lib/validations/image-upload';
import { STORAGE_BUCKET_PRODUCTS } from '@/types/database';

export type HomeImageUploadResult = { ok: true; url: string } | { ok: false; message: string };

export async function uploadHomeImageAction(formData: FormData): Promise<HomeImageUploadResult> {
  const ctx = await getAdminContext();
  if (!ctx) return { ok: false, message: UNAUTHORIZED_RESULT.message ?? 'Su sesión expiró. Inicie sesión nuevamente.' };

  const file = formData.get('file');
  if (!(file instanceof File)) return { ok: false, message: 'No se recibió ningún archivo.' };

  const metaError = validateImageMeta({ size: file.size, type: file.type, name: file.name });
  if (metaError) return { ok: false, message: metaError };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageKind(bytes);
  if (!kind) {
    return { ok: false, message: `“${file.name}”: el contenido no es una imagen WebP, PNG o JPG válida.` };
  }

  const path = `home/${crypto.randomUUID()}.${kind.ext}`;
  const { error } = await ctx.supabase.storage.from(STORAGE_BUCKET_PRODUCTS).upload(path, bytes, {
    contentType: kind.mime,
    cacheControl: '31536000',
    upsert: false,
  });

  if (error) {
    console.error('[uploadHomeImageAction]', error.message);
    return { ok: false, message: `No pudimos subir “${file.name}”. Intente nuevamente.` };
  }

  const { data } = ctx.supabase.storage.from(STORAGE_BUCKET_PRODUCTS).getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
