import { GoogleGenerativeAI } from '@google/generative-ai';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { AuthService } from '../../../../lib/auth';
import { DatabaseService } from '../../../../lib/database';
import { publicProcedure } from '../../create-context';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

// Input validation schemas
const TripPlanningInputSchema = z.object({
  fromLocation: z.string().min(1, 'Departure location is required'),
  toLocation: z.string().min(1, 'Destination is required'),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  budget: z.number().positive().optional(),
  currency: z.string().default('USD'),
  travelMode: z.enum(['flight', 'train', 'car', 'bus', 'mixed']).optional(),
  duration: z.enum(['weekend', 'long_holiday', 'workation']).optional(),
  groupSize: z.number().int().positive().default(1),
  groupType: z.enum(['solo', 'couple', 'family', 'friends', 'corporate']).optional(),
  preferences: z.array(z.string()).optional(),
  budgetRange: z.enum(['budget', 'mid_range', 'luxury']).optional(),
  // Removed token as we'll use session-based auth
});

const LocationSuggestionSchema = z.object({
  query: z.string().min(1),
  type: z.enum(['destination', 'departure']).default('destination'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

const WeatherQuerySchema = z.object({
  location: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

const EmergencyAssistSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  type: z.enum(['hospital', 'police', 'embassy', 'general']).default('general'),
});

// Generate comprehensive AI travel itinerary
export const generateItineraryProcedure = publicProcedure
  .input(TripPlanningInputSchema)
  .mutation(async ({ input }) => {
    try {
      // Get current user
      const user = await AuthService.getCurrentUser();
      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authenticated',
        });
      }

      const {
        fromLocation,
        toLocation,
        startDate,
        endDate,
        budget,
        currency,
        travelMode,
        groupSize,
        groupType,
        preferences,
        budgetRange,
      } = input;

      // Calculate trip duration
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

      // Create comprehensive prompt for Gemini AI
      const prompt = `Create a detailed ${days}-day travel itinerary with the following requirements:

**Trip Details:**
- From: ${fromLocation}
- To: ${toLocation}
- Dates: ${start.toDateString()} to ${end.toDateString()}
- Group: ${groupSize} ${groupType || 'travelers'}
- Budget: ${budget ? `${budget} ${currency}` : budgetRange || 'flexible'}
- Transport: ${travelMode || 'any'}
- Preferences: ${preferences?.join(', ') || 'general sightseeing'}

**Required Output Format (JSON):**
{
  "tripTitle": "Trip name",
  "totalEstimatedCost": number,
  "dailyItinerary": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "theme": "Arrival & City Center",
      "activities": [
        {
          "time": "09:00",
          "title": "Activity name",
          "description": "Detailed description",
          "location": "Specific address or landmark",
          "duration": "2 hours",
          "estimatedCost": number,
          "type": "transport/meal/activity/accommodation",
          "tips": ["Useful tip 1", "Useful tip 2"]
        }
      ],
      "accommodation": {
        "name": "Hotel recommendation",
        "address": "Hotel address",
        "priceRange": "$$-$$$",
        "reasons": ["Why this hotel"]
      }
    }
  ],
  "transportOptions": [
    {
      "mode": "flight/train/bus",
      "provider": "Airline/company name",
      "estimatedCost": number,
      "duration": "travel time",
      "bookingTips": ["How to book", "Best deals"]
    }
  ],
  "packingList": ["Item 1", "Item 2"],
  "budgetBreakdown": {
    "transport": number,
    "accommodation": number,
    "food": number,
    "activities": number,
    "shopping": number,
    "miscellaneous": number
  },
  "localTips": ["Cultural tip 1", "Safety tip 2"],
  "emergencyInfo": {
    "police": "local number",
    "hospital": "nearest hospital",
    "embassy": "embassy contact"
  }
}

Make it practical, budget-conscious, and include hidden gems alongside popular attractions.`;

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      // Try to parse the JSON response
      let itinerary;
      try {
        // Extract JSON from the response (sometimes AI includes extra text)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          itinerary = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch (parseError) {
        // Fallback: create structured response from text
        itinerary = {
          tripTitle: `${toLocation} Adventure`,
          totalEstimatedCost: budget || 1000,
          rawResponse: text,
          error: 'Could not parse structured itinerary, but AI response is available'
        };
      }

      // Save the trip to database
      const trip = await DatabaseService.createTrip({
        title: itinerary.tripTitle || `Trip to ${toLocation}`,
        description: `AI-generated itinerary for ${days} days`,
        destination: toLocation,
        from_location: fromLocation,
        to_location: toLocation,
        start_date: start.toISOString(),
        end_date: end.toISOString(),
        budget: budget || itinerary.totalEstimatedCost,
        currency,
        travel_mode: travelMode,
        group_size: groupSize,
        group_type: groupType,
        preferences: JSON.stringify(preferences || []),
        budget_range: budgetRange,
        ai_itinerary: JSON.stringify(itinerary),
        user_id: user.id,
      });

      return {
        tripId: trip.id,
        itinerary,
        success: true,
      };
    } catch (error) {
      console.error('AI Itinerary Generation Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to generate AI itinerary',
      });
    }
  });

