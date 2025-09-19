import { createTRPCRouter } from "./create-context";
import { aiTravelRouter } from "./routes/ai-travel";
import { googleAuthProcedure } from "./routes/auth/google/route";
import { loginProcedure } from "./routes/auth/login/route";
import { profileProcedure } from "./routes/auth/profile/route";
import { registerProcedure } from "./routes/auth/register/route";
import hiRoute from "./routes/example/hi/route";
import { placesRouter } from "./routes/places";
import { tripsRouter } from "./routes/trips";
import { weatherRouter } from "./routes/weather";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  auth: createTRPCRouter({
    register: registerProcedure,
    login: loginProcedure,
    googleAuth: googleAuthProcedure,
    profile: profileProcedure,
  }),
  aiTravel: aiTravelRouter,
  trips: tripsRouter,
  places: placesRouter,
  weather: weatherRouter,
});

export type AppRouter = typeof appRouter;