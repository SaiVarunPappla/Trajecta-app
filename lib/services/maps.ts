// Google Maps API Service
const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
const GOOGLE_PLACES_BASE_URL = 'https://maps.googleapis.com/maps/api/place';
const GOOGLE_GEOCODING_BASE_URL = 'https://maps.googleapis.com/maps/api/geocode';
const GOOGLE_DIRECTIONS_BASE_URL = 'https://maps.googleapis.com/maps/api/directions';

export interface PlaceSearchResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  price_level?: number;
  types: string[];
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
}

export interface PlaceDetails {
  place_id: string;
  name: string;
  formatted_address: string;
  formatted_phone_number?: string;
  website?: string;
  rating?: number;
  price_level?: number;
  opening_hours?: {
    open_now: boolean;
    weekday_text: string[];
  };
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
    time: number;
  }>;
  types: string[];
}

export interface DirectionsResult {
  routes: Array<{
    legs: Array<{
      distance: {
        text: string;
        value: number;
      };
      duration: {
        text: string;
        value: number;
      };
      start_address: string;
      end_address: string;
      steps: Array<{
        distance: {
          text: string;
          value: number;
        };
        duration: {
          text: string;
          value: number;
        };
        html_instructions: string;
        start_location: {
          lat: number;
          lng: number;
        };
        end_location: {
          lat: number;
          lng: number;
        };
      }>;
    }>;
    overview_polyline: {
      points: string;
    };
  }>;
}

export class MapsService {
  // Check if API key is configured
  private static isApiKeyConfigured(): boolean {
    return !!GOOGLE_MAPS_API_KEY && GOOGLE_MAPS_API_KEY !== 'your-api-key-here';
  }

  // Get mock data for development
  private static getMockPlaces(query: string): PlaceSearchResult[] {
    return [
      {
        place_id: 'mock_1',
        name: `${query} - Popular Destination`,
        formatted_address: `${query}, Sample Location`,
        geometry: {
          location: {
            lat: 28.6139 + Math.random() * 0.1,
            lng: 77.2090 + Math.random() * 0.1,
          },
        },
        rating: 4.2 + Math.random() * 0.8,
        types: ['tourist_attraction', 'point_of_interest'],
      },
      {
        place_id: 'mock_2',
        name: `${query} - Historic Site`,
        formatted_address: `Historic ${query}, Sample Area`,
        geometry: {
          location: {
            lat: 28.6139 + Math.random() * 0.1,
            lng: 77.2090 + Math.random() * 0.1,
          },
        },
        rating: 4.5 + Math.random() * 0.5,
        types: ['tourist_attraction', 'establishment'],
      },
    ];
  }