// Get location suggestions using Google Places API
export const getLocationSuggestionsProcedure = publicProcedure
  .input(LocationSuggestionSchema)
  .query(async ({ input }) => {
    try {
      const { query, latitude, longitude } = input;
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        throw new Error('Google Maps API key not configured');
      }

      // Use Google Places Autocomplete API
      let url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${apiKey}`;
      
      // Add location bias if coordinates provided
      if (latitude && longitude) {
        url += `&location=${latitude},${longitude}&radius=50000`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(`Google Places API error: ${data.status}`);
      }

      const suggestions = data.predictions?.map((prediction: any) => ({
        placeId: prediction.place_id,
        description: prediction.description,
        mainText: prediction.structured_formatting?.main_text,
        secondaryText: prediction.structured_formatting?.secondary_text,
        types: prediction.types,
      })) || [];

      return { suggestions, success: true };
    } catch (error) {
      console.error('Location Suggestions Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get location suggestions',
      });
    }
  });

// Get detailed place information
export const getPlaceDetailsProcedure = publicProcedure
  .input(z.object({ placeId: z.string() }))
  .query(async ({ input }) => {
    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${input.placeId}&fields=name,formatted_address,geometry,rating,price_level,photos,opening_hours,formatted_phone_number,website&key=${apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Places API error: ${data.status}`);
      }

      return {
        place: data.result,
        success: true,
      };
    } catch (error) {
      console.error('Place Details Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get place details',
      });
    }
  });

