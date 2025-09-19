import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { WeatherService } from "../../../lib/services/weather";
import { createTRPCRouter, publicProcedure } from "../create-context";

const getCurrentWeatherSchema = z.object({
  lat: z.number(),
  lon: z.number(),
});

const getForecastSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  timesteps: z.array(z.enum(['1m', '1h', '1d'])).default(['1h', '1d']),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

const getTripWeatherSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  startDate: z.string(),
  endDate: z.string(),
});

const getAlertsSchema = z.object({
  lat: z.number(),
  lon: z.number(),
});

export const weatherRouter = createTRPCRouter({
  // Get current weather
  getCurrent: publicProcedure
    .input(getCurrentWeatherSchema)
    .query(async ({ input }) => {
      try {
        const weather = await WeatherService.getCurrentWeather(input.lat, input.lon);
        
        // Add additional information
        const description = WeatherService.getWeatherDescription(weather.values.weatherCode);
        const icon = WeatherService.getWeatherIcon(weather.values.weatherCode);
        const recommendation = WeatherService.getTravelRecommendation(weather);
        
        return {
          ...weather,
          description,
          icon,
          recommendation,
        };
      } catch (error: any) {
        console.error('Get current weather error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get current weather",
        });
      }
    }),

  // Get weather forecast
  getForecast: publicProcedure
    .input(getForecastSchema)
    .query(async ({ input }) => {
      try {
        const forecast = await WeatherService.getWeatherForecast(
          input.lat,
          input.lon,
          input.timesteps,
          input.startTime,
          input.endTime
        );

        // Add descriptions and icons to forecast data
        const enhancedForecast = {
          ...forecast,
          timelines: {
            ...forecast.timelines,
            hourly: forecast.timelines.hourly?.map(item => ({
              ...item,
              description: WeatherService.getWeatherDescription(item.values.weatherCode),
              icon: WeatherService.getWeatherIcon(item.values.weatherCode),
            })),
            daily: forecast.timelines.daily?.map(item => ({
              ...item,
              description: WeatherService.getWeatherDescription(item.values.weatherCode),
              icon: WeatherService.getWeatherIcon(item.values.weatherCode),
              recommendation: WeatherService.getTravelRecommendation(item),
            })),
          },
        };

        return enhancedForecast;
      } catch (error: any) {
        console.error('Get weather forecast error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get weather forecast",
        });
      }
    }),

  // Get weather for trip dates
  getTripWeather: publicProcedure
    .input(getTripWeatherSchema)
    .query(async ({ input }) => {
      try {
        const weather = await WeatherService.getTripWeather(
          input.lat,
          input.lon,
          input.startDate,
          input.endDate
        );

        // Add descriptions and recommendations
        const enhancedWeather = {
          ...weather,
          timelines: {
            ...weather.timelines,
            daily: weather.timelines.daily?.map(item => ({
              ...item,
              description: WeatherService.getWeatherDescription(item.values.weatherCode),
              icon: WeatherService.getWeatherIcon(item.values.weatherCode),
              recommendation: WeatherService.getTravelRecommendation(item),
            })),
          },
        };

        return enhancedWeather;
      } catch (error: any) {
        console.error('Get trip weather error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get trip weather",
        });
      }
    }),

  // Get weather alerts
  getAlerts: publicProcedure
    .input(getAlertsSchema)
    .query(async ({ input }) => {
      try {
        const alerts = await WeatherService.getWeatherAlerts(input.lat, input.lon);
        return alerts;
      } catch (error: any) {
        console.error('Get weather alerts error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get weather alerts",
        });
      }
    }),

  // Get weather description from code
  getDescription: publicProcedure
    .input(z.object({ weatherCode: z.number() }))
    .query(async ({ input }) => {
      try {
        const description = WeatherService.getWeatherDescription(input.weatherCode);
        const icon = WeatherService.getWeatherIcon(input.weatherCode);
        
        return {
          description,
          icon,
        };
      } catch (error: any) {
        console.error('Get weather description error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get weather description",
        });
      }
    }),

  // Convert temperature
  convertTemperature: publicProcedure
    .input(z.object({
      celsius: z.number(),
      to: z.enum(['fahrenheit', 'kelvin']).default('fahrenheit'),
    }))
    .query(async ({ input }) => {
      try {
        const converted = WeatherService.convertTemperature(input.celsius, input.to);
        return {
          original: input.celsius,
          converted,
          unit: input.to,
        };
      } catch (error: any) {
        console.error('Convert temperature error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to convert temperature",
        });
      }
    }),

  // Get travel recommendation based on weather
  getTravelRecommendation: publicProcedure
    .input(z.object({
      temperature: z.number(),
      precipitationProbability: z.number(),
      windSpeed: z.number(),
      weatherCode: z.number(),
    }))
    .query(async ({ input }) => {
      try {
        const weatherData = {
          values: {
            temperature: input.temperature,
            precipitationProbability: input.precipitationProbability,
            windSpeed: input.windSpeed,
            weatherCode: input.weatherCode,
            temperatureApparent: input.temperature,
            humidity: 50, // Default values for missing data
            windDirection: 0,
            precipitationType: 0,
            cloudCover: 50,
            visibility: 10,
            uvIndex: 5,
          },
          time: new Date().toISOString(),
        };

        const recommendation = WeatherService.getTravelRecommendation(weatherData);
        return recommendation;
      } catch (error: any) {
        console.error('Get travel recommendation error:', error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to get travel recommendation",
        });
      }
    }),
});