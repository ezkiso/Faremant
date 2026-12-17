'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
  type LucideIcon,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';
import { BrandLogo } from '@/components/public/BrandLogo';
import { cn } from '@/lib/utils';

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/productos', label: 'Productos', icon: Package },
  { href: '/admin/categorias', label: 'Categorías', icon: FolderTree },
  { href: '/admin/cotizaciones', label: 'Cotizaciones', icon: ClipboardList },
  { href: '/admin/configuracion', label: 'Configuración', icon: Settings },
];

type AdminSidebarProps = {
  userEmail: string;
  newQuotes: number;
  children: ReactNode;
};

function SidebarContent({
  pathname,
  newQuotes,
  userEmail,
  onNavigate,
}: {
  pathname: string;
  newQuotes: number;
  userEmail: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Link href="/admin" onClick={onNavigate} aria-label="Panel FAREMANT SPA">
          <BrandLogo variant="light" showTagline={false} />
        </Link>
        <p className="mt-3 text-xs text-brand-200">Panel de administración</p>
      </div>

      <nav aria-label="Panel de administración" className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          const showBadge = href === '/admin/cotizaciones' && newQuotes > 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                active ? 'bg-brand text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-700">
                  {newQuotes > 99 ? '99+' : newQuotes}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Ver sitio público
        </Link>
        <p className="truncate px-3 text-xs text-slate-400" title={userEmail}>
          {userEmail}
        </p>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminSidebar({ userEmail, newQuotes, children }: AdminSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="min-h-screen bg-clinical">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy lg:block">
        <SidebarContent pathname={pathname} newQuotes={newQuotes} userEmail={userEmail} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-steel-light/60 bg-white px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú del panel"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-clinical"
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
        <span className="font-display text-lg font-bold">Panel FAREMANT</span>
        <span className="w-10" />
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-950/60"
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy shadow-panel">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-3 rounded-lg p-2 text-slate-300 hover:bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarContent
              pathname={pathname}
              newQuotes={newQuotes}
              userEmail={userEmail}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
