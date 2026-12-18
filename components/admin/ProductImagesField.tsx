'use client';

import { useRef, useState, type DragEvent } from 'react';
import { ArrowLeft, ArrowRight, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadProductImageAction } from '@/actions/products';
import { ProductImage } from '@/components/public/ProductImage';
import { validateImageMeta } from '@/lib/validations/image-upload';
import { MAX_IMAGE_SIZE_BYTES } from '@/types/database';
import { cn } from '@/lib/utils';

const MAX_IMAGES = 10;

type ProductImagesFieldProps = {
  images: string[];
  onChange: (images: string[]) => void;
  /** Se llama al subir una imagen nueva (para poder descartarla si el usuario la quita sin guardar). */
  onUploaded: (url: string) => void;
  onRemove: (url: string) => void;
  error?: string;
};

export function ProductImagesField({ images, onChange, onUploaded, onRemove, error }: ProductImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [messages, setMessages] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const latest = useRef(images);
  latest.current = images;

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const problems: string[] = [];
    const room = MAX_IMAGES - latest.current.length;
    if (files.length > room) {
      problems.push(`Solo puede tener hasta ${MAX_IMAGES} imágenes por producto. Se subirán ${Math.max(room, 0)}.`);
    }

    for (const file of files.slice(0, Math.max(room, 0))) {
      const metaError = validateImageMeta({ size: file.size, type: file.type, name: file.name });
      if (metaError) {
        problems.push(metaError);
        continue;
      }

      setUploading((count) => count + 1);
      try {
        const formData = new FormData();
        formData.set('file', file);
        const result = await uploadProductImageAction(formData);
        if (result.ok) {
          onUploaded(result.url);
          onChange([...latest.current, result.url]);
        } else {
          problems.push(result.message);
        }
      } catch {
        problems.push(`No pudimos subir “${file.name}”. Revise su conexión.`);
      } finally {
        setUploading((count) => count - 1);
      }
    }

    setMessages(problems);
    if (inputRef.current) inputRef.current.value = '';
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    void uploadFiles(event.dataTransfer.files);
  };

  return (
    <div>
      <span className="field-label">Fotografías</span>

      <label
        htmlFor="product-images-input"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          dragging ? 'border-brand bg-brand-50' : 'border-steel-light bg-clinical hover:border-brand',
        )}
      >
        {uploading > 0 ? (
          <Loader2 className="h-7 w-7 animate-spin text-brand" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-7 w-7 text-brand" aria-hidden="true" />
        )}
        <span className="text-sm font-semibold text-navy">
          {uploading > 0 ? 'Subiendo imágenes…' : 'Haga clic o arrastre imágenes aquí'}
        </span>
        <span className="text-xs text-steel">
          WebP, PNG o JPG, hasta {MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB cada una. Máximo {MAX_IMAGES} imágenes.
        </span>
        <input
          ref={inputRef}
          id="product-images-input"
          type="file"
          multiple
          accept="image/webp,image/png,image/jpeg"
          aria-invalid={Boolean(error)}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) void uploadFiles(event.target.files);
          }}
        />
      </label>

      {messages.length > 0 && (
        <ul role="alert" className="mt-2 space-y-1 text-[13px] font-medium text-red-700">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((url, index) => (
            <li key={url} className="overflow-hidden rounded-xl border border-steel-light/70 bg-white">
              <div className="steel-stage relative aspect-square">
                <ProductImage src={url} alt={`Imagen ${index + 1}`} sizes="200px" className="p-2" />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">
                    Principal
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-steel-light/60 p-1.5">
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Mover imagen ${index + 1} a la izquierda`}
                    className="rounded-md p-1.5 text-navy hover:bg-clinical disabled:text-steel-light"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1}
                    aria-label={`Mover imagen ${index + 1} a la derecha`}
                    className="rounded-md p-1.5 text-navy hover:bg-clinical disabled:text-steel-light"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onRemove(url);
                    onChange(images.filter((item) => item !== url));
                  }}
                  aria-label={`Quitar imagen ${index + 1}`}
                  className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
