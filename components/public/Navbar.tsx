'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ClipboardList, Menu, MessageCircle, Trash2, X } from 'lucide-react';
import { BrandLogo } from '@/components/public/BrandLogo';
import { QuantityStepper } from '@/components/public/QuantityStepper';
import { useQuoteCart } from '@/context/QuoteCartContext';
import { buildWhatsAppUrl, cn } from '@/lib/utils';
import type { SiteSettingsRow } from '@/types/database';

type NavbarProps = {
  settings: Pick<SiteSettingsRow, 'company_name' | 'whatsapp_number'>;
};

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalogo', label: 'Catálogo Clínico' },
  { href: '/#footer', label: 'Nosotros' },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href.includes('#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({ settings }: NavbarProps) {
  const pathname = usePathname();
  const { items, isHydrated, totalUnits, lineCount, updateQuantity, removeItem } = useQuoteCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const cartRef = useRef<HTMLDivElement>(null);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hola ${settings.company_name}, me gustaría recibir información sobre sus equipos.`,
  );

  useEffect(() => {
    setMenuOpen(false);
    setCartOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !cartOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setCartOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (cartOpen && cartRef.current && !cartRef.current.contains(event.target as Node)) {
        setCartOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, cartOpen]);

  const badge = isHydrated && totalUnits > 0 ? (totalUnits > 99 ? '99+' : String(totalUnits)) : null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-steel-light/60 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container flex h-nav items-center justify-between gap-4">
        <Link href="/" aria-label={`${settings.company_name} - Inicio`} className="shrink-0">
          <BrandLogo />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:text-brand',
                isActive(pathname, link.href) ? 'text-brand' : 'text-navy',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir por WhatsApp Business"
              className="hidden h-10 w-10 items-center justify-center rounded-lg text-[#128C4A] transition-colors hover:bg-[#128C4A]/10 sm:flex"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
          )}

          <div ref={cartRef} className="relative">
            <button
              type="button"
              onClick={() => setCartOpen((open) => !open)}
              aria-expanded={cartOpen}
              aria-controls="quote-cart-panel"
              aria-label={
                badge ? `Listado de cotización, ${totalUnits} equipos seleccionados` : 'Listado de cotización, vacío'
              }
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-navy transition-colors hover:bg-clinical hover:text-brand"
            >
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
              {badge && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white">
                  {badge}
                </span>
              )}
            </button>

            {cartOpen && (
              <div
                id="quote-cart-panel"
                role="dialog"
                aria-label="Listado de cotización"
                className="absolute right-0 top-12 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-steel-light bg-white p-4 shadow-panel"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Listado de cotización</h2>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    aria-label="Cerrar listado"
                    className="rounded-md p-1 text-steel hover:bg-clinical hover:text-navy"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="py-4 text-sm text-steel">
                    Aún no agrega equipos. Explore el catálogo o envíenos su consulta.
                  </p>
                ) : (
                  <ul className="max-h-72 divide-y divide-steel-light/60 overflow-y-auto">
                    {items.slice(0, 6).map((item) => (
                      <li key={item.productId} className="flex items-center gap-3 py-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-clinical">
                          {item.image && item.image.startsWith('/') ? (
                            <Image src={item.image} alt="" fill sizes="48px" className="object-contain p-1" />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/catalogo/${item.slug}`}
                            className="line-clamp-1 text-sm font-semibold hover:text-brand"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-steel">SKU {item.sku}</p>
                          <div className="mt-1.5">
                            <QuantityStepper
                              compact
                              value={item.quantity}
                              label={item.name}
                              onChange={(value) => updateQuantity(item.productId, value)}
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Quitar ${item.name} del listado`}
                          className="rounded-md p-2 text-steel hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {lineCount > 6 && (
                  <p className="mt-2 text-xs text-steel">y {lineCount - 6} equipos más en el listado completo.</p>
                )}

                <Link href="/cotizar" className="btn-primary mt-3 w-full">
                  {items.length > 0 ? 'Revisar y enviar solicitud' : 'Consultar por equipos'}
                </Link>
              </div>
            )}
          </div>

          <Link href="/cotizar" className="btn-primary hidden md:inline-flex">
            Cotizar Proyecto
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-clinical lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Menú móvil" className="border-t border-steel-light/60 bg-white lg:hidden">
          <div className="container flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'rounded-lg px-3 py-3 text-base font-semibold hover:bg-clinical',
                  isActive(pathname, link.href) ? 'text-brand' : 'text-navy',
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-steel-light/60 pt-4">
              <Link href="/cotizar" className="btn-primary btn-lg" onClick={() => setMenuOpen(false)}>
                Cotizar Proyecto
              </Link>
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp btn-lg">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Escribir por WhatsApp
                </a>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
