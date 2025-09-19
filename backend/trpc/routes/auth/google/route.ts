import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { AuthService } from "../../../../../lib/auth";
import { publicProcedure } from "../../../create-context";

const googleAuthSchema = z.object({
  // This will be handled by the client-side Google Sign-In
  // The actual Google authentication happens in the AuthService
});

export const googleAuthProcedure = publicProcedure
  .input(googleAuthSchema)
  .mutation(async ({ input }) => {
    try {
      // Google authentication is handled client-side with Supabase
      // This endpoint can be used for additional server-side processing if needed
      const result = await AuthService.signInWithGoogle();
      
      if (!result.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Google authentication failed",
        });
      }
      
      return {
        user: result.user,
        session: result.session,
        message: "Google authentication successful",
      };
    } catch (error: any) {
      console.error('Google auth error:', error);
      
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message || "Google authentication failed",
      });
    }
  });