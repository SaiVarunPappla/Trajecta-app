import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../../../lib/auth";
import { publicProcedure } from "../../../create-context";

const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
});

export const registerProcedure = publicProcedure
  .input(registerSchema)
  .mutation(async ({ input }) => {
    const { email, password, name } = input;
    
    try {
      // Register with Supabase
      const result = await AuthService.registerWithEmail(
        email.toLowerCase(),
        password,
        name.trim()
      );
      
      if (!result.user) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user account",
        });
      }
      
      return {
        user: result.user,
        session: result.session,
        message: "User registered successfully. Please check your email to verify your account.",
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      
      if (error.message?.includes('already registered')) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "A user with this email already exists",
        });
      }
      
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message || "An error occurred during registration",
      });
    }
  });