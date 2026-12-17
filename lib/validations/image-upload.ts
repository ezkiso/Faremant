import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from '@/types/database';

export type DetectedImage = { mime: 'image/webp' | 'image/png' | 'image/jpeg'; ext: 'webp' | 'png' | 'jpg' };

/** Detecta el tipo real del archivo por sus primeros bytes (no confía en la extensión ni en el MIME declarado). */
export function detectImageKind(bytes: Uint8Array): DetectedImage | null {
  if (bytes.length >= 12) {
    const isRiff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const isWebp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    if (isRiff && isWebp) return { mime: 'image/webp', ext: 'webp' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  return null;
}

/** Validación rápida de metadatos (cliente y servidor). Devuelve un mensaje de error o null. */
export function validateImageMeta(file: { size: number; type: string; name?: string }): string | null {
  const label = file.name ? `“${file.name}”: ` : '';
  if (file.size <= 0) return `${label}el archivo está vacío.`;
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${label}supera el máximo de ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB.`;
  }
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return `${label}solo se permiten imágenes WebP, PNG o JPG.`;
  }
  return null;
}
