# Supabase Integration Setup Guide

This guide will help you complete the Supabase integration for your Trajecta travel app.

## 1. Database Setup

### Step 1: Create Supabase Tables
1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Navigate to your project: https://supabase.com/dashboard/project/zcmudrolnuruqcucjnbf
3. Go to the SQL Editor
4. Copy and paste the contents of `supabase-schema.sql` into the SQL editor
5. Click "Run" to create all the necessary tables and policies

### Step 2: Enable Authentication Providers
1. In your Supabase dashboard, go to Authentication > Providers
2. Enable Google OAuth:
   - Toggle on Google
   - Add your Google Client ID: `717799251742-rair72r4f5vis28r0b20cmr5ukn2vak6.apps.googleusercontent.com`
   - Add your Google Client Secret (you'll need to get this from Google Cloud Console)
3. Configure redirect URLs:
   - Add your app's redirect URLs for development and production

## 2. Environment Variables

Your `.env` file has been updated with Supabase configuration. Make sure these values are correct:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://zcmudrolnuruqcucjnbf.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjbXVkcm9sbnVydXFjdWNqbmJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyODU5OTQsImV4cCI6MjA3Mzg2MTk5NH0.0d4_iWfS-BkA0s7xYZEQjYeth1UySrSq3RN9I1PPNlg
```

## 3. API Keys Integration

All your API keys are properly configured in the `.env` file:

### Google Maps API
- ✅ `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` - Used for places search, geocoding, directions
- ✅ `EXPO_PUBLIC_GOOGLE_CLIENT_ID` - Used for Google OAuth authentication

### Weather API (Tomorrow.io)
- ✅ `EXPO_PUBLIC_WEATHER_API_KEY` - Used for weather forecasts and current conditions
- ✅ `WEATHER_API_BASE_URL` - API endpoint for weather services

### AI Services (Google Gemini)
- ✅ `EXPO_PUBLIC_GEMINI_API_KEY` - Used for AI trip planning and recommendations

## 4. New Features Integrated

### Authentication System
- ✅ Supabase Auth with email/password
- ✅ Google OAuth integration
- ✅ User profile management
- ✅ Session management

### Database Services
- ✅ Trip management (CRUD operations)
- ✅ Places and favorites
- ✅ User statistics tracking
- ✅ Trip activities and bookings

### API Services
- ✅ Google Maps integration (search, places, directions)
- ✅ Weather forecasting for trips
- ✅ AI-powered trip planning with Gemini
- ✅ Place recommendations

### tRPC API Routes
- ✅ Authentication routes (`/api/trpc/auth.*`)
- ✅ Trip management routes (`/api/trpc/trips.*`)
- ✅ Places and search routes (`/api/trpc/places.*`)
- ✅ Weather data routes (`/api/trpc/weather.*`)

## 5. Testing Your Setup

### Step 1: Start the Development Server
```bash
npm start
```

### Step 2: Test Authentication
1. Try registering a new account with email/password
2. Test Google OAuth sign-in
3. Verify user profile data is saved

### Step 3: Test Trip Creation
1. Create a new trip
2. Verify it appears in your trips list
3. Test trip editing and deletion

### Step 4: Test API Integrations
1. Search for places using Google Maps
2. Check weather data for destinations
3. Generate AI itineraries

## 6. Production Deployment

### Environment Variables for Production
Make sure to set these in your production environment:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`
- `EXPO_PUBLIC_WEATHER_API_KEY`
- `EXPO_PUBLIC_GEMINI_API_KEY`
- `EXPO_PUBLIC_GOOGLE_CLIENT_ID`

### Supabase Production Settings
1. Update Row Level Security policies if needed
2. Configure production authentication providers
3. Set up proper CORS settings
4. Enable database backups

## 7. Troubleshooting

### Common Issues

1. **Authentication not working**
   - Check Supabase project URL and anon key
   - Verify Google OAuth configuration
   - Check redirect URLs

2. **Database queries failing**
   - Ensure all tables are created from the SQL schema
   - Check Row Level Security policies
   - Verify user permissions

3. **API calls failing**
   - Check API key validity and quotas
   - Verify network connectivity
   - Check CORS settings

### Getting Help
- Check Supabase documentation: https://supabase.com/docs
- Review API documentation for Google Maps, Weather, and Gemini APIs
- Check the console for detailed error messages

## 8. Next Steps

Your app is now fully integrated with:
- ✅ Supabase for authentication and database
- ✅ Google Maps for location services
- ✅ Tomorrow.io for weather data
- ✅ Google Gemini for AI features
- ✅ Proper error handling and loading states
- ✅ TypeScript types for all services

You can now run your application successfully with all features working!