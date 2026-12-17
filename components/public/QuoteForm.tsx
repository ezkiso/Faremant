'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition, type ChangeEvent, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, PackageOpen, Send, Trash2 } from 'lucide-react';
import { submitQuoteAction } from '@/actions/quotes';
import { ProductImage } from '@/components/public/ProductImage';
import { QuantityStepper } from '@/components/public/QuantityStepper';
import { useQuoteCart, type QuoteCartItem } from '@/context/QuoteCartContext';
import { buildWhatsAppUrl } from '@/lib/utils';
import {
  QUOTE_LIMITS,
  formatRut,
  submitQuoteSchema,
  type QuoteFieldErrors,
  type QuoteFieldName,
  type QuoteFormValues,
} from '@/lib/validations/quote';

type FormState = Required<QuoteFormValues>;

const EMPTY_FORM: FormState = {
  contact_name: '',
  institution_name: '',
  rut_empresa: '',
  email: '',
  phone: '',
  message: '',
};

const FIELD_ORDER: QuoteFieldName[] = [
  'contact_name',
  'institution_name',
  'rut_empresa',
  'email',
  'phone',
  'message',
];

type Confirmation = {
  quoteNumber: string;
  email: string;
  lines: Array<{ name: string; quantity: number }>;
};

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
};

