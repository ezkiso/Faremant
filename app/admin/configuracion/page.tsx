import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { SiteSettingsForm } from '@/components/admin/SiteSettingsForm';
import { DEFAULT_SITE_SETTINGS } from '@/lib/data/public';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Configuración' };

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
  if (error) console.error('[AdminSettingsPage]', error.message);

  return (
    <>
      <PageHeader
        title="Configuración del sitio"
        description="Datos de contacto, WhatsApp Business y textos de la portada, sin tocar código."
      />
      <SiteSettingsForm settings={data ?? DEFAULT_SITE_SETTINGS} />
    </>
  );
}
