import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../../../lib/auth";
import { publicProcedure } from "../../../create-context";

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginProcedure = publicProcedure
  .input(loginSchema)
  .mutation(async ({ input }) => {
    const { email, password } = input;
    
    try {
      // Login with Supabase
      const result = await AuthService.loginWithEmail(
        email.toLowerCase(),
        password
      );
      
      if (!result.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }
      
      return {
        user: result.user,
        session: result.session,
        message: "Login successful",
      };
    } catch (error: any) {
      console.error('Login error:', error);
      
      if (error.message?.includes('Invalid login credentials')) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }
      
      if (error.message?.includes('Email not confirmed')) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Please verify your email address before signing in",
        });
      }
      
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message || "An error occurred during login",
      });
    }
  });