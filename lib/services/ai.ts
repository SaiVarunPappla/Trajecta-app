// Google Gemini AI Service
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error('EXPO_PUBLIC_GEMINI_API_KEY is not set');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export interface TripPlanningRequest {
  destination: string;
  fromLocation?: string;
  startDate: string;
  endDate: string;
  budget?: number;
  currency?: string;
  groupSize: number;
  groupType?: string;
  preferences?: string[];
  budgetRange?: 'budget' | 'mid_range' | 'luxury';
  travelMode?: string;
  duration?: string;
}

export interface AIItinerary {
  overview: string;
  days: Array<{
    day: number;
    date: string;
    theme: string;
    activities: Array<{
      time: string;
      title: string;
      description: string;
      location: string;
      estimatedCost?: number;
      duration?: string;
      type: 'meal' | 'activity' | 'transport' | 'accommodation' | 'sightseeing';
    }>;
    totalEstimatedCost?: number;
  }>;
  totalBudget: {
    accommodation: number;
    food: number;
    activities: number;
    transport: number;
    total: number;
  };
  recommendations: {
    bestTimeToVisit: string;
    weatherTips: string;
    culturalTips: string[];
    packingList: string[];
    budgetTips: string[];
  };
}

export interface PlaceRecommendation {
  name: string;
  description: string;
  category: string;
  rating: number;
  estimatedCost: number;
  timeToSpend: string;
  bestTimeToVisit: string;
  tips: string[];
}

export class AIService {
  private static model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // Generate trip itinerary
  static async generateTripItinerary(request: TripPlanningRequest): Promise<AIItinerary> {
    try {
      const prompt = `
        Create a detailed travel itinerary for the following trip:
        
        Destination: ${request.destination}
        ${request.fromLocation ? `From: ${request.fromLocation}` : ''}
        Dates: ${request.startDate} to ${request.endDate}
        Group Size: ${request.groupSize} people
        ${request.groupType ? `Group Type: ${request.groupType}` : ''}
        ${request.budget ? `Budget: ${request.budget} ${request.currency || 'INR'}` : ''}
        ${request.budgetRange ? `Budget Range: ${request.budgetRange}` : ''}
        ${request.preferences ? `Preferences: ${request.preferences.join(', ')}` : ''}
        ${request.travelMode ? `Travel Mode: ${request.travelMode}` : ''}
        
        Please provide a comprehensive itinerary in JSON format with the following structure:
        {
          "overview": "Brief overview of the trip",
          "days": [
            {
              "day": 1,
              "date": "YYYY-MM-DD",
              "theme": "Day theme",
              "activities": [
                {
                  "time": "HH:MM",
                  "title": "Activity title",
                  "description": "Activity description",
                  "location": "Location name",
                  "estimatedCost": 0,
                  "duration": "Duration",
                  "type": "activity|meal|transport|accommodation|sightseeing"
                }
              ],
              "totalEstimatedCost": 0
            }
          ],
          "totalBudget": {
            "accommodation": 0,
            "food": 0,
            "activities": 0,
            "transport": 0,
            "total": 0
          },
          "recommendations": {
            "bestTimeToVisit": "Best time info",
            "weatherTips": "Weather advice",
            "culturalTips": ["Cultural tip 1", "Cultural tip 2"],
            "packingList": ["Item 1", "Item 2"],
            "budgetTips": ["Budget tip 1", "Budget tip 2"]
          }
        }
        
        Make sure to include realistic costs, specific locations, and practical advice.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Generate trip itinerary error:', error);
      throw error;
    }
  }

  // Get place recommendations
  static async getPlaceRecommendations(
    destination: string,
    category: string,
    preferences?: string[]
  ): Promise<PlaceRecommendation[]> {
    try {
      const prompt = `
        Recommend the top 10 ${category} places to visit in ${destination}.
        ${preferences ? `Consider these preferences: ${preferences.join(', ')}` : ''}
        
        Provide recommendations in JSON format:
        [
          {
            "name": "Place name",
            "description": "Detailed description",
            "category": "${category}",
            "rating": 4.5,
            "estimatedCost": 0,
            "timeToSpend": "Duration",
            "bestTimeToVisit": "Best time",
            "tips": ["Tip 1", "Tip 2"]
          }
        ]
        
        Include realistic ratings (1-5), costs in INR, and practical tips.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Extract JSON from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Get place recommendations error:', error);
      throw error;
    }
  }

