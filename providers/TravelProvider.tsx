import { useState, useEffect, useCallback, useMemo } from 'react';
import createContextHook from '@nkzw/create-context-hook';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: {
    currency: string;
    language: string;
    notifications: boolean;
  };
}

interface Trip {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  duration: string;
  currentDay: number;
  travelers: number;
  budget: string;
  status: 'planning' | 'active' | 'completed' | 'canceled';
  itinerary?: string;
}

interface Review {
  id: string;
  tripId: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface TravelState {
  user: User | null;
  currentTrip: Trip | null;
  savedTrips: Trip[];
  favorites: string[];
  reviews: Review[];
  isLoading: boolean;
}

export const [TravelProvider, useTravelStore] = createContextHook(() => {
  const [state, setState] = useState<TravelState>({
    user: null,
    currentTrip: {
      id: '1',
      destination: 'Tokyo, Japan',
      startDate: '2024-12-20',
      endDate: '2024-12-27',
      duration: '7 days',
      currentDay: 3,
      travelers: 2,
      budget: 'mid',
      status: 'active',
    },
    savedTrips: [],
    favorites: [],
    reviews: [],
    isLoading: false,
  });



  const loadUserData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      // Mock data loading - replace with actual storage implementation
      console.log('Loading user data...');
      
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const saveTrip = useCallback(async (trip: Trip) => {
    try {
      const updatedTrips = [...state.savedTrips, trip];
      setState(prev => ({ ...prev, savedTrips: updatedTrips }));
      console.log('Trip saved:', trip);
    } catch (error) {
      console.error('Error saving trip:', error);
    }
  }, [state.savedTrips]);

  const updateCurrentTrip = useCallback((trip: Trip) => {
    setState(prev => ({ ...prev, currentTrip: trip }));
  }, []);

  const cancelCurrentTrip = useCallback(() => {
    setState(prev => {
      const current = prev.currentTrip;
      if (!current) return prev;
      const canceled: Trip = { ...current, status: 'canceled' };
      return { ...prev, currentTrip: null, savedTrips: [...prev.savedTrips, canceled] };
    });
  }, []);

  const addReview = useCallback((tripId: string, rating: number, text: string) => {
    const sanitized = (text ?? '').toString().slice(0, 500);
    const review: Review = {
      id: String(Date.now()),
      tripId,
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      text: sanitized,
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({ ...prev, reviews: [...prev.reviews, review] }));
  }, []);

  const addToFavorites = useCallback(async (placeId: string) => {
    try {
      const updatedFavorites = [...state.favorites, placeId];
      setState(prev => ({ ...prev, favorites: updatedFavorites }));
      console.log('Added to favorites:', placeId);
    } catch (error) {
      console.error('Error adding to favorites:', error);
    }
  }, [state.favorites]);

  const removeFromFavorites = useCallback(async (placeId: string) => {
    try {
      const updatedFavorites = state.favorites.filter(id => id !== placeId);
      setState(prev => ({ ...prev, favorites: updatedFavorites }));
      console.log('Removed from favorites:', placeId);
    } catch (error) {
      console.error('Error removing from favorites:', error);
    }
  }, [state.favorites]);

  const updateUser = useCallback(async (userData: Partial<User>) => {
    try {
      const updatedUser = { ...state.user, ...userData } as User;
      setState(prev => ({ ...prev, user: updatedUser }));
      console.log('User updated:', updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  }, [state.user]);

  const contextValue = useMemo(() => ({
    ...state,
    saveTrip,
    updateCurrentTrip,
    cancelCurrentTrip,
    addReview,
    addToFavorites,
    removeFromFavorites,
    updateUser,
    loadUserData,
  }), [state, saveTrip, updateCurrentTrip, cancelCurrentTrip, addReview, addToFavorites, removeFromFavorites, updateUser, loadUserData]);

  return contextValue;
});