import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { SiteSettingsForm } from '@/components/admin/SiteSettingsForm';
import { getSiteSettings } from '@/lib/data/public';

export const metadata: Metadata = { title: 'Configuración' };

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <PageHeader
        title="Configuración del sitio"
        description="Datos de contacto, WhatsApp Business y textos de la portada, sin tocar código."
      />
      <SiteSettingsForm settings={settings} />
    </>
  );
}
