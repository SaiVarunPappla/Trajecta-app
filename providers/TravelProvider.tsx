import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { trpc } from '../lib/trpc';
import { useAuth } from './AuthProvider';

interface Trip {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  duration?: string;
  group_size: number;
  budget?: number;
  currency: string;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  ai_itinerary?: string;
  weather_data?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

interface Place {
  id: string;
  name: string;
  description?: string;
  latitude: number;
  longitude: number;
  address?: string;
  type: string;
  rating?: number;
  image_url?: string;
}

interface Favorite {
  id: string;
  user_id: string;
  place_id: string;
  created_at: string;
  places: Place;
}

interface TravelState {
  currentTrip: Trip | null;
  trips: Trip[];
  favorites: Favorite[];
  isLoading: boolean;
  error: string | null;
}

export const [TravelProvider, useTravelStore] = createContextHook(() => {
  const { user } = useAuth();
  const [state, setState] = useState<TravelState>({
    currentTrip: null,
    trips: [],
    favorites: [],
    isLoading: false,
    error: null,
  });

  // tRPC queries
  const tripsQuery = trpc.trips.getUserTrips.useQuery(undefined, {
    enabled: !!user,
  });

  const favoritesQuery = trpc.places.getFavorites.useQuery(undefined, {
    enabled: !!user,
  });

  // Update state when queries succeed
  useEffect(() => {
    if (tripsQuery.data) {
      setState(prev => ({ ...prev, trips: tripsQuery.data || [] }));
    }
  }, [tripsQuery.data]);

  useEffect(() => {
    if (favoritesQuery.data) {
      setState(prev => ({ ...prev, favorites: favoritesQuery.data || [] }));
    }
  }, [favoritesQuery.data]);

  useEffect(() => {
    const error = tripsQuery.error || favoritesQuery.error;
    if (error) {
      setState(prev => ({ ...prev, error: error.message }));
    }
  }, [tripsQuery.error, favoritesQuery.error]);

  // tRPC mutations
  const createTripMutation = trpc.trips.create.useMutation();
  const updateTripMutation = trpc.trips.update.useMutation();
  const deleteTripMutation = trpc.trips.delete.useMutation();
  const addToFavoritesMutation = trpc.places.addToFavorites.useMutation();
  const removeFromFavoritesMutation = trpc.places.removeFromFavorites.useMutation();

  // Handle mutation results
  useEffect(() => {
    if (createTripMutation.data) {
      setState(prev => ({ 
        ...prev, 
        trips: [createTripMutation.data, ...prev.trips],
        currentTrip: createTripMutation.data 
      }));
      tripsQuery.refetch();
    }
  }, [createTripMutation.data]);

  useEffect(() => {
    if (updateTripMutation.data) {
      setState(prev => ({
        ...prev,
        trips: prev.trips.map(trip => trip.id === updateTripMutation.data.id ? updateTripMutation.data : trip),
        currentTrip: prev.currentTrip?.id === updateTripMutation.data.id ? updateTripMutation.data : prev.currentTrip,
      }));
      tripsQuery.refetch();
    }
  }, [updateTripMutation.data]);

  useEffect(() => {
    if (deleteTripMutation.isSuccess) {
      tripsQuery.refetch();
    }
  }, [deleteTripMutation.isSuccess]);

  useEffect(() => {
    if (addToFavoritesMutation.isSuccess || removeFromFavoritesMutation.isSuccess) {
      favoritesQuery.refetch();
    }
  }, [addToFavoritesMutation.isSuccess, removeFromFavoritesMutation.isSuccess]);

  useEffect(() => {
    const error = createTripMutation.error || updateTripMutation.error || deleteTripMutation.error || 
                  addToFavoritesMutation.error || removeFromFavoritesMutation.error;
    if (error) {
      setState(prev => ({ ...prev, error: error.message }));
    }
  }, [createTripMutation.error, updateTripMutation.error, deleteTripMutation.error, 
      addToFavoritesMutation.error, removeFromFavoritesMutation.error]);

  // Update loading state based on queries
  useEffect(() => {
    const isLoading = tripsQuery.isLoading || favoritesQuery.isLoading;
    setState(prev => ({ ...prev, isLoading }));
  }, [tripsQuery.isLoading, favoritesQuery.isLoading]);

  // Actions
  const createTrip = useCallback(async (tripData: {
    title: string;
    destination: string;
    start_date: string;
    end_date: string;
    budget?: number;
    currency?: string;
    group_size?: number;
    preferences?: string[];
    budget_range?: 'budget' | 'mid_range' | 'luxury';
  }) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      await createTripMutation.mutateAsync({
        ...tripData,
        currency: tripData.currency || 'USD',
        group_size: tripData.group_size || 1,
      });
    } catch (error) {
      console.error('Error creating trip:', error);
      throw error;
    }
  }, [user, createTripMutation]);

  const updateTrip = useCallback(async (tripId: string, updates: Partial<Trip>) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      await updateTripMutation.mutateAsync({
        id: tripId,
        ...updates,
      });
    } catch (error) {
      console.error('Error updating trip:', error);
      throw error;
    }
  }, [user, updateTripMutation]);

  const deleteTrip = useCallback(async (tripId: string) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      await deleteTripMutation.mutateAsync({ id: tripId });
    } catch (error) {
      console.error('Error deleting trip:', error);
      throw error;
    }
  }, [user, deleteTripMutation]);

  const setCurrentTrip = useCallback((trip: Trip | null) => {
    setState(prev => ({ ...prev, currentTrip: trip }));
  }, []);

  const addToFavorites = useCallback(async (placeId: string) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      await addToFavoritesMutation.mutateAsync({ placeId });
    } catch (error) {
      console.error('Error adding to favorites:', error);
      throw error;
    }
  }, [user, addToFavoritesMutation]);

  const removeFromFavorites = useCallback(async (placeId: string) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      await removeFromFavoritesMutation.mutateAsync({ placeId });
    } catch (error) {
      console.error('Error removing from favorites:', error);
      throw error;
    }
  }, [user, removeFromFavoritesMutation]);

  const isFavorite = useCallback((placeId: string) => {
    return state.favorites.some(fav => fav.place_id === placeId);
  }, [state.favorites]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const contextValue = useMemo(() => ({
    ...state,
    createTrip,
    updateTrip,
    deleteTrip,
    setCurrentTrip,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    clearError,
    // Expose mutation states for UI feedback
    isCreatingTrip: createTripMutation.isPending,
    isUpdatingTrip: updateTripMutation.isPending,
    isDeletingTrip: deleteTripMutation.isPending,
    isAddingToFavorites: addToFavoritesMutation.isPending,
    isRemovingFromFavorites: removeFromFavoritesMutation.isPending,
  }), [
    state,
    createTrip,
    updateTrip,
    deleteTrip,
    setCurrentTrip,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    clearError,
    createTripMutation.isPending,
    updateTripMutation.isPending,
    deleteTripMutation.isPending,
    addToFavoritesMutation.isPending,
    removeFromFavoritesMutation.isPending,
  ]);

  return contextValue;
});