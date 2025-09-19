import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../lib/auth";
import { DatabaseService } from "../../../lib/database";
import { AIService } from "../../../lib/services/ai";
import { MapsService } from "../../../lib/services/maps";
import { createTRPCRouter, publicProcedure } from "../create-context";

const searchPlacesSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }).optional(),
  radius: z.number().default(5000),
  type: z.string().optional(),
});

const getNearbyPlacesSchema = z.object({
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  type: z.string(),
  radius: z.number().default(5000),
});

const getPlaceDetailsSchema = z.object({
  placeId: z.string(),
});

const createPlaceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  address: z.string().optional(),
  type: z.string(),
  rating: z.number().optional(),
  image_url: z.string().optional(),
  place_id: z.string().optional(),
  phone_number: z.string().optional(),
  website: z.string().optional(),
  opening_hours: z.string().optional(),
  price_level: z.number().optional(),
  reviews: z.string().optional(),
  photos: z.string().optional(),
  amenities: z.string().optional(),
});

const getRecommendationsSchema = z.object({
  destination: z.string(),
  category: z.string(),
  preferences: z.array(z.string()).optional(),
});

export const placesRouter = createTRPCRouter({
  // Search places using Google Places API
  search: publicProcedure
    .input(searchPlacesSchema)
    .query(async ({ input }) => {
      try {
        const places = await MapsService.searchPlaces(
          input.query,
          input.location,
          input.radius
        );

        return places;
      } catch (error: any) {
        console.error('Search places error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to search places",
        });
      }
    }),

  // Get nearby places
  getNearby: publicProcedure
    .input(getNearbyPlacesSchema)
    .query(async ({ input }) => {
      try {
        const places = await MapsService.getNearbyPlaces(
          input.location,
          input.type,
          input.radius
        );

        return places;
      } catch (error: any) {
        console.error('Get nearby places error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get nearby places",
        });
      }
    }),

  // Get place details from Google Places API
  getDetails: publicProcedure
    .input(getPlaceDetailsSchema)
    .query(async ({ input }) => {
      try {
        const placeDetails = await MapsService.getPlaceDetails(input.placeId);
        return placeDetails;
      } catch (error: any) {
        console.error('Get place details error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get place details",
        });
      }
    }),

  // Create a new place in our database
  create: publicProcedure
    .input(createPlaceSchema)
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const place = await DatabaseService.createPlace(input);
        return place;
      } catch (error: any) {
        console.error('Create place error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to create place",
        });
      }
    }),

  // Get place by ID from our database
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      try {
        const place = await DatabaseService.getPlaceById(input.id);
        return place;
      } catch (error: any) {
        console.error('Get place by ID error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get place",
        });
      }
    }),

  // Search places in our database
  searchDatabase: publicProcedure
    .input(z.object({
      query: z.string(),
      type: z.string().optional(),
    }))
    .query(async ({ input }) => {
      try {
        const places = await DatabaseService.searchPlaces(input.query, input.type);
        return places;
      } catch (error: any) {
        console.error('Search database places error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to search places",
        });
      }
    }),

  // Get AI recommendations for places
  getRecommendations: publicProcedure
    .input(getRecommendationsSchema)
    .query(async ({ input }) => {
      try {
        const recommendations = await AIService.getPlaceRecommendations(
          input.destination,
          input.category,
          input.preferences
        );

        return recommendations;
      } catch (error: any) {
        console.error('Get place recommendations error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get recommendations",
        });
      }
    }),

  // Add place to favorites
  addToFavorites: publicProcedure
    .input(z.object({ placeId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const favorite = await DatabaseService.addToFavorites(user.id, input.placeId);
        return favorite;
      } catch (error: any) {
        console.error('Add to favorites error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to add to favorites",
        });
      }
    }),

  // Remove place from favorites
  removeFromFavorites: publicProcedure
    .input(z.object({ placeId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        await DatabaseService.removeFromFavorites(user.id, input.placeId);
        return { success: true };
      } catch (error: any) {
        console.error('Remove from favorites error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to remove from favorites",
        });
      }
    }),

  // Get user's favorite places
  getFavorites: publicProcedure
    .query(async () => {
      try {
        const user = await AuthService.getCurrentUser();
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const favorites = await DatabaseService.getUserFavorites(user.id);
        return favorites;
      } catch (error: any) {
        console.error('Get favorites error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get favorites",
        });
      }
    }),

  // Get photo URL from Google Places
  getPhotoUrl: publicProcedure
    .input(z.object({
      photoReference: z.string(),
      maxWidth: z.number().default(400),
    }))
    .query(async ({ input }) => {
      try {
        const photoUrl = MapsService.getPhotoUrl(input.photoReference, input.maxWidth);
        return { url: photoUrl };
      } catch (error: any) {
        console.error('Get photo URL error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get photo URL",
        });
      }
    }),

  // Geocode address
  geocode: publicProcedure
    .input(z.object({ address: z.string() }))
    .query(async ({ input }) => {
      try {
        const result = await MapsService.geocodeAddress(input.address);
        return result;
      } catch (error: any) {
        console.error('Geocode error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to geocode address",
        });
      }
    }),

  // Reverse geocode coordinates
  reverseGeocode: publicProcedure
    .input(z.object({
      lat: z.number(),
      lng: z.number(),
    }))
    .query(async ({ input }) => {
      try {
        const address = await MapsService.reverseGeocode(input.lat, input.lng);
        return { address };
      } catch (error: any) {
        console.error('Reverse geocode error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to reverse geocode",
        });
      }
    }),

  // Get directions between two points
  getDirections: publicProcedure
    .input(z.object({
      origin: z.union([
        z.string(),
        z.object({ lat: z.number(), lng: z.number() })
      ]),
      destination: z.union([
        z.string(),
        z.object({ lat: z.number(), lng: z.number() })
      ]),
      mode: z.enum(['driving', 'walking', 'bicycling', 'transit']).default('driving'),
    }))
    .query(async ({ input }) => {
      try {
        const directions = await MapsService.getDirections(
          input.origin,
          input.destination,
          input.mode
        );
        return directions;
      } catch (error: any) {
        console.error('Get directions error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get directions",
        });
      }
    }),
});