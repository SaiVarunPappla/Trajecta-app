import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../lib/auth";
import { DatabaseService } from "../../../lib/database";
import { AIService } from "../../../lib/services/ai";
import { MapsService } from "../../../lib/services/maps";
import { WeatherService } from "../../../lib/services/weather";
import { createTRPCRouter, publicProcedure } from "../create-context";

const createTripSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  destination: z.string().min(1, "Destination is required"),
  start_date: z.string(),
  end_date: z.string(),
  budget: z.number().optional(),
  currency: z.string().default("USD"),
  from_location: z.string().optional(),
  travel_mode: z.string().optional(),
  duration: z.string().optional(),
  group_size: z.number().default(1),
  group_type: z.string().optional(),
  preferences: z.array(z.string()).optional(),
  budget_range: z.enum(["budget", "mid_range", "luxury"]).optional(),
});

const updateTripSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  description: z.string().optional(),
  destination: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  budget: z.number().optional(),
  currency: z.string().optional(),
  status: z.string().optional(),
  from_location: z.string().optional(),
  travel_mode: z.string().optional(),
  duration: z.string().optional(),
  group_size: z.number().optional(),
  group_type: z.string().optional(),
  preferences: z.array(z.string()).optional(),
  budget_range: z.enum(["budget", "mid_range", "luxury"]).optional(),
});

const generateItinerarySchema = z.object({
  destination: z.string(),
  from_location: z.string().optional(),
  start_date: z.string(),
  end_date: z.string(),
  budget: z.number().optional(),
  currency: z.string().default("USD"),
  group_size: z.number().default(1),
  group_type: z.string().optional(),
  preferences: z.array(z.string()).optional(),
  budget_range: z.enum(["budget", "mid_range", "luxury"]).optional(),
  travel_mode: z.string().optional(),
  duration: z.string().optional(),
});

export const tripsRouter = createTRPCRouter({
  // Create a new trip
  create: publicProcedure
    .input(createTripSchema)
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        // Get weather data for the destination
        let weatherData = null;
        try {
          const location = await MapsService.geocodeAddress(input.destination);
          const weather = await WeatherService.getTripWeather(
            location.lat,
            location.lng,
            input.start_date,
            input.end_date
          );
          weatherData = JSON.stringify(weather);
        } catch (error) {
          console.warn('Failed to get weather data:', error);
        }

        const tripData = {
          ...input,
          to_location: input.destination, // Use destination as to_location
          user_id: user.id,
          preferences: input.preferences ? JSON.stringify(input.preferences) : null,
          weather_data: weatherData,
        };

        const trip = await DatabaseService.createTrip(tripData);
        return trip;
      } catch (error: any) {
        console.error('Create trip error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to create trip",
        });
      }
    }),

  // Get user's trips
  getUserTrips: publicProcedure
    .query(async () => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const trips = await DatabaseService.getUserTrips(user.id);
        return trips;
      } catch (error: any) {
        console.error('Get user trips error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to fetch trips",
        });
      }
    }),

  // Get trip by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const trip = await DatabaseService.getTripById(input.id);
        
        // Check if user owns this trip
        if (trip.user_id !== user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied",
          });
        }

        return trip;
      } catch (error: any) {
        console.error('Get trip by ID error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to fetch trip",
        });
      }
    }),

  // Update trip
  update: publicProcedure
    .input(updateTripSchema)
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { id, ...updates } = input;
        
        // Check if user owns this trip
        const existingTrip = await DatabaseService.getTripById(id);
        if (existingTrip.user_id !== user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied",
          });
        }

        const updatedTrip = await DatabaseService.updateTrip(id, {
          ...updates,
          preferences: updates.preferences ? JSON.stringify(updates.preferences) : undefined,
        });

        return updatedTrip;
      } catch (error: any) {
        console.error('Update trip error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to update trip",
        });
      }
    }),

  // Delete trip
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        // Check if user owns this trip
        const existingTrip = await DatabaseService.getTripById(input.id);
        if (existingTrip.user_id !== user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied",
          });
        }

        await DatabaseService.deleteTrip(input.id);
        return { success: true };
      } catch (error: any) {
        console.error('Delete trip error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to delete trip",
        });
      }
    }),

  // Generate AI itinerary
  generateItinerary: publicProcedure
    .input(generateItinerarySchema)
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const itinerary = await AIService.generateTripItinerary({
          ...input,
          startDate: input.start_date,
          endDate: input.end_date,
          groupSize: input.group_size,
          fromLocation: input.from_location,
        });
        return itinerary;
      } catch (error: any) {
        console.error('Generate itinerary error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to generate itinerary",
        });
      }
    }),

  // Add place to trip
  addPlace: publicProcedure
    .input(z.object({
      tripId: z.string(),
      placeId: z.string(),
      order: z.number(),
      visitDate: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        // Check if user owns this trip
        const trip = await DatabaseService.getTripById(input.tripId);
        if (trip.user_id !== user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied",
          });
        }

        const tripPlace = await DatabaseService.addPlaceToTrip(
          input.tripId,
          input.placeId,
          input.order,
          input.visitDate
        );

        return tripPlace;
      } catch (error: any) {
        console.error('Add place to trip error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to add place to trip",
        });
      }
    }),

  // Remove place from trip
  removePlace: publicProcedure
    .input(z.object({
      tripId: z.string(),
      placeId: z.string(),
    }))
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        // Check if user owns this trip
        const trip = await DatabaseService.getTripById(input.tripId);
        if (trip.user_id !== user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied",
          });
        }

        await DatabaseService.removePlaceFromTrip(input.tripId, input.placeId);
        return { success: true };
      } catch (error: any) {
        console.error('Remove place from trip error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to remove place from trip",
        });
      }
    }),
});