import { createTRPCRouter } from '../../create-context';
import {
    generateItineraryProcedure,
    getEmergencyAssistProcedure,
    getLocationSuggestionsProcedure,
    getNearbyAttractionsProcedure,
    getPlaceDetailsProcedure,
    getWeatherForecastProcedure
} from './route';

export const aiTravelRouter = createTRPCRouter({
  generateItinerary: generateItineraryProcedure,
  getLocationSuggestions: getLocationSuggestionsProcedure,
  getPlaceDetails: getPlaceDetailsProcedure,
  getWeatherForecast: getWeatherForecastProcedure,
  getEmergencyAssist: getEmergencyAssistProcedure,
  getNearbyAttractions: getNearbyAttractionsProcedure,
});

export type AiTravelRouter = typeof aiTravelRouter;