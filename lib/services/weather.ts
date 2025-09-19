// Tomorrow.io Weather API Service
const WEATHER_API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const WEATHER_API_BASE_URL = process.env.WEATHER_API_BASE_URL || 'https://api.tomorrow.io/v4';

export interface WeatherData {
  time: string;
  values: {
    temperature: number;
    temperatureApparent: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    precipitationProbability: number;
    precipitationType: number;
    cloudCover: number;
    visibility: number;
    uvIndex: number;
    weatherCode: number;
  };
}

export interface WeatherForecast {
  timelines: {
    minutely?: WeatherData[];
    hourly?: WeatherData[];
    daily?: WeatherData[];
  };
  location: {
    lat: number;
    lon: number;
  };
}

export interface WeatherAlert {
  alertId: string;
  title: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  certainty: 'observed' | 'likely' | 'possible' | 'unlikely';
  urgency: 'immediate' | 'expected' | 'future' | 'past';
  areas: Array<{
    type: string;
    coordinates: number[][];
  }>;
  effective: string;
  expires: string;
}

export class WeatherService {
  // Get current weather
  static async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    try {
      const url = `${WEATHER_API_BASE_URL}/weather/realtime?location=${lat},${lon}&apikey=${WEATHER_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        return data.data;
      } else {
        throw new Error(`Weather API error: ${data.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Get current weather error:', error);
      throw error;
    }
  }

  // Get weather forecast
  static async getWeatherForecast(
    lat: number,
    lon: number,
    timesteps: ('1m' | '1h' | '1d')[] = ['1h', '1d'],
    startTime?: string,
    endTime?: string
  ): Promise<WeatherForecast> {
    try {
      const params = new URLSearchParams({
        location: `${lat},${lon}`,
        timesteps: timesteps.join(','),
        apikey: WEATHER_API_KEY!,
      });

      if (startTime) params.append('startTime', startTime);
      if (endTime) params.append('endTime', endTime);

      const url = `${WEATHER_API_BASE_URL}/weather/forecast?${params.toString()}`;

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        return data.data;
      } else {
        throw new Error(`Weather forecast API error: ${data.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Get weather forecast error:', error);
      throw error;
    }
  }

  // Get weather for trip dates
  static async getTripWeather(
    lat: number,
    lon: number,
    startDate: string,
    endDate: string
  ): Promise<WeatherForecast> {
    try {
      return await this.getWeatherForecast(
        lat,
        lon,
        ['1d'],
        startDate,
        endDate
      );
    } catch (error) {
      console.error('Get trip weather error:', error);
      throw error;
    }
  }

  // Get weather alerts
  static async getWeatherAlerts(lat: number, lon: number): Promise<WeatherAlert[]> {
    try {
      const url = `${WEATHER_API_BASE_URL}/weather/alerts?location=${lat},${lon}&apikey=${WEATHER_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        return data.data || [];
      } else {
        throw new Error(`Weather alerts API error: ${data.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Get weather alerts error:', error);
      throw error;
    }
  }

  // Get weather description from code
  static getWeatherDescription(weatherCode: number): string {
    const weatherCodes: { [key: number]: string } = {
      0: 'Unknown',
      1000: 'Clear, Sunny',
      1100: 'Mostly Clear',
      1101: 'Partly Cloudy',
      1102: 'Mostly Cloudy',
      1001: 'Cloudy',
      2000: 'Fog',
      2100: 'Light Fog',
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
      8000: 'Thunderstorm',
    };

    return weatherCodes[weatherCode] || 'Unknown';
  }

  // Get weather icon based on code
  static getWeatherIcon(weatherCode: number): string {
    const iconMap: { [key: number]: string } = {
      1000: '☀️', // Clear, Sunny
      1100: '🌤️', // Mostly Clear
      1101: '⛅', // Partly Cloudy
      1102: '🌥️', // Mostly Cloudy
      1001: '☁️', // Cloudy
      2000: '🌫️', // Fog
      2100: '🌫️', // Light Fog
      4000: '🌦️', // Drizzle
      4001: '🌧️', // Rain
      4200: '🌦️', // Light Rain
      4201: '⛈️', // Heavy Rain
      5000: '❄️', // Snow
      5001: '🌨️', // Flurries
      5100: '🌨️', // Light Snow
      5101: '❄️', // Heavy Snow
      6000: '🌧️', // Freezing Drizzle
      6001: '🌧️', // Freezing Rain
      6200: '🌧️', // Light Freezing Rain
      6201: '🌧️', // Heavy Freezing Rain
      7000: '🧊', // Ice Pellets
      7101: '🧊', // Heavy Ice Pellets
      7102: '🧊', // Light Ice Pellets
      8000: '⛈️', // Thunderstorm
    };

    return iconMap[weatherCode] || '🌤️';
  }

  // Convert temperature
  static convertTemperature(celsius: number, to: 'fahrenheit' | 'kelvin' = 'fahrenheit'): number {
    if (to === 'fahrenheit') {
      return (celsius * 9/5) + 32;
    } else if (to === 'kelvin') {
      return celsius + 273.15;
    }
    return celsius;
  }

  // Get weather recommendation for travel
  static getTravelRecommendation(weatherData: WeatherData): {
    recommendation: string;
    clothing: string[];
    activities: string[];
  } {
    const temp = weatherData.values.temperature;
    const precipitation = weatherData.values.precipitationProbability;
    const windSpeed = weatherData.values.windSpeed;

    let recommendation = '';
    let clothing: string[] = [];
    let activities: string[] = [];

    // Temperature-based recommendations
    if (temp < 0) {
      recommendation = 'Very cold weather. Bundle up and stay warm!';
      clothing = ['Heavy winter coat', 'Warm hat', 'Gloves', 'Warm boots', 'Thermal layers'];
      activities = ['Indoor activities', 'Winter sports', 'Hot drinks'];
    } else if (temp < 10) {
      recommendation = 'Cold weather. Dress warmly.';
      clothing = ['Warm jacket', 'Long pants', 'Closed shoes', 'Light gloves'];
      activities = ['Indoor sightseeing', 'Museums', 'Cafes'];
    } else if (temp < 20) {
      recommendation = 'Cool weather. Perfect for walking around.';
      clothing = ['Light jacket', 'Long pants', 'Comfortable shoes'];
      activities = ['Walking tours', 'Outdoor sightseeing', 'Parks'];
    } else if (temp < 30) {
      recommendation = 'Pleasant weather. Great for outdoor activities.';
      clothing = ['Light clothing', 'Comfortable shoes', 'Light jacket for evening'];
      activities = ['Outdoor dining', 'Walking', 'Sightseeing', 'Parks'];
    } else {
      recommendation = 'Hot weather. Stay hydrated and seek shade.';
      clothing = ['Light, breathable clothing', 'Sun hat', 'Sunglasses', 'Sunscreen'];
      activities = ['Indoor activities during peak heat', 'Swimming', 'Early morning/evening walks'];
    }

    // Precipitation adjustments
    if (precipitation > 70) {
      recommendation += ' High chance of rain.';
      clothing.push('Waterproof jacket', 'Umbrella');
      activities = activities.filter(activity => !activity.includes('Outdoor'));
      activities.push('Indoor activities', 'Museums', 'Shopping');
    } else if (precipitation > 30) {
      recommendation += ' Possible rain.';
      clothing.push('Light rain jacket', 'Umbrella');
    }

    // Wind adjustments
    if (windSpeed > 20) {
      recommendation += ' Windy conditions.';
      clothing.push('Windproof jacket');
    }

    return {
      recommendation,
      clothing,
      activities,
    };
  }
}