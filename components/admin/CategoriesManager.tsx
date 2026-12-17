'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { deleteCategoryAction, saveCategoryAction, setCategoryActiveAction } from '@/actions/categories';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { ResultBanner } from '@/components/admin/ResultBanner';
import { ActiveBadge } from '@/components/admin/StatusBadge';
import type { ActionResult } from '@/lib/admin/types';
import { slugify } from '@/lib/utils';
import type { CategoryRow } from '@/types/database';

type CategoryWithCount = CategoryRow & { productCount: number };

type FormState = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  display_order: string;
  is_active: boolean;
};

export function CategoriesManager({ categories }: { categories: CategoryWithCount[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextOrder = categories.reduce((max, item) => Math.max(max, item.display_order), 0) + 1;

  const emptyForm = (): FormState => ({ name: '', slug: '', description: '', display_order: String(nextOrder), is_active: true });
  const [form, setForm] = useState<FormState>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActionResult | null>(null);

  const editing = Boolean(form.id);

  const startEdit = (category: CategoryWithCount) => {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      display_order: String(category.display_order),
      is_active: category.is_active,
    });
    setSlugTouched(true);
    setErrors({});
    setResult(null);
    document.getElementById('category-name')?.focus();
  };

  const reset = () => {
    setForm(emptyForm());
    setSlugTouched(false);
    setErrors({});
  };

  const submit = () => {
    setResult(null);
    setErrors({});
    startTransition(async () => {
      const response = await saveCategoryAction({
        id: form.id,
        name: form.name,
        slug: form.slug,
        description: form.description,
        display_order: form.display_order.trim() === '' ? Number.NaN : Number(form.display_order),
        is_active: form.is_active,
      });
      setResult(response);
      if (response.ok) {
        reset();
        router.refresh();
      } else if (response.fieldErrors) {
        setErrors(response.fieldErrors);
      }
    });
  };

  const move = (index: number, direction: -1 | 1) => {
    const current = categories[index];
    const neighbor = categories[index + direction];
    if (!current || !neighbor) return;

    let currentOrder = neighbor.display_order;
    const neighborOrder = current.display_order;
    if (currentOrder === neighborOrder) currentOrder = Math.max(0, neighbor.display_order + direction);

    setResult(null);
    startTransition(async () => {
      const [first, second] = await Promise.all([
        saveCategoryAction({ id: current.id, name: current.name, slug: current.slug, description: current.description, display_order: currentOrder, is_active: current.is_active }),
        saveCategoryAction({ id: neighbor.id, name: neighbor.name, slug: neighbor.slug, description: neighbor.description, display_order: neighborOrder, is_active: neighbor.is_active }),
      ]);
      if (!first.ok) setResult(first);
      else if (!second.ok) setResult(second);
      router.refresh();
    });
  };

  const toggleActive = (category: CategoryWithCount) => {
    setResult(null);
    startTransition(async () => {
      const response = await setCategoryActiveAction(category.id, !category.is_active);
      if (!response.ok) setResult(response);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <section aria-labelledby="categories-list-title" className="surface-card overflow-hidden">
        <h2 id="categories-list-title" className="border-b border-steel-light/70 px-5 py-4 font-display text-2xl font-bold">
          Categorías clínicas
        </h2>

        {categories.length === 0 ? (
          <p className="p-8 text-center text-sm text-steel-dark">Aún no hay categorías. Cree la primera con el formulario.</p>
        ) : (
          <ul className="divide-y divide-steel-light/60">
            {categories.map((category, index) => (
              <li key={category.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    disabled={isPending || index === 0}
                    onClick={() => move(index, -1)}
                    aria-label={`Subir ${category.name}`}
                    className="rounded p-1 text-navy hover:bg-clinical disabled:text-steel-light"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || index === categories.length - 1}
                    onClick={() => move(index, 1)}
                    aria-label={`Bajar ${category.name}`}
                    className="rounded p-1 text-navy hover:bg-clinical disabled:text-steel-light"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{category.name}</p>
                  <p className="text-xs text-steel">
                    /{category.slug} · Orden {category.display_order} · {category.productCount}{' '}
                    {category.productCount === 1 ? 'producto' : 'productos'}
                  </p>
                  {category.description && <p className="mt-1 line-clamp-2 text-sm text-steel-dark">{category.description}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-1 sm:justify-end">
                  <button type="button" onClick={() => toggleActive(category)} disabled={isPending} aria-label={category.is_active ? `Desactivar ${category.name}` : `Activar ${category.name}`}>
                    <ActiveBadge active={category.is_active} />
                  </button>
                  <button type="button" onClick={() => startEdit(category)} aria-label={`Editar ${category.name}`} className="rounded-lg p-2 text-navy hover:bg-clinical hover:text-brand">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <ConfirmButton
                    ariaLabel={`Eliminar ${category.name}`}
                    confirmText="¿Eliminar categoría?"
                    className="px-2"
                    onConfirm={async () => {
                      const response = await deleteCategoryAction(category.id);
                      setResult(response);
                      router.refresh();
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </ConfirmButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="category-form-title" className="surface-card space-y-4 p-5 lg:sticky lg:top-8">
        <div className="flex items-center justify-between">
          <h2 id="category-form-title" className="font-display text-2xl font-bold">
            {editing ? 'Editar categoría' : 'Nueva categoría'}
          </h2>
          {editing && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-steel-dark hover:text-navy">
              <X className="h-4 w-4" aria-hidden="true" />
              Cancelar
            </button>
          )}
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="category-name" className="field-label">Nombre *</label>
            <input
              id="category-name"
              value={form.name}
              maxLength={120}
              onChange={(e) => {
                const value = e.target.value;
                setForm((prev) => ({ ...prev, name: value, slug: slugTouched ? prev.slug : slugify(value) }));
              }}
              aria-invalid={Boolean(errors.name)}
              className="field-input"
            />
            {errors.name && <p role="alert" className="field-error">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="category-slug" className="field-label">Slug (URL) *</label>
            <input
              id="category-slug"
              value={form.slug}
              maxLength={120}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
              aria-invalid={Boolean(errors.slug)}
              className="field-input"
            />
            {errors.slug && <p role="alert" className="field-error">{errors.slug}</p>}
          </div>

          <div>
            <label htmlFor="category-description" className="field-label">Descripción</label>
            <textarea
              id="category-description"
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="field-input resize-y"
            />
            {errors.description && <p role="alert" className="field-error">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="category-order" className="field-label">Orden de visualización</label>
            <input
              id="category-order"
              inputMode="numeric"
              value={form.display_order}
              onChange={(e) => setForm((prev) => ({ ...prev, display_order: e.target.value.replace(/\D/g, '') }))}
              aria-invalid={Boolean(errors.display_order)}
              className="field-input"
            />
            {errors.display_order && <p role="alert" className="field-error">{errors.display_order}</p>}
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))} className="h-4 w-4 rounded border-steel-light text-brand" />
            Activa (visible en el catálogo)
          </label>

          <ResultBanner result={result} />

          <button type="submit" disabled={isPending} className="btn-primary w-full">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : editing ? <Save className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {editing ? 'Guardar cambios' : 'Crear categoría'}
          </button>
        </form>
      </section>
    </div>
  );
}
