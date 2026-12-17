import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, Mail, MessageCircle, Phone, User } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { QuoteStatusPanel } from '@/components/admin/QuoteStatusPanel';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { createClient } from '@/lib/supabase/server';
import { buildWhatsAppUrl, formatDateTime } from '@/lib/utils';
import type { QuoteWithItems } from '@/types/database';

export const metadata: Metadata = { title: 'Detalle de cotización' };

/** Convierte un teléfono chileno o internacional a dígitos para wa.me; null si no es seguro inferirlo. */
function phoneToWhatsApp(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('56')) return digits;
  if (digits.length === 9 && digits.startsWith('9')) return `56${digits}`;
  if (phone.trim().startsWith('+') && digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}

export default async function AdminQuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.from('quotes').select('*, quote_items(*)').eq('id', id).maybeSingle();
  if (error) console.error('[AdminQuoteDetailPage]', error.message);
  if (!data) notFound();

  const quote = data as unknown as QuoteWithItems;
  const totalUnits = quote.quote_items.reduce((sum, item) => sum + item.quantity, 0);

  const whatsappNumber = phoneToWhatsApp(quote.phone);
  const whatsappUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Hola ${quote.contact_name}, le escribimos de FAREMANT SPA por su solicitud de cotización ${quote.quote_number}.`,
      )
    : null;
  const mailto = `mailto:${quote.email}?subject=${encodeURIComponent(`Cotización ${quote.quote_number} - FAREMANT SPA`)}&body=${encodeURIComponent(`Estimado/a ${quote.contact_name}:\n\nJunto con saludar, le escribimos de FAREMANT SPA por su solicitud de cotización ${quote.quote_number}.\n\n`)}`;

  return (
    <>
      <Link href="/admin/cotizaciones" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver a cotizaciones
      </Link>

      <PageHeader
        title={quote.quote_number}
        description={`Recibida el ${formatDateTime(quote.created_at)}`}
        actions={<StatusBadge status={quote.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div className="space-y-6">
          <section aria-labelledby="client-title" className="surface-card p-5 sm:p-6">
            <h2 id="client-title" className="font-display text-2xl font-bold">Datos del cliente</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-steel">Institución</dt>
                  <dd className="font-semibold">{quote.institution_name}</dd>
                  <dd className="text-sm text-steel-dark">RUT {quote.rut_empresa ?? 'no informado'}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <User className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-steel">Contacto</dt>
                  <dd className="font-semibold">{quote.contact_name}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-xs text-steel">Correo</dt>
                  <dd className="break-all font-semibold">{quote.email}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-steel">Teléfono</dt>
                  <dd className="font-semibold">{quote.phone}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a href={mailto} className="btn-navy">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Responder por correo
              </a>
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Contactar por WhatsApp
                </a>
              ) : (
                <a href={`tel:${quote.phone.replace(/[^\d+]/g, '')}`} className="btn-outline">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Llamar
                </a>
              )}
            </div>
          </section>

          <section aria-labelledby="items-title" className="surface-card overflow-hidden">
            <div className="border-b border-steel-light/70 px-5 py-4 sm:px-6">
              <h2 id="items-title" className="font-display text-2xl font-bold">Equipos solicitados</h2>
              {quote.quote_items.length > 0 && (
                <p className="text-sm text-steel-dark">
                  {quote.quote_items.length} {quote.quote_items.length === 1 ? 'producto' : 'productos'}, {totalUnits}{' '}
                  {totalUnits === 1 ? 'unidad' : 'unidades'}
                </p>
              )}
            </div>

            {quote.quote_items.length === 0 ? (
              <p className="p-6 text-sm text-steel-dark">
                Solicitud de <strong>proyecto a medida</strong>: el cliente no seleccionó productos del catálogo. Revise el mensaje.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[30rem] text-left text-sm">
                  <caption className="sr-only">Equipos solicitados en la cotización</caption>
                  <thead className="bg-clinical text-steel-dark">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-semibold">Equipo</th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold">Cantidad</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Notas del cliente</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-steel-light/60">
                    {quote.quote_items.map((item) => (
                      <tr key={item.id} className="align-top">
                        <td className="px-5 py-3 font-semibold">
                          {item.product_id ? (
                            <Link href={`/admin/productos/${item.product_id}/editar`} className="hover:text-brand">
                              {item.product_name_snapshot}
                            </Link>
                          ) : (
                            <span title="El producto ya no existe en el catálogo">{item.product_name_snapshot}</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold">{item.quantity}</td>
                        <td className="whitespace-pre-line px-5 py-3 text-steel-dark">{item.notes ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section aria-labelledby="message-title" className="surface-card p-5 sm:p-6">
            <h2 id="message-title" className="font-display text-2xl font-bold">Mensaje del cliente</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-steel-dark">
              {quote.message ?? 'El cliente no dejó un mensaje adicional.'}
            </p>
          </section>
        </div>

        <QuoteStatusPanel id={quote.id} status={quote.status} internalNotes={quote.internal_notes} />
      </div>
    </>
  );
}
