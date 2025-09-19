import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types for TypeScript
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar: string | null;
          provider: string;
          provider_id: string | null;
          email_verified: boolean;
          created_at: string;
          updated_at: string;
          trips_count: number;
          countries_visited: number;
          total_distance: number;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          avatar?: string | null;
          provider?: string;
          provider_id?: string | null;
          email_verified?: boolean;
          created_at?: string;
          updated_at?: string;
          trips_count?: number;
          countries_visited?: number;
          total_distance?: number;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar?: string | null;
          provider?: string;
          provider_id?: string | null;
          email_verified?: boolean;
          created_at?: string;
          updated_at?: string;
          trips_count?: number;
          countries_visited?: number;
          total_distance?: number;
        };
      };
      trips: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          destination: string;
          start_date: string;
          end_date: string;
          budget: number | null;
          currency: string;
          status: string;
          from_location: string | null;
          to_location: string;
          travel_mode: string | null;
          duration: string | null;
          group_size: number;
          group_type: string | null;
          preferences: string | null;
          budget_range: string | null;
          weather_data: string | null;
          ai_itinerary: string | null;
          emergency_contacts: string | null;
          calendar_event_id: string | null;
          created_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          destination: string;
          start_date: string;
          end_date: string;
          budget?: number | null;
          currency?: string;
          status?: string;
          from_location?: string | null;
          to_location: string;
          travel_mode?: string | null;
          duration?: string | null;
          group_size?: number;
          group_type?: string | null;
          preferences?: string | null;
          budget_range?: string | null;
          weather_data?: string | null;
          ai_itinerary?: string | null;
          emergency_contacts?: string | null;
          calendar_event_id?: string | null;
          created_at?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          destination?: string;
          start_date?: string;
          end_date?: string;
          budget?: number | null;
          currency?: string;
          status?: string;
          from_location?: string | null;
          to_location?: string;
          travel_mode?: string | null;
          duration?: string | null;
          group_size?: number;
          group_type?: string | null;
          preferences?: string | null;
          budget_range?: string | null;
          weather_data?: string | null;
          ai_itinerary?: string | null;
          emergency_contacts?: string | null;
          calendar_event_id?: string | null;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
        };
      };
      places: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          latitude: number;
          longitude: number;
          address: string | null;
          type: string;
          rating: number | null;
          image_url: string | null;
          place_id: string | null;
          phone_number: string | null;
          website: string | null;
          opening_hours: string | null;
          price_level: number | null;
          reviews: string | null;
          photos: string | null;
          amenities: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          latitude: number;
          longitude: number;
          address?: string | null;
          type: string;
          rating?: number | null;
          image_url?: string | null;
          place_id?: string | null;
          phone_number?: string | null;
          website?: string | null;
          opening_hours?: string | null;
          price_level?: number | null;
          reviews?: string | null;
          photos?: string | null;
          amenities?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          latitude?: number;
          longitude?: number;
          address?: string | null;
          type?: string;
          rating?: number | null;
          image_url?: string | null;
          place_id?: string | null;
          phone_number?: string | null;
          website?: string | null;
          opening_hours?: string | null;
          price_level?: number | null;
          reviews?: string | null;
          photos?: string | null;
          amenities?: string | null;
        };
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          place_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          place_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          place_id?: string;
          created_at?: string;
        };
      };
      trip_places: {
        Row: {
          id: string;
          trip_id: string;
          place_id: string;
          order: number;
          visit_date: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          trip_id: string;
          place_id: string;
          order: number;
          visit_date?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          trip_id?: string;
          place_id?: string;
          order?: number;
          visit_date?: string | null;
          notes?: string | null;
        };
      };
      trip_activities: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          description: string | null;
          start_time: string;
          end_time: string;
          location: string | null;
          type: string;
          cost: number | null;
          booking_id: string | null;
          ai_generated: boolean;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          description?: string | null;
          start_time: string;
          end_time: string;
          location?: string | null;
          type: string;
          cost?: number | null;
          booking_id?: string | null;
          ai_generated?: boolean;
        };
        Update: {
          id?: string;
          trip_id?: string;
          title?: string;
          description?: string | null;
          start_time?: string;
          end_time?: string;
          location?: string | null;
          type?: string;
          cost?: number | null;
          booking_id?: string | null;
          ai_generated?: boolean;
        };
      };
      trip_bookings: {
        Row: {
          id: string;
          trip_id: string;
          type: string;
          provider_name: string | null;
          booking_ref: string | null;
          status: string;
          cost: number | null;
          currency: string;
          booking_data: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          type: string;
          provider_name?: string | null;
          booking_ref?: string | null;
          status?: string;
          cost?: number | null;
          currency?: string;
          booking_data?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          type?: string;
          provider_name?: string | null;
          booking_ref?: string | null;
          status?: string;
          cost?: number | null;
          currency?: string;
          booking_data?: string | null;
          created_at?: string;
        };
      };
    };
  };
}