  // Chat with AI about travel
  static async chatAboutTravel(message: string, context?: string): Promise<string> {
    try {
      const prompt = `
        You are a helpful travel assistant. Answer the following travel-related question:
        
        ${context ? `Context: ${context}` : ''}
        
        Question: ${message}
        
        Provide a helpful, informative, and friendly response about travel, destinations, planning, or related topics.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Chat about travel error:', error);
      throw error;
    }
  }

  // Optimize trip itinerary
  static async optimizeItinerary(
    currentItinerary: any,
    constraints: {
      budget?: number;
      timeConstraints?: string[];
      preferences?: string[];
    }
  ): Promise<AIItinerary> {
    try {
      const prompt = `
        Optimize the following travel itinerary based on the given constraints:
        
        Current Itinerary: ${JSON.stringify(currentItinerary)}
        
        Constraints:
        ${constraints.budget ? `Budget: $${constraints.budget}` : ''}
        ${constraints.timeConstraints ? `Time Constraints: ${constraints.timeConstraints.join(', ')}` : ''}
        ${constraints.preferences ? `Preferences: ${constraints.preferences.join(', ')}` : ''}
        
        Please provide an optimized itinerary in the same JSON format, making improvements for:
        - Better time management
        - Cost optimization
        - Logical flow of activities
        - Preference alignment
        
        Return the complete optimized itinerary in JSON format.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Optimize itinerary error:', error);
      throw error;
    }
  }

  // Generate packing list
  static async generatePackingList(
    destination: string,
    dates: { start: string; end: string },
    activities: string[],
    weather?: any
  ): Promise<{
    essentials: string[];
    clothing: string[];
    electronics: string[];
    toiletries: string[];
    activities: string[];
    documents: string[];
  }> {
    try {
      const prompt = `
        Generate a comprehensive packing list for a trip to ${destination} from ${dates.start} to ${dates.end}.
        
        Planned activities: ${activities.join(', ')}
        ${weather ? `Weather info: ${JSON.stringify(weather)}` : ''}
        
        Provide the packing list in JSON format:
        {
          "essentials": ["Essential item 1", "Essential item 2"],
          "clothing": ["Clothing item 1", "Clothing item 2"],
          "electronics": ["Electronic item 1", "Electronic item 2"],
          "toiletries": ["Toiletry item 1", "Toiletry item 2"],
          "activities": ["Activity-specific item 1", "Activity-specific item 2"],
          "documents": ["Document 1", "Document 2"]
        }
        
        Consider the destination's climate, culture, and the specific activities planned.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Generate packing list error:', error);
      throw error;
    }
  }

  // Get travel safety tips
  static async getTravelSafetyTips(destination: string): Promise<{
    general: string[];
    health: string[];
    security: string[];
    cultural: string[];
    emergency: {
      numbers: string[];
      contacts: string[];
    };
  }> {
    try {
      const prompt = `
        Provide comprehensive travel safety tips for ${destination}.
        
        Include information about:
        - General safety precautions
        - Health and medical considerations
        - Security and crime prevention
        - Cultural sensitivity and etiquette
        - Emergency contacts and procedures
        
        Format the response as JSON:
        {
          "general": ["General tip 1", "General tip 2"],
          "health": ["Health tip 1", "Health tip 2"],
          "security": ["Security tip 1", "Security tip 2"],
          "cultural": ["Cultural tip 1", "Cultural tip 2"],
          "emergency": {
            "numbers": ["Emergency number 1", "Emergency number 2"],
            "contacts": ["Embassy contact", "Tourist helpline"]
          }
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Get travel safety tips error:', error);
      throw error;
    }
  }
}