// Get weather forecast for trip
export const getWeatherForecastProcedure = publicProcedure
  .input(WeatherQuerySchema)
  .query(async ({ input }) => {
    try {
      const weatherApiKey = process.env.WEATHER_API_KEY;
      const weatherApiBase = process.env.WEATHER_API_BASE_URL || 'https://api.tomorrow.io/v4';
      
      if (!weatherApiKey) {
        // Return mock data if no API key
        return {
          forecast: {
            location: input.location,
            days: [
              {
                date: input.startDate,
                temp_high: 25,
                temp_low: 18,
                condition: 'Partly Cloudy',
                precipitation: 20,
                windSpeed: 15,
                humidity: 65,
                uvIndex: 6,
                visibility: 10
              }
            ]
          },
          recommendations: [
            'Pack layers for varying temperatures',
            'Bring a light rain jacket',
            'Perfect weather for outdoor activities',
            'Don\'t forget sunscreen with high SPF',
            'Stay hydrated throughout the day'
          ],
          success: true,
        };
      }

      // First, get coordinates for the location using Google Geocoding
      let latitude, longitude;
      
      try {
        const googleApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
        const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(input.location)}&key=${googleApiKey}`;
        const geocodeResponse = await fetch(geocodeUrl);
        const geocodeData = await geocodeResponse.json();
        
        if (geocodeData.results && geocodeData.results.length > 0) {
          const location = geocodeData.results[0].geometry.location;
          latitude = location.lat;
          longitude = location.lng;
        } else {
          throw new Error('Location not found');
        }
      } catch (geocodeError) {
        console.error('Geocoding error:', geocodeError);
        throw new Error('Could not find coordinates for location');
      }
      
      // Get weather forecast from Tomorrow.io
      const weatherUrl = `${weatherApiBase}/weather/forecast?location=${latitude},${longitude}&apikey=${weatherApiKey}&timesteps=1d&units=metric&fields=temperature,temperatureMax,temperatureMin,humidity,precipitationProbability,windSpeed,weatherCode,uvIndex,visibility`;
      const weatherResponse = await fetch(weatherUrl);
      const weatherData = await weatherResponse.json();

      if (!weatherData.timelines || !weatherData.timelines.daily) {
        throw new Error('Invalid weather data received');
      }

      // Process forecast data for the next 7 days
      const forecast = weatherData.timelines.daily.slice(0, 7).map((item: any) => {
        const values = item.values;
        return {
          date: item.time,
          temp_high: Math.round(values.temperatureMax || values.temperature || 25),
          temp_low: Math.round(values.temperatureMin || values.temperature || 18),
          condition: getWeatherCondition(values.weatherCode),
          precipitation: Math.round(values.precipitationProbability || 0),
          windSpeed: Math.round(values.windSpeed || 0),
          humidity: Math.round(values.humidity || 50),
          uvIndex: Math.round(values.uvIndex || 5),
          visibility: Math.round(values.visibility || 10),
        };
      });

      // Generate AI recommendations based on weather using Gemini
      const weatherPrompt = `Based on this 7-day weather forecast for ${input.location}, provide 8 practical travel recommendations as a JSON array of strings:

${JSON.stringify(forecast.slice(0, 5), null, 2)}

Focus on:
- What to pack for these weather conditions
- Best activities for the weather
- Safety considerations and precautions
- Local tips and insider advice
- Health and comfort recommendations
- Photography tips for the conditions
- Transportation considerations
- Best times of day for activities

Return ONLY a JSON array of 8 detailed recommendation strings.`;

      const aiResult = await model.generateContent(weatherPrompt);
      const aiResponse = aiResult.response.text();
      
      let recommendations;
      try {
        // Try to extract JSON array from the response
        const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          recommendations = JSON.parse(jsonMatch[0]);
        } else {
          // If no JSON found, try parsing the whole response
          recommendations = JSON.parse(aiResponse);
        }
      } catch (parseError) {
        console.log('AI parsing error, using fallback recommendations');
        recommendations = [
          'Check weather updates regularly for any changes',
          'Pack appropriate clothing for temperature variations',
          'Consider indoor alternatives for rainy days',
          'Stay hydrated and protect yourself from sun exposure',
          'Plan flexible activities that can adapt to weather',
          'Bring waterproof gear if precipitation is expected',
          'Wear layers to adjust to temperature changes',
          'Plan outdoor activities during the best weather windows'
        ];
      }

      return {
        forecast: {
          location: input.location,
          coordinates: { latitude, longitude },
          days: forecast,
        },
        recommendations: Array.isArray(recommendations) ? recommendations : [
          'Weather data processed successfully',
          'Plan activities according to daily forecasts',
          'Pack appropriate gear for the conditions',
          'Stay flexible with your itinerary',
          'Check for weather alerts before traveling'
        ],
        success: true,
      };
    } catch (error) {
      console.error('Weather Forecast Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get weather forecast',
      });
    }
  });

// Helper function to convert weather codes to readable conditions
function getWeatherCondition(code: number): string {
  const weatherCodes: { [key: number]: string } = {
    0: 'Unknown',
    1000: 'Clear',
    1001: 'Cloudy',
    1100: 'Mostly Clear',
    1101: 'Partly Cloudy',
    1102: 'Mostly Cloudy',
    2000: 'Fog',
    2100: 'Light Fog',
    3000: 'Light Wind',
    3001: 'Wind',
    3002: 'Strong Wind',
    4000: 'Drizzle',
    4001: 'Rain',
    4200: 'Light Rain',
    4201: 'Heavy Rain',
    5000: 'Snow',
    5001: 'Flurries',
    5100: 'Light Snow',
    5101: 'Heavy Snow',
    6000: 'Freezing Drizzle',
    6001: 'Freezing Rain',
    6200: 'Light Freezing Rain',
    6201: 'Heavy Freezing Rain',
    7000: 'Ice Pellets',
    7101: 'Heavy Ice Pellets',
    7102: 'Light Ice Pellets',
    8000: 'Thunderstorm'
  };
  
  return weatherCodes[code] || 'Unknown';
}

// Emergency assistance with location-based services
export const getEmergencyAssistProcedure = publicProcedure
  .input(EmergencyAssistSchema)
  .query(async ({ input }) => {
    try {
      const { latitude, longitude, type } = input;
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

      // Define search types for different emergencies
      const searchTypes = {
        hospital: 'hospital',
        police: 'police',
        embassy: 'embassy',
        general: 'hospital|police|pharmacy'
      } as const;

      const searchType = searchTypes[type];
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=5000&type=${searchType}&key=${apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Places API error: ${data.status}`);
      }

      const emergencyServices = data.results?.slice(0, 5).map((place: any) => ({
        name: place.name,
        address: place.vicinity,
        rating: place.rating,
        distance: place.geometry?.location ? 
          calculateDistance(latitude, longitude, place.geometry.location.lat, place.geometry.location.lng) : 0,
        phone: place.formatted_phone_number,
        placeId: place.place_id,
        isOpen: place.opening_hours?.open_now,
      })) || [];

      // Generate AI emergency guidance
      const emergencyPrompt = `Provide emergency guidance for a traveler at coordinates ${latitude}, ${longitude}.
Emergency type: ${type}

Include:
- Immediate steps to take
- Important local emergency numbers
- Cultural considerations
- What information to have ready
- Safety tips

Return as structured JSON with sections.`;

      const aiResult = await model.generateContent(emergencyPrompt);
      const aiResponse = aiResult.response.text();
      
      let guidance;
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        guidance = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
      } catch {
        guidance = {
          immediateSteps: ['Stay calm', 'Call local emergency services', 'Have your location ready'],
          emergencyNumbers: ['112 (Europe)', '911 (North America)', 'Local emergency services'],
          safetyTips: ['Keep important documents safe', 'Stay in contact with someone', 'Follow local authorities']
        };
      }

      return {
        emergencyServices,
        guidance,
        location: { latitude, longitude },
        success: true,
      };
    } catch (error) {
      console.error('Emergency Assist Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get emergency assistance',
      });
    }
  });

