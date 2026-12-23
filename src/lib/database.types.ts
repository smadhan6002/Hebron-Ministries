export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          role: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          role?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          role?: string;
        };
        Relationships: [];
      };
      branches: {
        Row: {
          address: string | null;
          address_ta: string | null;
          city: string | null;
          city_ta: string | null;
          created_at: string;
          id: string;
          name: string;
          name_ta: string | null;
          phone: string | null;
          service_timing_placeholder: string | null;
          service_timing_placeholder_ta: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          address_ta?: string | null;
          city?: string | null;
          city_ta?: string | null;
          created_at?: string;
          id?: string;
          name: string;
          name_ta?: string | null;
          phone?: string | null;
          service_timing_placeholder?: string | null;
          service_timing_placeholder_ta?: string | null;
        };
        Update: {
          address?: string | null;
          address_ta?: string | null;
          city?: string | null;
          city_ta?: string | null;
          created_at?: string;
          id?: string;
          name?: string;
          name_ta?: string | null;
          phone?: string | null;
          service_timing_placeholder?: string | null;
          service_timing_placeholder_ta?: string | null;
        };
        Relationships: [];
      };
      daily_promises: {
        Row: {
          created_at: string;
          focus: string | null;
          focus_ta: string | null;
          id: string;
          image_src: string | null;
          reference: string | null;
          reference_ta: string | null;
          reflection: string | null;
          reflection_ta: string | null;
          verse: string | null;
          verse_ta: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          focus?: string | null;
          focus_ta?: string | null;
          id?: string;
          image_src?: string | null;
          reference?: string | null;
          reference_ta?: string | null;
          reflection?: string | null;
          reflection_ta?: string | null;
          verse?: string | null;
          verse_ta?: string | null;
        };
        Update: {
          created_at?: string;
          focus?: string | null;
          focus_ta?: string | null;
          id?: string;
          image_src?: string | null;
          reference?: string | null;
          reference_ta?: string | null;
          reflection?: string | null;
          reflection_ta?: string | null;
          verse?: string | null;
          verse_ta?: string | null;
        };
        Relationships: [];
      };
      events: {
        Row: {
          created_at: string;
          description: string | null;
          event_date: string | null;
          event_time: string | null;
          id: string;
          location: string | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          event_date?: string | null;
          event_time?: string | null;
          id?: string;
          location?: string | null;
          title: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          event_date?: string | null;
          event_time?: string | null;
          id?: string;
          location?: string | null;
          title?: string;
        };
        Relationships: [];
      };
      gallery_photos: {
        Row: {
          alt: string | null;
          caption: string;
          caption_ta: string | null;
          created_at: string;
          id: string;
          src: string;
          subtitle: string | null;
          subtitle_ta: string | null;
        };
        ComputedFields: never;
        Insert: {
          alt?: string | null;
          caption: string;
          caption_ta?: string | null;
          created_at?: string;
          id?: string;
          src: string;
          subtitle?: string | null;
          subtitle_ta?: string | null;
        };
        Update: {
          alt?: string | null;
          caption?: string;
          caption_ta?: string | null;
          created_at?: string;
          id?: string;
          src?: string;
          subtitle?: string | null;
          subtitle_ta?: string | null;
        };
        Relationships: [];
      };
      membership_applications: {
        Row: {
          accepted_christ: string;
          address: string;
          admin_notes: string | null;
          age: number;
          baptism: string;
          created_at: string;
          family_members: number;
          gender: string;
          home_visit: string;
          id: string;
          marital_status: string;
          mobile_number: string;
          name: string;
          seasonal_greetings: string;
          status: string;
          whatsapp_number: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_christ: string;
          address: string;
          admin_notes?: string | null;
          age: number;
          baptism: string;
          created_at?: string;
          family_members: number;
          gender: string;
          home_visit: string;
          id?: string;
          marital_status: string;
          mobile_number: string;
          name: string;
          seasonal_greetings: string;
          status?: string;
          whatsapp_number: string;
        };
        Update: {
          accepted_christ?: string;
          address?: string;
          admin_notes?: string | null;
          age?: number;
          baptism?: string;
          created_at?: string;
          family_members?: number;
          gender?: string;
          home_visit?: string;
          id?: string;
          marital_status?: string;
          mobile_number?: string;
          name?: string;
          seasonal_greetings?: string;
          status?: string;
          whatsapp_number?: string;
        };
        Relationships: [];
      };
      prayer_requests: {
        Row: {
          admin_notes: string | null;
          contact_number: string;
          created_at: string;
          id: string;
          language: string | null;
          name: string;
          prayer_request: string;
          status: string;
          want_contact: boolean;
        };
        ComputedFields: never;
        Insert: {
          admin_notes?: string | null;
          contact_number: string;
          created_at?: string;
          id?: string;
          language?: string | null;
          name: string;
          prayer_request: string;
          status?: string;
          want_contact?: boolean;
        };
        Update: {
          admin_notes?: string | null;
          contact_number?: string;
          created_at?: string;
          id?: string;
          language?: string | null;
          name?: string;
          prayer_request?: string;
          status?: string;
          want_contact?: boolean;
        };
        Relationships: [];
      };
      sermons: {
        Row: {
          created_at: string;
          date_placeholder: string | null;
          date_placeholder_ta: string | null;
          id: string;
          label: string | null;
          label_ta: string | null;
          speaker_placeholder: string | null;
          speaker_placeholder_ta: string | null;
          title_placeholder: string | null;
          title_placeholder_ta: string | null;
          url: string;
          youtube_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          date_placeholder?: string | null;
          date_placeholder_ta?: string | null;
          id?: string;
          label?: string | null;
          label_ta?: string | null;
          speaker_placeholder?: string | null;
          speaker_placeholder_ta?: string | null;
          title_placeholder?: string | null;
          title_placeholder_ta?: string | null;
          url: string;
          youtube_id: string;
        };
        Update: {
          created_at?: string;
          date_placeholder?: string | null;
          date_placeholder_ta?: string | null;
          id?: string;
          label?: string | null;
          label_ta?: string | null;
          speaker_placeholder?: string | null;
          speaker_placeholder_ta?: string | null;
          title_placeholder?: string | null;
          title_placeholder_ta?: string | null;
          url?: string;
          youtube_id?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          setting_key: string;
          setting_value: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          setting_key: string;
          setting_value?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          setting_key?: string;
          setting_value?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      songs: {
        Row: {
          created_at: string;
          id: string;
          title: string;
          title_ta: string | null;
          url: string;
          youtube_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          title: string;
          title_ta?: string | null;
          url: string;
          youtube_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          title?: string;
          title_ta?: string | null;
          url?: string;
          youtube_id?: string;
        };
        Relationships: [];
      };
      testimonies: {
        Row: {
          author_name: string;
          created_at: string;
          id: string;
          location: string | null;
          quote: string;
        };
        ComputedFields: never;
        Insert: {
          author_name: string;
          created_at?: string;
          id?: string;
          location?: string | null;
          quote: string;
        };
        Update: {
          author_name?: string;
          created_at?: string;
          id?: string;
          location?: string | null;
          quote?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_church_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;
