import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../../../lib/auth";
import { DatabaseService } from "../../../../../lib/database";
import { publicProcedure } from "../../../create-context";

const profileSchema = z.object({
  // No input needed - we'll get user from Supabase session
});

export const profileProcedure = publicProcedure
  .input(profileSchema)
  .query(async ({ input }) => {
    try {
      // Get current user from Supabase session
      const user = await AuthService.getCurrentUser();
      
      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Not authenticated",
        });
      }
      
      // Get user's trips and favorites
      const [trips, favorites] = await Promise.all([
        DatabaseService.getUserTrips(user.id),
        DatabaseService.getUserFavorites(user.id),
      ]);
      
      // Return user profile with full details
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        provider: user.provider,
        created_at: user.created_at,
        trips_count: user.trips_count,
        countries_visited: user.countries_visited,
        total_distance: user.total_distance,
        trips: trips || [],
        favorites: favorites || [],
      };
    } catch (error: any) {
      console.error('Profile error:', error);
      
      if (error instanceof TRPCError) {
        throw error;
      }
      
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch profile",
      });
    }
  });