function Field({ id, label, error, hint, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-brand"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-steel">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

type QuoteFormProps = {
  whatsappNumber: string | null;
};

export function QuoteForm({ whatsappNumber }: QuoteFormProps) {
  const { items, isHydrated, updateQuantity, updateNotes, removeItem, clear, totalUnits } = useQuoteCart();
  const [values, setValues] = useState<FormState>(EMPTY_FORM);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<QuoteFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [isPending, startTransition] = useTransition();
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const hasItems = items.length > 0;

  const handleChange =
    (name: QuoteFieldName) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((previous) => ({ ...previous, [name]: value }));
      setErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    };

  const focusFirstError = (fieldErrors: QuoteFieldErrors) => {
    const target = FIELD_ORDER.find((name) => fieldErrors[name]);
    if (target) document.getElementById(`quote-${target}`)?.focus();
  };

  const handleSubmit = () => {
    setServerError(null);

    const payload = {
      ...values,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        notes: item.notes,
      })),
      website: honeypot,
      startedAt: startedAt.current,
    };

    const parsed = submitQuoteSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: QuoteFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '') as QuoteFieldName | 'items';
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      if (fieldErrors.items) setServerError(fieldErrors.items);
      focusFirstError(fieldErrors);
      return;
    }

    setErrors({});
    const submittedLines = items.map((item: QuoteCartItem) => ({ name: item.name, quantity: item.quantity }));
    const submittedEmail = parsed.data.email;

    startTransition(async () => {
      try {
        const result = await submitQuoteAction(payload);
        if (result.ok) {
          clear();
          setValues(EMPTY_FORM);
          setConfirmation({ quoteNumber: result.quoteNumber, email: submittedEmail, lines: submittedLines });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        setServerError(result.message);
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
          focusFirstError(result.fieldErrors);
        }
      } catch {
        setServerError('No pudimos enviar su solicitud. Revise su conexión e intente nuevamente.');
      }
    });
  };

  // ---------------------------------------------------------------------------
  // Pantalla de confirmación
  // ---------------------------------------------------------------------------
  if (confirmation) {
    const whatsappUrl = buildWhatsAppUrl(
      whatsappNumber,
      `Hola FAREMANT SPA, acabo de enviar la solicitud de cotización ${confirmation.quoteNumber}. Quedo atento a su respuesta.`,
    );

    return (
      <div className="mx-auto max-w-2xl" role="status" aria-live="polite">
        <div className="surface-card overflow-hidden">
          <div className="bg-navy-gradient px-6 py-10 text-center text-white sm:px-10">
            <CheckCircle2 className="mx-auto h-14 w-14 text-white" aria-hidden="true" />
            <h2 className="mt-4 font-display text-4xl font-bold text-white">Solicitud recibida</h2>
            <p className="mt-2 text-slate-200">Su número de seguimiento es</p>
            <p className="mt-2 inline-block rounded-lg bg-white px-5 py-2 font-mono text-2xl font-bold tracking-wide text-navy">
              {confirmation.quoteNumber}
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-10">
            <p className="text-steel-dark">
              Registramos su requerimiento. Nuestro equipo lo revisará y se comunicará con usted al correo{' '}
              <strong className="text-navy">{confirmation.email}</strong> o al teléfono que indicó. Guarde el número
              de seguimiento para cualquier consulta.
            </p>

            {confirmation.lines.length > 0 ? (
              <div>
                <h3 className="font-display text-xl font-bold">Equipos solicitados</h3>
                <ul className="mt-3 divide-y divide-steel-light/60 rounded-xl border border-steel-light/70">
                  {confirmation.lines.map((line) => (
                    <li key={line.name} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                      <span className="font-medium">{line.name}</span>
                      <span className="shrink-0 text-steel-dark">x {line.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-xl bg-clinical p-4 text-sm text-steel-dark">
                Envió una consulta sobre equipamiento clínico. Revisaremos sus antecedentes y nos contactaremos para
                responderle.
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/catalogo" className="btn-primary btn-lg flex-1">
                Volver al catálogo
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp btn-lg flex-1"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Avisar por WhatsApp
                </a>
              )}
            </div>
            <Link href="/" className="block text-center text-sm font-semibold text-brand hover:underline">
              Ir al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Formulario
  // ---------------------------------------------------------------------------
  const describedBy = (name: QuoteFieldName, hasHint = false) =>
    errors[name] ? `quote-${name}-error` : hasHint ? `quote-${name}-hint` : undefined;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start"
    >
      {/* Resumen de equipos */}
      <section aria-labelledby="quote-items-title" className="surface-card p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="quote-items-title" className="font-display text-3xl font-bold">
              Equipos a cotizar
            </h2>
            {isHydrated && hasItems && (
              <p className="mt-1 text-sm text-steel-dark">
                {items.length} {items.length === 1 ? 'producto' : 'productos'}, {totalUnits}{' '}
                {totalUnits === 1 ? 'unidad' : 'unidades'} en total
              </p>
            )}
          </div>
          {isHydrated && hasItems && (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Vaciar listado
            </button>
          )}
        </div>

        {!isHydrated ? (
          <div className="mt-6 space-y-3" aria-hidden="true">
            <div className="h-24 animate-pulse rounded-xl bg-clinical" />
            <div className="h-24 animate-pulse rounded-xl bg-clinical" />
          </div>
        ) : hasItems ? (
          <ul className="mt-6 divide-y divide-steel-light/60">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-4 py-5">
                <div className="steel-stage relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-steel-light/70">
                  <ProductImage src={item.image} alt={item.name} sizes="96px" className="p-1.5" />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/catalogo/${item.slug}`} className="font-display text-xl font-bold leading-tight hover:text-brand">
                        {item.name}
                      </Link>
                      <p className="text-xs text-steel">SKU {item.sku}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Quitar ${item.name} del listado`}
                      className="shrink-0 rounded-md p-2 text-steel hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <QuantityStepper
                    value={item.quantity}
                    label={item.name}
                    onChange={(value) => updateQuantity(item.productId, value)}
                  />
                  <div>
                    <label htmlFor={`notes-${item.productId}`} className="sr-only">
                      Notas para {item.name}
                    </label>
                    <textarea
                      id={`notes-${item.productId}`}
                      rows={2}
                      maxLength={QUOTE_LIMITS.maxItemNotes}
                      value={item.notes}
                      onChange={(event) => updateNotes(item.productId, event.target.value)}
                      placeholder="Notas para este equipo (medidas, color de ruedas, accesorios…)"
                      className="field-input resize-y"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-steel-light bg-clinical p-8 text-center">
            <PackageOpen className="mx-auto h-10 w-10 text-steel" aria-hidden="true" />
            <h3 className="mt-3 font-display text-2xl font-bold">Su listado está vacío</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-steel-dark">
              Agregue equipos desde el catálogo o déjenos una consulta sobre equipamiento clínico.
            </p>
            <Link href="/catalogo" className="btn-outline mt-5">
              Ver catálogo clínico
            </Link>
          </div>
        )}
        {errors.items && (
          <p role="alert" className="field-error">
            {errors.items}
          </p>
        )}
      </section>

      {/* Datos de contacto */}
      <section aria-labelledby="quote-contact-title" className="surface-card space-y-5 p-5 sm:p-7 lg:sticky lg:top-28">
        <h2 id="quote-contact-title" className="font-display text-3xl font-bold">
          Datos de contacto
        </h2>

        {/* Campo trampa anti-spam: oculto para personas, visible para bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="quote-website">No complete este campo</label>
          <input
            id="quote-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <Field id="quote-contact_name" label="Nombre de contacto" required error={errors.contact_name}>
          <input
            id="quote-contact_name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={values.contact_name}
            onChange={handleChange('contact_name')}
            aria-invalid={Boolean(errors.contact_name)}
            aria-describedby={describedBy('contact_name')}
            className="field-input"
          />
        </Field>

        <Field id="quote-institution_name" label="Institución, clínica, hospital o empresa" required error={errors.institution_name}>
          <input
            id="quote-institution_name"
            type="text"
            autoComplete="organization"
            maxLength={160}
            value={values.institution_name}
            onChange={handleChange('institution_name')}
            aria-invalid={Boolean(errors.institution_name)}
            aria-describedby={describedBy('institution_name')}
            className="field-input"
          />
        </Field>

        <Field id="quote-rut_empresa" label="RUT de la empresa" required error={errors.rut_empresa} hint="Ej. 12.345.678-5">
          <input
            id="quote-rut_empresa"
            type="text"
            inputMode="text"
            autoComplete="off"
            maxLength={12}
            value={values.rut_empresa}
            onChange={handleChange('rut_empresa')}
            onBlur={() => setValues((previous) => ({ ...previous, rut_empresa: formatRut(previous.rut_empresa) }))}
            aria-invalid={Boolean(errors.rut_empresa)}
            aria-describedby={describedBy('rut_empresa', true)}
            className="field-input"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Field id="quote-email" label="Correo corporativo" required error={errors.email}>
            <input
              id="quote-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={values.email}
              onChange={handleChange('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy('email')}
              className="field-input"
            />
          </Field>

          <Field id="quote-phone" label="Teléfono" required error={errors.phone} hint="Ej. +56 9 1234 5678">
            <input
              id="quote-phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              value={values.phone}
              onChange={handleChange('phone')}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={describedBy('phone', true)}
              className="field-input"
            />
          </Field>
        </div>

        <Field
          id="quote-message"
          label={hasItems ? 'Mensaje o requerimiento (opcional)' : 'Escriba su consulta'}
          required={!hasItems}
          error={errors.message}
          hint={hasItems ? undefined : 'Cuéntenos qué equipo o información necesita.'}
        >
          <textarea
            id="quote-message"
            rows={5}
            maxLength={QUOTE_LIMITS.maxMessage}
            value={values.message}
            onChange={handleChange('message')}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describedBy('message', !hasItems)}
            className="field-input resize-y"
          />
        </Field>

        {serverError && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>{serverError}</p>
          </div>
        )}

        <button type="submit" disabled={isPending || !isHydrated} className="btn-primary btn-lg w-full">
          {isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Enviando solicitud…
            </>
          ) : (
            <>
              <Send className="h-5 w-5" aria-hidden="true" />
              Enviar solicitud de cotización
            </>
          )}
        </button>
        <p className="text-center text-xs text-steel">
          Usaremos estos datos solo para responder a su solicitud. Los campos con * son obligatorios.
        </p>
      </section>
    </form>
  );
}
