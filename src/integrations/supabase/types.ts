export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      customers: {
        Row: {
          address: string | null
          business_name: string
          business_ref: string | null
          category: string
          collection_frequency: string | null
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          monthly_value: number
          notes: string | null
          owner_id: string
          phone: string | null
          service: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_name: string
          business_ref?: string | null
          category?: string
          collection_frequency?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          monthly_value?: number
          notes?: string | null
          owner_id: string
          phone?: string | null
          service?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          business_name?: string
          business_ref?: string | null
          category?: string
          collection_frequency?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          monthly_value?: number
          notes?: string | null
          owner_id?: string
          phone?: string | null
          service?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      interactions: {
        Row: {
          created_at: string
          id: string
          kind: string
          occurred_at: string
          owner_id: string
          subject_id: string
          subject_name: string
          subject_type: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          occurred_at?: string
          owner_id: string
          subject_id: string
          subject_name: string
          subject_type: string
          summary: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          occurred_at?: string
          owner_id?: string
          subject_id?: string
          subject_name?: string
          subject_type?: string
          summary?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          assigned_to: string | null
          business_name: string
          business_ref: string | null
          category: string
          created_at: string
          email: string | null
          estimated_weekly_kg: number
          id: string
          last_contact_at: string | null
          location: string | null
          next_follow_up: string | null
          notes: string | null
          opportunity_score: number
          owner_id: string
          phone: string | null
          stage: string
          updated_at: string
          waste_categories: string[]
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          business_name: string
          business_ref?: string | null
          category?: string
          created_at?: string
          email?: string | null
          estimated_weekly_kg?: number
          id?: string
          last_contact_at?: string | null
          location?: string | null
          next_follow_up?: string | null
          notes?: string | null
          opportunity_score?: number
          owner_id: string
          phone?: string | null
          stage?: string
          updated_at?: string
          waste_categories?: string[]
        }
        Update: {
          assigned_to?: string | null
          business_name?: string
          business_ref?: string | null
          category?: string
          created_at?: string
          email?: string | null
          estimated_weekly_kg?: number
          id?: string
          last_contact_at?: string | null
          location?: string | null
          next_follow_up?: string | null
          notes?: string | null
          opportunity_score?: number
          owner_id?: string
          phone?: string | null
          stage?: string
          updated_at?: string
          waste_categories?: string[]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      quotations: {
        Row: {
          business_name: string
          collection_frequency: string
          created_at: string
          discount_percent: number
          estimated_quantity_kg: number
          expires_at: string | null
          id: string
          owner_id: string
          service: string
          status: string
          total: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_name: string
          collection_frequency?: string
          created_at?: string
          discount_percent?: number
          estimated_quantity_kg?: number
          expires_at?: string | null
          id?: string
          owner_id: string
          service?: string
          status?: string
          total?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          business_name?: string
          collection_frequency?: string
          created_at?: string
          discount_percent?: number
          estimated_quantity_kg?: number
          expires_at?: string | null
          id?: string
          owner_id?: string
          service?: string
          status?: string
          total?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
