import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { TRPCError } from "@trpc/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const loginProcedure = publicProcedure
  .input(loginSchema)
  .mutation(async ({ input }) => {
    const { email, password } = input;
    
    // In a real app, you would:
    // 1. Find user by email
    // 2. Verify password hash
    // 3. Generate JWT token
    
    // For demo purposes, accept any valid email/password combo
    if (password.length < 6) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid credentials",
      });
    }
    
    const user = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      createdAt: new Date().toISOString(),
    };
    
    const token = `jwt_${Math.random().toString(36).substr(2, 20)}`;
    
    return {
      user,
      token,
      message: "Login successful",
    };
  });