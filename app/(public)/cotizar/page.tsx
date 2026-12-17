import type { Metadata } from 'next';
import { QuoteForm } from '@/components/public/QuoteForm';
import { WaveDivider } from '@/components/public/Waves';
import { getSiteSettings } from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Solicitar Cotización',
  description:
    'Envíe su solicitud de cotización B2B de equipos médicos y mobiliario clínico en acero inoxidable.',
  robots: { index: false, follow: true },
};

export default async function QuotePage() {
  const settings = await getSiteSettings();

  return (
    <>
      <section className="relative bg-navy-gradient pt-12 text-white">
        <div className="container pb-20 sm:pb-24">
          <h1 className="font-display text-5xl font-bold text-white sm:text-6xl">Solicitar cotización</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-200">
            Revise los equipos de su listado, complete sus datos y recibirá un número de seguimiento. También puede
            enviarnos una consulta sobre equipamiento clínico.
          </p>
        </div>
        <WaveDivider className="absolute inset-x-0 bottom-0 text-clinical" idPrefix="quote-hero" />
      </section>

      <section className="bg-clinical pb-16 pt-6 sm:pb-24">
        <div className="container">
          <QuoteForm whatsappNumber={settings.whatsapp_number} />
        </div>
      </section>
    </>
  );
}
