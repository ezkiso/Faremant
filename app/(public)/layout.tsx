import { Footer } from '@/components/public/Footer';
import { Navbar } from '@/components/public/Navbar';
import { QuoteCartProvider } from '@/context/QuoteCartContext';
import { getSiteSettings } from '@/lib/data/public';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <QuoteCartProvider>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <Navbar settings={{ company_name: settings.company_name, whatsapp_number: settings.whatsapp_number }} />
      <main id="contenido" className="pt-nav">
        {children}
      </main>
      <Footer settings={settings} />
    </QuoteCartProvider>
  );
}
