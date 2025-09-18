import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { TRPCError } from "@trpc/server";

const profileSchema = z.object({
  token: z.string(),
});

export const profileProcedure = publicProcedure
  .input(profileSchema)
  .query(async ({ input }) => {
    const { token } = input;
    
    // In a real app, you would:
    // 1. Verify JWT token
    // 2. Extract user ID from token
    // 3. Fetch user from database
    
    if (!token.startsWith('jwt_')) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid token",
      });
    }
    
    // Simulate user profile
    const user = {
      id: Math.random().toString(36).substr(2, 9),
      email: "user@example.com",
      name: "John Doe",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      createdAt: new Date().toISOString(),
      tripsCount: 12,
      countriesVisited: 8,
      totalDistance: 25000,
    };
    
    return user;
  });