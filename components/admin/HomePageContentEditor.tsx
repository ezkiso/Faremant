'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-react';
import { uploadHomeImageAction } from '@/actions/home-content';
import { isProductImageUrl } from '@/lib/storage';
import { validateImageMeta } from '@/lib/validations/image-upload';
import type { HomeCarouselSlide, HomePageContent, HomePillar, HomePillarIcon } from '@/types/database';

type HomePageContentEditorProps = {
  content: HomePageContent;
  errors: Record<string, string>;
  onChange: (content: HomePageContent) => void;
};

const PILLAR_ICON_OPTIONS: Array<{ value: HomePillarIcon; label: string }> = [
  { value: 'shield', label: 'Escudo' },
  { value: 'cog', label: 'Engranaje' },
  { value: 'wrench', label: 'Herramienta' },
];

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function canPreviewImage(src: string): boolean {
  return (src.startsWith('/') && !src.startsWith('//')) || isProductImageUrl(src);
}

export function HomePageContentEditor({ content, errors, onChange }: HomePageContentEditorProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const update = <K extends keyof HomePageContent>(key: K, value: HomePageContent[K]) => {
    onChange({ ...content, [key]: value });
  };

  const updateSlide = (id: string, patch: Partial<HomeCarouselSlide>) => {
    update(
      'catalog_slides',
      content.catalog_slides.map((slide) => (slide.id === id ? { ...slide, ...patch } : slide)),
    );
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= content.catalog_slides.length) return;
    const slides = [...content.catalog_slides];
    [slides[index], slides[target]] = [slides[target], slides[index]];
    update('catalog_slides', slides);
  };

  const uploadSlideImage = async (slideId: string, file: File) => {
    setUploadMessage(null);
    const metaError = validateImageMeta({ size: file.size, type: file.type, name: file.name });
    if (metaError) {
      setUploadMessage(metaError);
      return;
    }

    const formData = new FormData();
    formData.set('file', file);
    setUploadingId(slideId);

    try {
      const result = await uploadHomeImageAction(formData);
      if (!result.ok) {
        setUploadMessage(result.message);
        return;
      }
      updateSlide(slideId, { src: result.url });
    } catch {
      setUploadMessage(`No pudimos subir “${file.name}”. Revise su conexión e intente nuevamente.`);
    } finally {
      setUploadingId(null);
    }
  };

  const addSlide = () => {
    if (content.catalog_slides.length >= 20) return;
    update('catalog_slides', [
      ...content.catalog_slides,
      { id: `slide-${crypto.randomUUID()}`, src: '', alt: '', label: '' },
    ]);
  };

  const addPillar = () => {
    if (content.pillars.length >= 6) return;
    update('pillars', [
      ...content.pillars,
      { id: `pillar-${crypto.randomUUID()}`, icon: 'shield', title: '', text: '' },
    ]);
  };

  const updatePillar = (id: string, patch: Partial<HomePillar>) => {
    update('pillars', content.pillars.map((pillar) => (pillar.id === id ? { ...pillar, ...patch } : pillar)));
  };

  const movePillar = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= content.pillars.length) return;
    const pillars = [...content.pillars];
    [pillars[index], pillars[target]] = [pillars[target], pillars[index]];
    update('pillars', pillars);
  };

  const fieldError = (key: string) => errors[`home_content.${key}`];

  return (
    <div className="space-y-8">
      <section className="surface-card space-y-5 p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Botones de la portada</h2>
          <p className="mt-1 text-sm text-steel-dark">Los destinos siguen siendo el catálogo y el formulario de cotización.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="home-hero-primary-label" label="Botón principal" error={fieldError('hero_primary_label')}>
            <input
              id="home-hero-primary-label"
              value={content.hero_primary_label}
              maxLength={60}
              onChange={(event) => update('hero_primary_label', event.target.value)}
              className="field-input"
            />
          </Field>
          <Field id="home-hero-secondary-label" label="Botón secundario" error={fieldError('hero_secondary_label')}>
            <input
              id="home-hero-secondary-label"
              value={content.hero_secondary_label}
              maxLength={60}
              onChange={(event) => update('hero_secondary_label', event.target.value)}
              className="field-input"
            />
          </Field>
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">Carrusel del catálogo</h2>
            <p className="mt-1 text-sm text-steel-dark">Suba imágenes, edite sus textos y cambie el orden de aparición.</p>
          </div>
          <button
            type="button"
            onClick={addSlide}
            disabled={content.catalog_slides.length >= 20}
            className="btn-outline btn-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Agregar imagen
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="home-carousel-eyebrow" label="Etiqueta" error={fieldError('carousel_eyebrow')}>
            <input
              id="home-carousel-eyebrow"
              value={content.carousel_eyebrow}
              maxLength={40}
              onChange={(event) => update('carousel_eyebrow', event.target.value)}
              className="field-input"
            />
          </Field>
          <Field id="home-catalog-button-label" label="Botón bajo el carrusel" error={fieldError('catalog_button_label')}>
            <input
              id="home-catalog-button-label"
              value={content.catalog_button_label}
              maxLength={60}
              onChange={(event) => update('catalog_button_label', event.target.value)}
              className="field-input"
            />
          </Field>
        </div>
        {fieldError('catalog_slides') && <p role="alert" className="field-error">{fieldError('catalog_slides')}</p>}
        {uploadMessage && <p role="alert" className="field-error">{uploadMessage}</p>}

        <ol className="space-y-4">
          {content.catalog_slides.map((slide, index) => {
            const prefix = `catalog_slides.${index}`;
            const isPreviewable = canPreviewImage(slide.src);

            return (
              <li key={slide.id} className="rounded-xl border border-steel-light/70 p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="font-semibold">Imagen {index + 1}</p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveSlide(index, -1)}
                      aria-label={`Subir imagen ${index + 1}`}
                      className="rounded-lg p-2 text-navy hover:bg-clinical disabled:text-steel-light"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === content.catalog_slides.length - 1}
                      onClick={() => moveSlide(index, 1)}
                      aria-label={`Bajar imagen ${index + 1}`}
                      className="rounded-lg p-2 text-navy hover:bg-clinical disabled:text-steel-light"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => update('catalog_slides', content.catalog_slides.filter((item) => item.id !== slide.id))}
                      aria-label={`Eliminar imagen ${index + 1}`}
                      className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                  <div>
                    {isPreviewable ? (
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-clinical">
                        <Image src={slide.src} alt={slide.alt} fill sizes="180px" className="object-contain p-2" />
                      </div>
                    ) : (
                      <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-steel-light bg-clinical text-sm text-steel">
                        Suba una imagen
                      </div>
                    )}
                    <label className="btn-outline btn-sm mt-2 w-full cursor-pointer">
                      {uploadingId === slide.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      )}
                      {uploadingId === slide.id ? 'Subiendo…' : 'Subir imagen'}
                      <input
                        type="file"
                        accept="image/webp,image/png,image/jpeg"
                        disabled={uploadingId !== null}
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = '';
                          if (file) void uploadSlideImage(slide.id, file);
                        }}
                      />
                    </label>
                  </div>

                  <div className="space-y-4">
                    <Field id={`home-slide-src-${slide.id}`} label="Ruta de imagen" error={fieldError(`${prefix}.src`)}>
                      <input
                        id={`home-slide-src-${slide.id}`}
                        value={slide.src}
                        maxLength={2048}
                        onChange={(event) => updateSlide(slide.id, { src: event.target.value })}
                        placeholder="/instagram/imagen.jpg"
                        className="field-input"
                      />
                    </Field>
                    <Field id={`home-slide-label-${slide.id}`} label="Nombre mostrado" error={fieldError(`${prefix}.label`)}>
                      <input
                        id={`home-slide-label-${slide.id}`}
                        value={slide.label}
                        maxLength={120}
                        onChange={(event) => updateSlide(slide.id, { label: event.target.value })}
                        className="field-input"
                      />
                    </Field>
                    <Field id={`home-slide-alt-${slide.id}`} label="Descripción accesible" error={fieldError(`${prefix}.alt`)}>
                      <input
                        id={`home-slide-alt-${slide.id}`}
                        value={slide.alt}
                        maxLength={240}
                        onChange={(event) => updateSlide(slide.id, { alt: event.target.value })}
                        className="field-input"
                      />
                    </Field>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Propuesta de valor</h2>
          <p className="mt-1 text-sm text-steel-dark">Edite el título, descripción y características que aparecen en la portada.</p>
        </div>
        <Field id="home-about-title" label="Título" error={fieldError('about_title')}>
          <input
            id="home-about-title"
            value={content.about_title}
            maxLength={160}
            onChange={(event) => update('about_title', event.target.value)}
            className="field-input"
          />
        </Field>
        <Field id="home-about-description" label="Descripción" error={fieldError('about_description')}>
          <textarea
            id="home-about-description"
            rows={3}
            value={content.about_description}
            maxLength={700}
            onChange={(event) => update('about_description', event.target.value)}
            className="field-input resize-y"
          />
        </Field>
        {fieldError('pillars') && <p role="alert" className="field-error">{fieldError('pillars')}</p>}
        <div className="space-y-4">
          {content.pillars.map((pillar, index) => {
            const prefix = `pillars.${index}`;
            return (
              <div key={pillar.id} className="rounded-xl border border-steel-light/70 p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="font-semibold">Característica {index + 1}</p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => movePillar(index, -1)}
                      aria-label={`Subir característica ${index + 1}`}
                      className="rounded-lg p-2 text-navy hover:bg-clinical disabled:text-steel-light"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === content.pillars.length - 1}
                      onClick={() => movePillar(index, 1)}
                      aria-label={`Bajar característica ${index + 1}`}
                      className="rounded-lg p-2 text-navy hover:bg-clinical disabled:text-steel-light"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => update('pillars', content.pillars.filter((item) => item.id !== pillar.id))}
                      aria-label={`Eliminar característica ${index + 1}`}
                      className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id={`home-pillar-icon-${pillar.id}`} label="Icono" error={fieldError(`${prefix}.icon`)}>
                    <select
                      id={`home-pillar-icon-${pillar.id}`}
                      value={pillar.icon}
                      onChange={(event) => {
                        const icon = PILLAR_ICON_OPTIONS.find((option) => option.value === event.target.value)?.value;
                        if (icon) updatePillar(pillar.id, { icon });
                      }}
                      className="field-input"
                    >
                      {PILLAR_ICON_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id={`home-pillar-title-${pillar.id}`} label="Título" error={fieldError(`${prefix}.title`)}>
                    <input
                      id={`home-pillar-title-${pillar.id}`}
                      value={pillar.title}
                      maxLength={160}
                      onChange={(event) => updatePillar(pillar.id, { title: event.target.value })}
                      className="field-input"
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field id={`home-pillar-text-${pillar.id}`} label="Descripción" error={fieldError(`${prefix}.text`)}>
                      <textarea
                        id={`home-pillar-text-${pillar.id}`}
                        rows={2}
                        value={pillar.text}
                        maxLength={500}
                        onChange={(event) => updatePillar(pillar.id, { text: event.target.value })}
                        className="field-input resize-y"
                      />
                    </Field>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button type="button" onClick={addPillar} disabled={content.pillars.length >= 6} className="btn-outline btn-sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar característica
        </button>
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Sección de productos destacados</h2>
          <p className="mt-1 text-sm text-steel-dark">La selección de productos se sigue controlando desde cada producto.</p>
        </div>
        <Field id="home-featured-title" label="Título" error={fieldError('featured_title')}>
          <input
            id="home-featured-title"
            value={content.featured_title}
            maxLength={120}
            onChange={(event) => update('featured_title', event.target.value)}
            className="field-input"
          />
        </Field>
        <Field id="home-featured-description" label="Descripción" error={fieldError('featured_description')}>
          <textarea
            id="home-featured-description"
            rows={2}
            value={content.featured_description}
            maxLength={400}
            onChange={(event) => update('featured_description', event.target.value)}
            className="field-input resize-y"
          />
        </Field>
        <Field id="home-featured-catalog-label" label="Enlace a todo el catálogo" error={fieldError('featured_catalog_label')}>
          <input
            id="home-featured-catalog-label"
            value={content.featured_catalog_label}
            maxLength={60}
            onChange={(event) => update('featured_catalog_label', event.target.value)}
            className="field-input"
          />
        </Field>
        <div className="rounded-xl border border-steel-light/70 p-4">
          <h3 className="font-semibold">Mensaje cuando no hay productos destacados</h3>
          <div className="mt-4 space-y-4">
            <Field id="home-empty-featured-title" label="Título" error={fieldError('empty_featured_title')}>
              <input
                id="home-empty-featured-title"
                value={content.empty_featured_title}
                maxLength={120}
                onChange={(event) => update('empty_featured_title', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field id="home-empty-featured-description" label="Descripción" error={fieldError('empty_featured_description')}>
              <textarea
                id="home-empty-featured-description"
                rows={2}
                value={content.empty_featured_description}
                maxLength={400}
                onChange={(event) => update('empty_featured_description', event.target.value)}
                className="field-input resize-y"
              />
            </Field>
            <Field id="home-empty-featured-cta" label="Botón" error={fieldError('empty_featured_cta_label')}>
              <input
                id="home-empty-featured-cta"
                value={content.empty_featured_cta_label}
                maxLength={60}
                onChange={(event) => update('empty_featured_cta_label', event.target.value)}
                className="field-input"
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold">Llamada a la acción</h2>
        <Field id="home-cta-title" label="Título" error={fieldError('cta_title')}>
          <input
            id="home-cta-title"
            value={content.cta_title}
            maxLength={160}
            onChange={(event) => update('cta_title', event.target.value)}
            className="field-input"
          />
        </Field>
        <Field id="home-cta-description" label="Descripción" error={fieldError('cta_description')}>
          <textarea
            id="home-cta-description"
            rows={2}
            value={content.cta_description}
            maxLength={400}
            onChange={(event) => update('cta_description', event.target.value)}
            className="field-input resize-y"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="home-cta-primary-label" label="Botón de cotización" error={fieldError('cta_primary_label')}>
            <input
              id="home-cta-primary-label"
              value={content.cta_primary_label}
              maxLength={60}
              onChange={(event) => update('cta_primary_label', event.target.value)}
              className="field-input"
            />
          </Field>
          <Field id="home-cta-secondary-label" label="Botón de catálogo" error={fieldError('cta_secondary_label')}>
            <input
              id="home-cta-secondary-label"
              value={content.cta_secondary_label}
              maxLength={60}
              onChange={(event) => update('cta_secondary_label', event.target.value)}
              className="field-input"
            />
          </Field>
        </div>
      </section>
    </div>
  );
}