// Get nearby attractions with AI ranking
export const getNearbyAttractionsProcedure = publicProcedure
  .input(z.object({
    latitude: z.number(),
    longitude: z.number(),
    radius: z.number().default(5000),
    preferences: z.array(z.string()).optional(),
  }))
  .query(async ({ input }) => {
    try {
      const { latitude, longitude, radius, preferences } = input;
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

      // Search for tourist attractions
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=tourist_attraction&key=${apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Places API error: ${data.status}`);
      }

      const attractions = data.results?.map((place: any) => ({
        name: place.name,
        address: place.vicinity,
        rating: place.rating,
        priceLevel: place.price_level,
        distance: calculateDistance(latitude, longitude, place.geometry.location.lat, place.geometry.location.lng),
        placeId: place.place_id,
        photos: place.photos?.slice(0, 3),
        types: place.types,
      })) || [];

      // Use AI to rank attractions based on preferences
      if (preferences && preferences.length > 0) {
        const rankingPrompt = `Rank these attractions based on preferences: ${preferences.join(', ')}

Attractions: ${JSON.stringify(attractions)}

Return the attractions in ranked order as JSON array with reasoning for each.`;

        const aiResult = await model.generateContent(rankingPrompt);
        const aiResponse = aiResult.response.text();
        
        try {
          const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            const rankedAttractions = JSON.parse(jsonMatch[0]);
            return { attractions: rankedAttractions, success: true };
          }
        } catch {
          // Fallback to original order
        }
      }

      return { attractions, success: true };
    } catch (error) {
      console.error('Nearby Attractions Error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get nearby attractions',
      });
    }
  });

// Helper function to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in kilometers
  return Math.round(d * 100) / 100; // Round to 2 decimal places
}

function deg2rad(deg: number): number {
  return deg * (Math.PI/180);
}