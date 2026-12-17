import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import { env } from '@/lib/env';
import './globals.css';

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fontDisplay = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'FAREMANT SPA | Equipos médicos en acero inoxidable',
    template: '%s | FAREMANT SPA',
  },
  description:
    'Equipamiento clínico y mobiliario en acero inoxidable para consultas, clínicas, hospitales y pabellones en Chile.',
  applicationName: 'FAREMANT SPA',
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'FAREMANT SPA',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A1F44',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${fontSans.variable} ${fontDisplay.variable}`}>
      <body>{children}</body>
    </html>
  );
}
