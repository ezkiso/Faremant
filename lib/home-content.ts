import type { HomePageContent } from '@/types/database';

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  hero_primary_label: 'Explorar Catálogo',
  hero_secondary_label: 'Solicitar cotización',
  carousel_eyebrow: 'Productos del catálogo',
  catalog_button_label: 'Explorar catálogo completo',
  about_title: 'Equipamiento pensado para el entorno clínico',
  about_description:
    'En FAREMANT SPA reunimos experiencia en equipamiento clínico y acero inoxidable para apoyar el trabajo diario de consultas, hospitales y centros de salud.',
  pillars: [
    {
      id: 'pillar-01',
      icon: 'shield',
      title: 'Acero inoxidable de alta resistencia',
      text: 'Equipos construidos para resistir la limpieza y desinfección constantes de un recinto clínico.',
    },
    {
      id: 'pillar-02',
      icon: 'cog',
      title: 'Diseño robusto y seguro',
      text: 'Estructuras estables y de movimiento seguro, pensadas para el trabajo diario del personal de salud.',
    },
    {
      id: 'pillar-03',
      icon: 'wrench',
      title: 'Diseño funcional',
      text: 'Equipos pensados para integrarse de forma práctica al trabajo cotidiano de los recintos de salud.',
    },
  ],
  featured_title: 'Productos destacados',
  featured_description:
    'Equipos de nuestro catálogo clínico listos para agregar a su solicitud de cotización.',
  featured_catalog_label: 'Ver todo el catálogo',
  empty_featured_title: 'Estamos actualizando el catálogo.',
  empty_featured_description:
    'Mientras tanto, envíenos su requerimiento y le prepararemos una propuesta.',
  empty_featured_cta_label: 'Solicitar cotización',
  cta_title: '¿Busca equipamiento para su recinto?',
  cta_description: 'Consulte por los equipos del catálogo y reciba asesoría para su cotización.',
  cta_primary_label: 'Enviar mi requerimiento',
  cta_secondary_label: 'Explorar catálogo',
};
