/**
 * Minimal Supabase Database types for Fleetaro.
 * Expand this after running the migration and generating types with `supabase gen types`.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          role: 'rider' | 'driver' | 'admin';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          role?: 'rider' | 'driver' | 'admin';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          role?: 'rider' | 'driver' | 'admin';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rides: {
        Row: {
          id: string;
          rider_id: string;
          driver_id: string | null;
          vehicle_type: string;
          status: string;
          pickup_lat: number;
          pickup_lng: number;
          drop_lat: number;
          drop_lng: number;
          distance_km: number | null;
          price: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          rider_id: string;
          driver_id?: string | null;
          vehicle_type: string;
          status?: string;
          pickup_lat: number;
          pickup_lng: number;
          drop_lat: number;
          drop_lng: number;
          distance_km?: number | null;
          price?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          rider_id?: string;
          driver_id?: string | null;
          vehicle_type?: string;
          status?: string;
          pickup_lat?: number;
          pickup_lng?: number;
          drop_lat?: number;
          drop_lng?: number;
          distance_km?: number | null;
          price?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      cargo_orders: {
        Row: {
          id: string;
          sender_id: string;
          driver_id: string | null;
          vehicle_type: string;
          status: string;
          pickup_lat: number;
          pickup_lng: number;
          drop_lat: number;
          drop_lng: number;
          weight_kg: number | null;
          distance_km: number | null;
          price: number | null;
          delivery_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          driver_id?: string | null;
          vehicle_type: string;
          status?: string;
          pickup_lat: number;
          pickup_lng: number;
          drop_lat: number;
          drop_lng: number;
          weight_kg?: number | null;
          distance_km?: number | null;
          price?: number | null;
          delivery_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          driver_id?: string | null;
          vehicle_type?: string;
          status?: string;
          pickup_lat?: number;
          pickup_lng?: number;
          drop_lat?: number;
          drop_lng?: number;
          weight_kg?: number | null;
          distance_km?: number | null;
          price?: number | null;
          delivery_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          balance: number;
          currency: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          balance?: number;
          currency?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          balance?: number;
          currency?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
