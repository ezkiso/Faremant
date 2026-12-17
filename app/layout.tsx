import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import { SITE_URL, absoluteUrl } from '@/lib/seo';
import './globals.css';

const siteDescription =
  'Equipamiento clínico y mobiliario en acero inoxidable para consultas, clínicas, hospitales y pabellones en Chile.';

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
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'FAREMANT SPA | Equipos médicos en acero inoxidable',
    template: '%s | FAREMANT SPA',
  },
  description: siteDescription,
  applicationName: 'FAREMANT SPA',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'FAREMANT SPA',
    title: 'FAREMANT SPA | Equipos médicos en acero inoxidable',
    description: siteDescription,
    url: SITE_URL,
    images: [
      {
        url: '/brand/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FAREMANT SPA: equipamiento médico en acero inoxidable',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAREMANT SPA | Equipos médicos en acero inoxidable',
    description: siteDescription,
    images: [absoluteUrl('/brand/og-image.png')],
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
