// Hand-authored database types matching supabase/migrations.
// Regenerate with `npx supabase gen types typescript` once the CLI is linked
// to the Kiamora project (see M2_MANUAL_CHECKPOINT.md) and replace this file.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProductStatus = 'draft' | 'published' | 'archived';
export type PriceDisplayType = 'as_shown' | 'on_request' | 'from';
export type GoldColour = 'yellow_gold' | 'white_gold' | 'rose_gold';
export type AdminRole = 'super_admin' | 'content_admin';
export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';
export type SlideStatus = 'draft' | 'published' | 'archived';

interface TableScaffold<Row, Insert, Update> {
  Row: Row;
  Insert: Insert;
  Update: Update;
}

export interface Database {
  public: {
    Tables: {
      admin_profiles: TableScaffold<
        {
          id: string;
          full_name: string;
          role: AdminRole;
          is_active: boolean;
          invitation_status: InvitationStatus;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          full_name: string;
          role: AdminRole;
          is_active?: boolean;
          invitation_status?: InvitationStatus;
        },
        {
          full_name?: string;
          role?: AdminRole;
          is_active?: boolean;
          invitation_status?: InvitationStatus;
        }
      >;
      admin_invitations: TableScaffold<
        {
          id: string;
          email_normalized: string;
          full_name: string;
          role: AdminRole;
          status: InvitationStatus;
          invited_by: string | null;
          auth_user_id: string | null;
          expires_at: string;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          email_normalized: string;
          full_name: string;
          role: AdminRole;
          status?: InvitationStatus;
          invited_by?: string | null;
          auth_user_id?: string | null;
          expires_at?: string;
        },
        {
          email_normalized?: string;
          full_name?: string;
          role?: AdminRole;
          status?: InvitationStatus;
          auth_user_id?: string | null;
          expires_at?: string;
        }
      >;
      audit_log: TableScaffold<
        {
          id: number;
          actor_id: string | null;
          action: 'insert' | 'update' | 'delete';
          entity_type: string;
          entity_id: string | null;
          old_values: Json | null;
          new_values: Json | null;
          created_at: string;
        },
        never,
        never
      >;
      categories: TableScaffold<
        {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_path: string | null;
          is_featured: boolean;
          is_active: boolean;
          sort_order: number;
          seo_title: string | null;
          seo_description: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_path?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          sort_order?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
        },
        Partial<Record<'name' | 'slug' | 'description' | 'image_path' | 'is_featured' | 'is_active' | 'sort_order' | 'seo_title' | 'seo_description' | 'updated_by', unknown>>
      >;
      homepage_carousel_slides: TableScaffold<
        {
          id: string;
          eyebrow: string | null;
          heading: string;
          supporting_text: string | null;
          desktop_image_path: string | null;
          mobile_image_path: string | null;
          image_alt_text: string | null;
          desktop_focal_x: number;
          desktop_focal_y: number;
          mobile_focal_x: number;
          mobile_focal_y: number;
          primary_cta_label: string | null;
          primary_cta_url: string | null;
          secondary_cta_label: string | null;
          secondary_cta_url: string | null;
          content_position: 'left' | 'right';
          status: SlideStatus;
          starts_at: string | null;
          ends_at: string | null;
          sort_order: number;
          published_at: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        Record<string, unknown>,
        Record<string, unknown>
      >;
      page_sections: TableScaffold<
        {
          id: string;
          page_key: string;
          section_key: string;
          heading: string | null;
          body: string | null;
          image_path: string | null;
          configuration: Json;
          is_visible: boolean;
          sort_order: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        Record<string, unknown>,
        Record<string, unknown>
      >;
      product_categories: TableScaffold<
        { product_id: string; category_id: string },
        { product_id: string; category_id: string },
        never
      >;
      product_colour_variants: TableScaffold<
        {
          id: string;
          product_id: string;
          gold_colour: GoldColour;
          display_label: string;
          swatch_hex: string | null;
          is_default: boolean;
          is_active: boolean;
          price_override_minor: number | null;
          configuration_details: Json | null;
          sort_order: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        Record<string, unknown>,
        Record<string, unknown>
      >;
      product_images: TableScaffold<
        {
          id: string;
          product_id: string;
          colour_variant_id: string | null;
          storage_path: string;
          alt_text: string | null;
          is_primary: boolean;
          sort_order: number;
          created_by: string | null;
          created_at: string;
        },
        Record<string, unknown>,
        Record<string, unknown>
      >;
      products: TableScaffold<
        {
          id: string;
          product_code: string;
          name: string;
          slug: string;
          short_description: string | null;
          description: string | null;
          product_type: string | null;
          collection_name: string | null;
          price_display_type: PriceDisplayType;
          indicative_price_minor: number | null;
          currency: string;
          made_to_order: boolean;
          status: ProductStatus;
          is_featured: boolean;
          is_new_arrival: boolean;
          materials: Json;
          stone_details: Json | null;
          configuration_details: Json | null;
          style_tags: string[];
          occasions: string[];
          customisation_details: string | null;
          lead_time: string | null;
          certification_details: string | null;
          whatsapp_message: string | null;
          seo_title: string | null;
          seo_description: string | null;
          sort_order: number;
          published_at: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        Record<string, unknown>,
        Record<string, unknown>
      >;
      site_settings: TableScaffold<
        {
          id: number;
          brand_name: string;
          announcement_text: string | null;
          whatsapp_number: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          address_text: string | null;
          business_hours: string | null;
          instagram_url: string | null;
          default_whatsapp_message: string | null;
          default_seo_title: string | null;
          default_seo_description: string | null;
          currency: string;
          price_display_policy: 'as_shown' | 'on_request' | 'from' | 'mixed';
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        { id?: number } & Record<string, unknown>,
        Record<string, unknown>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      is_active_admin: { Args: Record<string, never>; Returns: boolean };
      is_active_super_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
  };
}
