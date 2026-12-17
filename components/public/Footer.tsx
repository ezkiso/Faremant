import Link from 'next/link';
import { BadgeCheck, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/public/BrandLogo';
import { WaveDivider } from '@/components/public/Waves';
import { buildWhatsAppUrl } from '@/lib/utils';
import type { SiteSettingsRow } from '@/types/database';

type FooterProps = {
  settings: SiteSettingsRow;
};

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

const QUICK_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalogo', label: 'Catálogo Clínico' },
  { href: '/#footer', label: 'Nosotros' },
  { href: '/cotizar', label: 'Solicitar cotización' },
] as const;

export function Footer({ settings }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hola ${settings.company_name}, quisiera hacer una consulta.`,
  );
  const address = settings.address ?? 'Providencia, Santiago, Chile';
  const slogan = settings.slogan ?? 'Soluciones que mantienen la salud';

  return (
    <>
      <WaveDivider flip className="-mb-px bg-white text-navy" idPrefix="ft" />
      <footer id="footer" className="bg-navy text-white">
        <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <BrandLogo variant="light" showTagline={false} />
            <p className="mt-5 max-w-sm font-display text-2xl font-semibold leading-tight text-white">{slogan}</p>
            <p className="mt-4 flex max-w-sm items-start gap-2 text-sm text-brand-200">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              Equipamiento clínico nacional en acero inoxidable.
            </p>
          </div>

          <nav aria-label="Enlaces rápidos">
            <h2 className="font-display text-lg font-semibold text-white">Enlaces rápidos</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-300 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-lg font-semibold text-white">Contacto</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                <span>{address}</span>
              </li>
              {settings.phone && (
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.contact_email && (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  <a href={`mailto:${settings.contact_email}`} className="break-all hover:text-white">
                    {settings.contact_email}
                  </a>
                </li>
              )}
              {whatsappUrl && (
                <li className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    WhatsApp Business
                  </a>
                </li>
              )}
              <li>
                <a
                  href="https://www.instagram.com/mariajose.faremantspa/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visita el Instagram de FAREMANT SPA"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <InstagramGlyph className="h-4 w-4" />
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {settings.company_name}. Todos los derechos reservados.
            </p>
            <p>Equipamiento clínico en acero inoxidable para el sector salud.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
