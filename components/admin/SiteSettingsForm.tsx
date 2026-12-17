'use client';

import { useState, useTransition, type ReactNode } from 'react';
import { Loader2, Save } from 'lucide-react';
import { saveSiteSettingsAction } from '@/actions/settings';
import { HomePageContentEditor } from '@/components/admin/HomePageContentEditor';
import { ResultBanner } from '@/components/admin/ResultBanner';
import type { ActionResult } from '@/lib/admin/types';
import type { SiteSettingsRow } from '@/types/database';

type TextSettingKey =
  | 'company_name'
  | 'slogan'
  | 'phone'
  | 'whatsapp_number'
  | 'contact_email'
  | 'address'
  | 'hero_title'
  | 'hero_subtitle';

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[13px] text-steel">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

export function SiteSettingsForm({ settings }: { settings: SiteSettingsRow }) {
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState({
    company_name: settings.company_name,
    slogan: settings.slogan ?? '',
    phone: settings.phone ?? '',
    whatsapp_number: settings.whatsapp_number ?? '',
    contact_email: settings.contact_email ?? '',
    address: settings.address ?? '',
    hero_title: settings.hero_title ?? '',
    hero_subtitle: settings.hero_subtitle ?? '',
    home_content: settings.home_content,
    show_prices: settings.show_prices,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActionResult | null>(null);

  const set = (name: TextSettingKey) => (event: { target: { value: string } }) =>
    setValues((previous) => ({ ...previous, [name]: event.target.value }));

  const submit = () => {
    setResult(null);
    setErrors({});
    startTransition(async () => {
      try {
        const response = await saveSiteSettingsAction(values);
        setResult(response);
        if (!response.ok && response.fieldErrors) setErrors(response.fieldErrors);
      } catch {
        setResult({ ok: false, message: 'No pudimos guardar. Revise su conexión e intente nuevamente.' });
      }
    });
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="space-y-8"
    >
      <section className="surface-card space-y-5 p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold">Datos de la empresa</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="set-company_name" label="Nombre comercial *" error={errors.company_name}>
            <input id="set-company_name" value={values.company_name} maxLength={160} onChange={set('company_name')} aria-invalid={Boolean(errors.company_name)} className="field-input" />
          </Field>
          <Field id="set-slogan" label="Eslogan" error={errors.slogan}>
            <input id="set-slogan" value={values.slogan} maxLength={200} onChange={set('slogan')} className="field-input" />
          </Field>
          <Field id="set-phone" label="Teléfono" error={errors.phone} hint="Ej. +56 2 2345 6789">
            <input id="set-phone" type="tel" value={values.phone} maxLength={30} onChange={set('phone')} aria-invalid={Boolean(errors.phone)} className="field-input" />
          </Field>
          <Field id="set-whatsapp_number" label="WhatsApp Business" error={errors.whatsapp_number} hint="Con código de país y solo dígitos. Ej. 56912345678">
            <input id="set-whatsapp_number" inputMode="numeric" value={values.whatsapp_number} maxLength={20} onChange={set('whatsapp_number')} aria-invalid={Boolean(errors.whatsapp_number)} className="field-input" />
          </Field>
          <Field id="set-contact_email" label="Correo de contacto" error={errors.contact_email}>
            <input id="set-contact_email" type="email" value={values.contact_email} maxLength={254} onChange={set('contact_email')} aria-invalid={Boolean(errors.contact_email)} className="field-input" />
          </Field>
          <Field id="set-address" label="Dirección" error={errors.address} hint="Si lo deja vacío, el sitio muestra “Providencia, Santiago, Chile”.">
            <input id="set-address" value={values.address} maxLength={300} onChange={set('address')} className="field-input" />
          </Field>
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold">Portada del sitio (Hero)</h2>
        <Field id="set-hero_title" label="Título principal" error={errors.hero_title}>
          <input id="set-hero_title" value={values.hero_title} maxLength={160} onChange={set('hero_title')} className="field-input" />
        </Field>
        <Field id="set-hero_subtitle" label="Subtítulo" error={errors.hero_subtitle} hint={`${values.hero_subtitle.length}/400 caracteres`}>
          <textarea id="set-hero_subtitle" rows={3} value={values.hero_subtitle} maxLength={400} onChange={set('hero_subtitle')} className="field-input resize-y" />
        </Field>
      </section>

      <section className="surface-card p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold">Catálogo</h2>
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={values.show_prices}
            onChange={(event) => setValues((previous) => ({ ...previous, show_prices: event.target.checked }))}
            className="mt-0.5 h-4 w-4 rounded border-steel-light text-brand"
          />
          <span>
            <span className="font-semibold">Mostrar precios referenciales en el sitio público</span>
            <span className="block text-steel-dark">Solo se muestran en productos que tengan un precio cargado.</span>
          </span>
        </label>
      </section>

      <HomePageContentEditor
        content={values.home_content}
        errors={errors}
        onChange={(home_content) => setValues((previous) => ({ ...previous, home_content }))}
      />

      <ResultBanner result={result} />

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          Guardar configuración
        </button>
      </div>
    </form>
  );
}
