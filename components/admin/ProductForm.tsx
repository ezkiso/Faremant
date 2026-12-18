'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type ReactNode } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { discardUploadedImageAction, saveProductAction } from '@/actions/products';
import { ProductImagesField } from '@/components/admin/ProductImagesField';
import { ResultBanner } from '@/components/admin/ResultBanner';
import type { ActionResult } from '@/lib/admin/types';
import { formatSpecValue, slugify } from '@/lib/utils';
import type { ProductRow } from '@/types/database';

type Row = { id: string; a: string; b: string };

type ProductFormProps = {
  categories: { id: string; name: string }[];
  product?: ProductRow;
};

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[13px] text-steel">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function specsFromProduct(product?: ProductRow): Row[] {
  const raw = product?.technical_specs;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
  return Object.entries(raw).map(([key, value], index) => ({
    id: `spec-${index}`,
    a: key,
    b: formatSpecValue(value),
  }));
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const counter = useRef(1000);
  const nextId = (prefix: string) => `${prefix}-${counter.current++}`;

  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? '');
  const [fullDescription, setFullDescription] = useState(product?.full_description ?? '');
  const [material, setMaterial] = useState(product?.material ?? '');
  const [price, setPrice] = useState(product?.price_clp !== null && product?.price_clp !== undefined ? String(product.price_clp) : '');
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isInCarousel, setIsInCarousel] = useState(product?.is_in_carousel ?? false);
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [specs, setSpecs] = useState<Row[]>(() => specsFromProduct(product));
  const [features, setFeatures] = useState<Row[]>(() =>
    (product?.features ?? []).map((text, index) => ({ id: `feat-${index}`, a: text, b: '' })),
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const uploadedThisSession = useRef<Set<string>>(new Set());

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActionResult | null>(null);

  const onNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = () => {
    setResult(null);
    setErrors({});

    const trimmedPrice = price.trim();
    const payload = {
      id: product?.id,
      category_id: categoryId,
      sku,
      name,
      slug,
      short_description: shortDescription,
      full_description: fullDescription,
      material,
      specs: specs.map((row) => ({ key: row.a, value: row.b })),
      features: features.map((row) => row.a),
      images,
      price_clp: trimmedPrice === '' ? null : Number(trimmedPrice),
      is_featured: isFeatured,
      is_in_carousel: isInCarousel,
      is_active: isActive,
    };

    startTransition(async () => {
      try {
        const response = await saveProductAction(payload);
        setResult(response);
        if (response.ok) {
          uploadedThisSession.current.clear();
          router.push('/admin/productos');
          router.refresh();
          return;
        }
        if (response.fieldErrors) {
          setErrors(response.fieldErrors);
          const firstKey = Object.keys(response.fieldErrors)[0];
          if (firstKey) {
            window.requestAnimationFrame(() => focusFieldError(firstKey));
          }
        }
      } catch {
        setResult({ ok: false, message: 'No pudimos guardar el producto. Revise su conexión e intente nuevamente.' });
      }
    });
  };

  const err = (key: string) => errors[key];
  const prefixedErr = (prefix: string) =>
    Object.entries(errors).find(([key]) => key === prefix || key.startsWith(`${prefix}.`))?.[1];

  const focusFieldError = (firstKey: string) => {
    if (firstKey === 'images' || firstKey.startsWith('images.')) {
      document.getElementById('product-images-input')?.focus();
      return;
    }
    if (firstKey.startsWith('specs.')) {
      const match = firstKey.match(/^specs\.(\d+)\.(key|value)$/);
      if (match) {
        const row = specs[Number(match[1])];
        if (row) document.getElementById(`spec-${match[2]}-${row.id}`)?.focus();
        return;
      }
    }
    if (firstKey.startsWith('features.')) {
      const match = firstKey.match(/^features\.(\d+)$/);
      if (match) {
        const row = features[Number(match[1])];
        if (row) document.getElementById(`feature-${row.id}`)?.focus();
        return;
      }
    }
    document.getElementById(`product-${firstKey}`)?.focus();
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="space-y-8"
    >
      <section className="surface-card space-y-5 p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold">Información general</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="product-name" label="Nombre del producto *" error={err('name')}>
            <input id="product-name" value={name} maxLength={160} onChange={(e) => onNameChange(e.target.value)} aria-invalid={Boolean(err('name'))} className="field-input" />
          </Field>
          <Field id="product-sku" label="SKU (opcional)" error={err('sku')} hint="Código único. Si lo deja vacío, se genera según los SKU existentes en la categoría.">
            <input id="product-sku" value={sku} maxLength={60} onChange={(e) => setSku(e.target.value)} aria-invalid={Boolean(err('sku'))} placeholder="Se asignará automáticamente" className="field-input" />
          </Field>
          <Field id="product-slug" label="Slug (URL) *" error={err('slug')} hint="Se genera desde el nombre. Aparece en /catalogo/<slug>.">
            <input
              id="product-slug"
              value={slug}
              maxLength={120}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              aria-invalid={Boolean(err('slug'))}
              className="field-input"
            />
          </Field>
          <Field id="product-category_id" label="Categoría *" error={err('category_id')}>
            <select id="product-category_id" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-invalid={Boolean(err('category_id'))} className="field-input">
              {categories.length === 0 && <option value="">Cree una categoría primero</option>}
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="product-material" label="Material" error={err('material')}>
            <input id="product-material" value={material} maxLength={120} onChange={(e) => setMaterial(e.target.value)} aria-invalid={Boolean(err('material'))} placeholder="Acero inoxidable AISI 304" className="field-input" />
          </Field>
          <Field id="product-price_clp" label="Precio referencial (CLP)" error={err('price_clp')} hint="Opcional. Solo se muestra si activa “Mostrar precios” en Configuración.">
            <input id="product-price_clp" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))} aria-invalid={Boolean(err('price_clp'))} className="field-input" />
          </Field>
        </div>

        <Field id="product-short_description" label="Descripción corta" error={err('short_description')} hint={`${shortDescription.length}/300 caracteres. Se usa en tarjetas y buscadores.`}>
          <textarea id="product-short_description" rows={2} maxLength={300} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} aria-invalid={Boolean(err('short_description'))} className="field-input resize-y" />
        </Field>

        <Field id="product-full_description" label="Descripción completa" error={err('full_description')} hint="Separe los párrafos con una línea en blanco.">
          <textarea id="product-full_description" rows={6} maxLength={5000} value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} aria-invalid={Boolean(err('full_description'))} className="field-input resize-y" />
        </Field>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 rounded border-steel-light text-brand" />
            Activo (visible en el sitio)
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 rounded border-steel-light text-brand" />
            Destacado en la portada
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isInCarousel} onChange={(e) => setIsInCarousel(e.target.checked)} className="h-4 w-4 rounded border-steel-light text-brand" />
            Mostrar en el carrusel de portada
          </label>
        </div>
      </section>

      <section className="surface-card p-5 sm:p-7">
        <h2 className="mb-4 font-display text-2xl font-bold">Fotografías</h2>
        <ProductImagesField
          images={images}
          onChange={setImages}
          onUploaded={(url) => uploadedThisSession.current.add(url)}
          onRemove={(url) => {
            if (uploadedThisSession.current.has(url)) {
              uploadedThisSession.current.delete(url);
              void discardUploadedImageAction(url);
            }
          }}
          error={prefixedErr('images')}
        />
      </section>

      <section className="surface-card space-y-4 p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Especificaciones técnicas</h2>
          <p className="mt-1 text-sm text-steel-dark">Ej.: Medidas, Capacidad, Ruedas, Base, Acabado. Se muestran como tabla en la ficha.</p>
        </div>

        {specs.length > 0 && (
          <ul className="space-y-3">
            {specs.map((row, index) => (
              <li key={row.id} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto] sm:items-start">
                <div>
                  <label htmlFor={`spec-key-${row.id}`} className="sr-only">
                    Nombre de la especificación {index + 1}
                  </label>
                  <input
                    id={`spec-key-${row.id}`}
                    value={row.a}
                    maxLength={60}
                    placeholder="Nombre (ej. Medidas)"
                    onChange={(e) => setSpecs((prev) => prev.map((item) => (item.id === row.id ? { ...item, a: e.target.value } : item)))}
                    aria-invalid={Boolean(err(`specs.${index}.key`))}
                    className="field-input"
                  />
                  {err(`specs.${index}.key`) && <p role="alert" className="field-error">{err(`specs.${index}.key`)}</p>}
                </div>
                <div>
                  <label htmlFor={`spec-value-${row.id}`} className="sr-only">
                    Valor de la especificación {index + 1}
                  </label>
                  <input
                    id={`spec-value-${row.id}`}
                    value={row.b}
                    maxLength={200}
                    placeholder="Valor (ej. 60 x 60 x 120 cm)"
                    onChange={(e) => setSpecs((prev) => prev.map((item) => (item.id === row.id ? { ...item, b: e.target.value } : item)))}
                    aria-invalid={Boolean(err(`specs.${index}.value`))}
                    className="field-input"
                  />
                  {err(`specs.${index}.value`) && <p role="alert" className="field-error">{err(`specs.${index}.value`)}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setSpecs((prev) => prev.filter((item) => item.id !== row.id))}
                  aria-label={`Quitar especificación ${index + 1}`}
                  className="rounded-lg p-2.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {err('specs') && <p role="alert" className="field-error">{err('specs')}</p>}

        <button
          type="button"
          onClick={() => setSpecs((prev) => [...prev, { id: nextId('spec'), a: '', b: '' }])}
          disabled={specs.length >= 30}
          className="btn-outline btn-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar especificación
        </button>
      </section>

      <section className="surface-card space-y-4 p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Características destacadas</h2>
          <p className="mt-1 text-sm text-steel-dark">Frases cortas con check en la ficha del producto (máx. 20).</p>
        </div>

        {features.length > 0 && (
          <ul className="space-y-3">
            {features.map((row, index) => (
              <li key={row.id} className="flex items-start gap-2">
                <div className="flex-1">
                  <label htmlFor={`feature-${row.id}`} className="sr-only">
                    Característica {index + 1}
                  </label>
                  <input
                    id={`feature-${row.id}`}
                    value={row.a}
                    maxLength={200}
                    onChange={(e) => setFeatures((prev) => prev.map((item) => (item.id === row.id ? { ...item, a: e.target.value } : item)))}
                    aria-invalid={Boolean(err(`features.${index}`))}
                    className="field-input"
                  />
                  {err(`features.${index}`) && <p role="alert" className="field-error">{err(`features.${index}`)}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setFeatures((prev) => prev.filter((item) => item.id !== row.id))}
                  aria-label={`Quitar característica ${index + 1}`}
                  className="rounded-lg p-2.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {err('features') && <p role="alert" className="field-error">{err('features')}</p>}

        <button
          type="button"
          onClick={() => setFeatures((prev) => [...prev, { id: nextId('feat'), a: '', b: '' }])}
          disabled={features.length >= 20}
          className="btn-outline btn-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar característica
        </button>
      </section>

      <ResultBanner result={result} />

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-3 border-t border-steel-light/70 bg-clinical/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:rounded-xl sm:border sm:px-6">
        <Link href="/admin/productos" className="btn-outline">
          Cancelar
        </Link>
        <button type="submit" disabled={isPending || categories.length === 0} className="btn-primary">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          {product ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  );
}
