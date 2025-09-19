import type { Database } from './supabase';
import { supabase } from './supabase';

type Tables = Database['public']['Tables'];
type Trip = Tables['trips']['Row'];
type Place = Tables['places']['Row'];
type TripPlace = Tables['trip_places']['Row'];
type Favorite = Tables['favorites']['Row'];
type TripActivity = Tables['trip_activities']['Row'];
type TripBooking = Tables['trip_bookings']['Row'];

export class DatabaseService {
  // Trip Operations
  static async createTrip(tripData: Tables['trips']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .insert(tripData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create trip error:', error);
      throw error;
    }
  }

  static async getUserTrips(userId: string) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select(`
          *,
          trip_places (
            *,
            places (*)
          ),
          trip_activities (*),
          trip_bookings (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get user trips error:', error);
      throw error;
    }
  }

  static async getTripById(tripId: string) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select(`
          *,
          trip_places (
            *,
            places (*)
          ),
          trip_activities (*),
          trip_bookings (*)
        `)
        .eq('id', tripId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get trip by ID error:', error);
      throw error;
    }
  }

  static async updateTrip(tripId: string, updates: Tables['trips']['Update']) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .update(updates)
        .eq('id', tripId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update trip error:', error);
      throw error;
    }
  }

  static async deleteTrip(tripId: string) {
    try {
      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', tripId);

      if (error) throw error;
    } catch (error) {
      console.error('Delete trip error:', error);
      throw error;
    }
  }

  // Place Operations
  static async createPlace(placeData: Tables['places']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('places')
        .insert(placeData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create place error:', error);
      throw error;
    }
  }

  static async getPlaceById(placeId: string) {
    try {
      const { data, error } = await supabase
        .from('places')
        .select('*')
        .eq('id', placeId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get place by ID error:', error);
      throw error;
    }
  }

  static async searchPlaces(query: string, type?: string) {
    try {
      let queryBuilder = supabase
        .from('places')
        .select('*')
        .ilike('name', `%${query}%`);

      if (type) {
        queryBuilder = queryBuilder.eq('type', type);
      }

      const { data, error } = await queryBuilder.limit(20);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Search places error:', error);
      throw error;
    }
  }

  // Trip Places Operations
  static async addPlaceToTrip(tripId: string, placeId: string, order: number, visitDate?: string) {
    try {
      const { data, error } = await supabase
        .from('trip_places')
        .insert({
          trip_id: tripId,
          place_id: placeId,
          order,
          visit_date: visitDate,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Add place to trip error:', error);
      throw error;
    }
  }

  static async removePlaceFromTrip(tripId: string, placeId: string) {
    try {
      const { error } = await supabase
        .from('trip_places')
        .delete()
        .eq('trip_id', tripId)
        .eq('place_id', placeId);

      if (error) throw error;
    } catch (error) {
      console.error('Remove place from trip error:', error);
      throw error;
    }
  }

  // Favorites Operations
  static async addToFavorites(userId: string, placeId: string) {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .insert({
          user_id: userId,
          place_id: placeId,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Add to favorites error:', error);
      throw error;
    }
  }

  static async removeFromFavorites(userId: string, placeId: string) {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('place_id', placeId);

      if (error) throw error;
    } catch (error) {
      console.error('Remove from favorites error:', error);
      throw error;
    }
  }

  static async getUserFavorites(userId: string) {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          *,
          places (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get user favorites error:', error);
      throw error;
    }
  }

  // Trip Activities Operations
  static async createTripActivity(activityData: Tables['trip_activities']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('trip_activities')
        .insert(activityData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create trip activity error:', error);
      throw error;
    }
  }

  static async getTripActivities(tripId: string) {
    try {
      const { data, error } = await supabase
        .from('trip_activities')
        .select('*')
        .eq('trip_id', tripId)
        .order('start_time', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get trip activities error:', error);
      throw error;
    }
  }

  static async updateTripActivity(activityId: string, updates: Tables['trip_activities']['Update']) {
    try {
      const { data, error } = await supabase
        .from('trip_activities')
        .update(updates)
        .eq('id', activityId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update trip activity error:', error);
      throw error;
    }
  }

  static async deleteTripActivity(activityId: string) {
    try {
      const { error } = await supabase
        .from('trip_activities')
        .delete()
        .eq('id', activityId);

      if (error) throw error;
    } catch (error) {
      console.error('Delete trip activity error:', error);
      throw error;
    }
  }

  // Trip Bookings Operations
  static async createTripBooking(bookingData: Tables['trip_bookings']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('trip_bookings')
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create trip booking error:', error);
      throw error;
    }
  }

  static async getTripBookings(tripId: string) {
    try {
      const { data, error } = await supabase
        .from('trip_bookings')
        .select('*')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get trip bookings error:', error);
      throw error;
    }
  }

  static async updateTripBooking(bookingId: string, updates: Tables['trip_bookings']['Update']) {
    try {
      const { data, error } = await supabase
        .from('trip_bookings')
        .update(updates)
        .eq('id', bookingId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update trip booking error:', error);
      throw error;
    }
  }

  static async deleteTripBooking(bookingId: string) {
    try {
      const { error } = await supabase
        .from('trip_bookings')
        .delete()
        .eq('id', bookingId);

      if (error) throw error;
    } catch (error) {
      console.error('Delete trip booking error:', error);
      throw error;
    }
  }
}