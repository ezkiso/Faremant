// =============================================================================
// types/database.ts
// Tipos que reflejan exactamente supabase/schema.sql.
// Se usan `type` (no `interface`) por compatibilidad con los genéricos de
// supabase-js. Si cambias el esquema, actualiza este archivo o regéneralo con:
//   npx supabase gen types typescript --project-id <ID> > types/database.generated.ts
// =============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// -----------------------------------------------------------------------------
// Enums y constantes de dominio
// -----------------------------------------------------------------------------
export const QUOTE_STATUSES = ['nueva', 'en_revision', 'cotizada', 'cerrada'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  nueva: 'Nueva',
  en_revision: 'En revisión',
  cotizada: 'Cotizada',
  cerrada: 'Cerrada',
};

export const STORAGE_BUCKET_PRODUCTS = 'products-images' as const;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/webp', 'image/png', 'image/jpeg'] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

/** Forma esperada del JSONB `products.technical_specs`. */
export type TechnicalSpecs = Record<string, string | number | boolean>;

// -----------------------------------------------------------------------------
// categories
// -----------------------------------------------------------------------------
export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
};

export type CategoryInsert = {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
};

export type CategoryUpdate = Partial<CategoryInsert>;

// -----------------------------------------------------------------------------
// products
// -----------------------------------------------------------------------------
export type ProductRow = {
  id: string;
  category_id: string;
  sku: string;
  name: string;
  slug: string;
  short_description: string | null;
  full_description: string | null;
  material: string | null;
  technical_specs: Json;
  features: string[];
  images: string[];
  price_clp: number | null;
  is_featured: boolean;
  is_in_carousel: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductInsert = {
  id?: string;
  category_id: string;
  sku: string;
  name: string;
  slug: string;
  short_description?: string | null;
  full_description?: string | null;
  material?: string | null;
  technical_specs?: Json;
  features?: string[];
  images?: string[];
  price_clp?: number | null;
  is_featured?: boolean;
  is_in_carousel?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProductUpdate = Partial<ProductInsert>;

// -----------------------------------------------------------------------------
// quotes
// -----------------------------------------------------------------------------
export type QuoteRow = {
  id: string;
  quote_number: string;
  contact_name: string;
  institution_name: string;
  rut_empresa: string | null;
  email: string;
  phone: string;
  message: string | null;
  status: QuoteStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type QuoteInsert = {
  id?: string;
  quote_number?: string;
  contact_name: string;
  institution_name: string;
  rut_empresa?: string | null;
  email: string;
  phone: string;
  message?: string | null;
  status?: QuoteStatus;
  internal_notes?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type QuoteUpdate = Partial<QuoteInsert>;

// -----------------------------------------------------------------------------
// quote_items
// -----------------------------------------------------------------------------
export type QuoteItemRow = {
  id: string;
  quote_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  quantity: number;
  notes: string | null;
};

export type QuoteItemInsert = {
  id?: string;
  quote_id: string;
  product_id?: string | null;
  product_name_snapshot: string;
  quantity?: number;
  notes?: string | null;
};

export type QuoteItemUpdate = Partial<QuoteItemInsert>;

export type HomePillarIcon = 'shield' | 'cog' | 'wrench';

export type HomePillar = {
  id: string;
  icon: HomePillarIcon;
  title: string;
  text: string;
};

export type HomePageContent = {
  hero_primary_label: string;
  hero_secondary_label: string;
  carousel_eyebrow: string;
  catalog_button_label: string;
  about_title: string;
  about_description: string;
  pillars: HomePillar[];
  featured_title: string;
  featured_description: string;
  featured_catalog_label: string;
  empty_featured_title: string;
  empty_featured_description: string;
  empty_featured_cta_label: string;
  cta_title: string;
  cta_description: string;
  cta_primary_label: string;
  cta_secondary_label: string;
};

// -----------------------------------------------------------------------------
// site_settings (fila única, id = 1)
// -----------------------------------------------------------------------------
export type SiteSettingsRow = {
  id: 1;
  company_name: string;
  slogan: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  contact_email: string | null;
  address: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  home_content: HomePageContent;
  show_prices: boolean;
  updated_at: string;
};

export type SiteSettingsInsert = {
  id?: 1;
  company_name: string;
  slogan?: string | null;
  phone?: string | null;
  whatsapp_number?: string | null;
  contact_email?: string | null;
  address?: string | null;
  hero_title?: string | null;
  hero_subtitle?: string | null;
  home_content?: HomePageContent;
  show_prices?: boolean;
  updated_at?: string;
};

export type SiteSettingsUpdate = Partial<SiteSettingsInsert>;

// -----------------------------------------------------------------------------
// RPC submit_quote
// -----------------------------------------------------------------------------
export type SubmitQuoteItemInput = {
  product_id: string;
  quantity: number;
  notes?: string | null;
};

export type SubmitQuoteArgs = {
  p_contact_name: string;
  p_institution_name: string;
  p_rut_empresa: string | null;
  p_email: string;
  p_phone: string;
  p_message: string | null;
  p_items: SubmitQuoteItemInput[];
};

// -----------------------------------------------------------------------------
// Database (formato esperado por createClient<Database>)
// -----------------------------------------------------------------------------
export type Database = {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: CategoryInsert;
        Update: CategoryUpdate;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: ProductInsert;
        Update: ProductUpdate;
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      quotes: {
        Row: QuoteRow;
        Insert: QuoteInsert;
        Update: QuoteUpdate;
        Relationships: [];
      };
      quote_items: {
        Row: QuoteItemRow;
        Insert: QuoteItemInsert;
        Update: QuoteItemUpdate;
        Relationships: [
          {
            foreignKeyName: 'quote_items_quote_id_fkey';
            columns: ['quote_id'];
            isOneToOne: false;
            referencedRelation: 'quotes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'quote_items_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      site_settings: {
        Row: SiteSettingsRow;
        Insert: SiteSettingsInsert;
        Update: SiteSettingsUpdate;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      admin_category_product_counts: {
        Args: Record<PropertyKey, never>;
        Returns: { category_id: string; product_count: number }[];
      };
      admin_quote_status_counts: {
        Args: Record<PropertyKey, never>;
        Returns: { status: string; quote_count: number }[];
      };
      submit_quote: {
        Args: SubmitQuoteArgs;
        Returns: string;
      };
      is_recent_open_quote: {
        Args: { p_quote_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      quote_status: QuoteStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

// -----------------------------------------------------------------------------
// Tipos compuestos de uso frecuente en la UI
// -----------------------------------------------------------------------------
export type ProductWithCategory = ProductRow & {
  categories: Pick<CategoryRow, 'id' | 'name' | 'slug'> | null;
};

export type QuoteWithItems = QuoteRow & {
  quote_items: QuoteItemRow[];
};