  // Search for places
  static async searchPlaces(query: string, location?: { lat: number; lng: number }, radius = 5000): Promise<PlaceSearchResult[]> {
    try {
      if (!this.isApiKeyConfigured()) {
        console.warn('Google Maps API key not configured, using mock data');
        return this.getMockPlaces(query);
      }

      let url = `${GOOGLE_PLACES_BASE_URL}/textsearch/json?query=${encodeURIComponent(query)}&key=${GOOGLE_MAPS_API_KEY}`;
      
      if (location) {
        url += `&location=${location.lat},${location.lng}&radius=${radius}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.results;
      } else if (data.status === 'REQUEST_DENIED') {
        console.warn('Google Places API access denied, using mock data');
        return this.getMockPlaces(query);
      } else {
        throw new Error(`Places API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Search places error:', error);
      console.warn('Falling back to mock data');
      return this.getMockPlaces(query);
    }
  }

  // Get nearby places
  static async getNearbyPlaces(location: { lat: number; lng: number }, type: string, radius = 5000): Promise<PlaceSearchResult[]> {
    try {
      if (!this.isApiKeyConfigured()) {
        console.warn('Google Maps API key not configured, using mock data');
        return this.getMockPlaces(`Nearby ${type}`);
      }

      const url = `${GOOGLE_PLACES_BASE_URL}/nearbysearch/json?location=${location.lat},${location.lng}&radius=${radius}&type=${type}&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.results;
      } else if (data.status === 'REQUEST_DENIED') {
        console.warn('Google Places API access denied, using mock data');
        return this.getMockPlaces(`Nearby ${type}`);
      } else {
        throw new Error(`Nearby places API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Get nearby places error:', error);
      console.warn('Falling back to mock data');
      return this.getMockPlaces(`Nearby ${type}`);
    }
  }

  // Get place details
  static async getPlaceDetails(placeId: string): Promise<PlaceDetails> {
    try {
      const url = `${GOOGLE_PLACES_BASE_URL}/details/json?place_id=${placeId}&fields=place_id,name,formatted_address,formatted_phone_number,website,rating,price_level,opening_hours,geometry,photos,reviews,types&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.result;
      } else {
        throw new Error(`Place details API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Get place details error:', error);
      throw error;
    }
  }

  // Get photo URL
  static getPhotoUrl(photoReference: string, maxWidth = 400): string {
    return `${GOOGLE_PLACES_BASE_URL}/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${GOOGLE_MAPS_API_KEY}`;
  }

  // Geocode address
  static async geocodeAddress(address: string): Promise<{ lat: number; lng: number; formatted_address: string }> {
    try {
      const url = `${GOOGLE_GEOCODING_BASE_URL}/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        return {
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng,
          formatted_address: result.formatted_address,
        };
      } else {
        throw new Error(`Geocoding API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Geocode address error:', error);
      throw error;
    }
  }

  // Reverse geocode coordinates
  static async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const url = `${GOOGLE_GEOCODING_BASE_URL}/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].formatted_address;
      } else {
        throw new Error(`Reverse geocoding API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Reverse geocode error:', error);
      throw error;
    }
  }

  // Get mock directions
  private static getMockDirections(
    origin: string | { lat: number; lng: number },
    destination: string | { lat: number; lng: number }
  ): DirectionsResult {
    const originCoords = typeof origin === 'string' 
      ? { lat: 28.6139, lng: 77.2090 } 
      : origin;
    const destCoords = typeof destination === 'string' 
      ? { lat: 28.6129, lng: 77.2295 } 
      : destination;

    return {
      routes: [{
        legs: [{
          distance: { text: '2.5 km', value: 2500 },
          duration: { text: '8 mins', value: 480 },
          start_address: typeof origin === 'string' ? origin : 'Current Location',
          end_address: typeof destination === 'string' ? destination : 'Destination',
          steps: [{
            distance: { text: '2.5 km', value: 2500 },
            duration: { text: '8 mins', value: 480 },
            html_instructions: 'Head towards your destination',
            start_location: originCoords,
            end_location: destCoords,
          }],
        }],
        overview_polyline: {
          points: 'mock_polyline_points',
        },
      }],
    };
  }

  // Get directions
  static async getDirections(
    origin: string | { lat: number; lng: number },
    destination: string | { lat: number; lng: number },
    mode: 'driving' | 'walking' | 'bicycling' | 'transit' = 'driving'
  ): Promise<DirectionsResult> {
    try {
      if (!this.isApiKeyConfigured()) {
        console.warn('Google Maps API key not configured, using mock directions');
        return this.getMockDirections(origin, destination);
      }

      const originStr = typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`;
      const destinationStr = typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`;

      const url = `${GOOGLE_DIRECTIONS_BASE_URL}/json?origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destinationStr)}&mode=${mode}&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data;
      } else if (data.status === 'REQUEST_DENIED') {
        console.warn('Google Directions API access denied, using mock directions');
        return this.getMockDirections(origin, destination);
      } else {
        throw new Error(`Directions API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Get directions error:', error);
      console.warn('Falling back to mock directions');
      return this.getMockDirections(origin, destination);
    }
  }

  // Calculate distance between two points
  static calculateDistance(
    point1: { lat: number; lng: number },
    point2: { lat: number; lng: number }
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (point2.lat - point1.lat) * (Math.PI / 180);
    const dLng = (point2.lng - point1.lng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(point1.lat * (Math.PI / 180)) *
        Math.cos(point2.lat * (Math.PI / 180)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }
}