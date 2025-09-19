-- Supabase Database Schema for Trajecta Travel App
-- Run this in your Supabase SQL editor to create all necessary tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT,
    provider TEXT DEFAULT 'email' NOT NULL,
    provider_id TEXT,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Travel-related fields
    trips_count INTEGER DEFAULT 0,
    countries_visited INTEGER DEFAULT 0,
    total_distance REAL DEFAULT 0
);

-- Trips table
CREATE TABLE public.trips (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    destination TEXT NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    budget REAL,
    currency TEXT DEFAULT 'USD',
    status TEXT DEFAULT 'planned', -- 'planned', 'active', 'completed'
    
    -- Enhanced trip planning fields
    from_location TEXT,
    to_location TEXT NOT NULL,
    travel_mode TEXT, -- 'flight', 'train', 'car', 'bus', 'mixed'
    duration TEXT, -- 'weekend', 'long_holiday', 'workation'
    group_size INTEGER DEFAULT 1,
    group_type TEXT, -- 'solo', 'couple', 'family', 'friends', 'corporate'
    preferences TEXT, -- JSON array of preferences
    budget_range TEXT, -- 'budget', 'mid_range', 'luxury'
    weather_data TEXT, -- JSON weather forecast data
    ai_itinerary TEXT, -- JSON generated AI itinerary
    emergency_contacts TEXT, -- JSON emergency contact info
    calendar_event_id TEXT, -- Google Calendar event ID
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL
);

-- Places table
CREATE TABLE public.places (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    address TEXT,
    type TEXT NOT NULL, -- 'restaurant', 'attraction', 'hotel', 'activity', 'shopping'
    rating REAL,
    image_url TEXT,
    
    -- Enhanced place data
    place_id TEXT, -- Google Places API ID
    phone_number TEXT,
    website TEXT,
    opening_hours TEXT, -- JSON opening hours data
    price_level INTEGER, -- 0-4 price level from Google Places
    reviews TEXT, -- JSON reviews data
    photos TEXT, -- JSON array of photo URLs
    amenities TEXT -- JSON array of amenities
);

-- Trip places (many-to-many relationship)
CREATE TABLE public.trip_places (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    place_id UUID REFERENCES public.places(id) ON DELETE CASCADE NOT NULL,
    order_index INTEGER NOT NULL,
    visit_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    
    UNIQUE(trip_id, place_id)
);

-- Favorites table
CREATE TABLE public.favorites (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    place_id UUID REFERENCES public.places(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, place_id)
);

-- Trip activities table
CREATE TABLE public.trip_activities (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    location TEXT,
    type TEXT NOT NULL, -- 'meal', 'activity', 'transport', 'accommodation'
    cost REAL,
    booking_id TEXT,
    ai_generated BOOLEAN DEFAULT false
);

-- Trip bookings table
CREATE TABLE public.trip_bookings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL, -- 'flight', 'hotel', 'activity', 'transport'
    provider_name TEXT,
    booking_ref TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'cancelled'
    cost REAL,
    currency TEXT DEFAULT 'USD',
    booking_data TEXT, -- JSON booking details
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_trips_user_id ON public.trips(user_id);
CREATE INDEX idx_trips_start_date ON public.trips(start_date);
CREATE INDEX idx_trips_destination ON public.trips(destination);
CREATE INDEX idx_places_type ON public.places(type);
CREATE INDEX idx_places_location ON public.places(latitude, longitude);
CREATE INDEX idx_trip_places_trip_id ON public.trip_places(trip_id);
CREATE INDEX idx_trip_places_place_id ON public.trip_places(place_id);
CREATE INDEX idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX idx_trip_activities_trip_id ON public.trip_activities(trip_id);
CREATE INDEX idx_trip_bookings_trip_id ON public.trip_bookings(trip_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trips_updated_at BEFORE UPDATE ON public.trips
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_bookings ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Trips policies
CREATE POLICY "Users can view own trips" ON public.trips
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own trips" ON public.trips
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trips" ON public.trips
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trips" ON public.trips
    FOR DELETE USING (auth.uid() = user_id);

-- Places policies (public read, authenticated write)
CREATE POLICY "Anyone can view places" ON public.places
    FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Authenticated users can create places" ON public.places
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update places" ON public.places
    FOR UPDATE TO authenticated USING (true);

-- Trip places policies
CREATE POLICY "Users can view trip places for own trips" ON public.trip_places
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_places.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage trip places for own trips" ON public.trip_places
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_places.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

-- Favorites policies
CREATE POLICY "Users can view own favorites" ON public.favorites
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorites" ON public.favorites
    FOR ALL USING (auth.uid() = user_id);

-- Trip activities policies
CREATE POLICY "Users can view activities for own trips" ON public.trip_activities
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_activities.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage activities for own trips" ON public.trip_activities
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_activities.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

-- Trip bookings policies
CREATE POLICY "Users can view bookings for own trips" ON public.trip_bookings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_bookings.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage bookings for own trips" ON public.trip_bookings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trips 
            WHERE trips.id = trip_bookings.trip_id 
            AND trips.user_id = auth.uid()
        )
    );

-- Create a function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, name, avatar, provider, email_verified)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url',
        COALESCE(NEW.raw_app_meta_data->>'provider', 'email'),
        NEW.email_confirmed_at IS NOT NULL
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create a function to update user stats
CREATE OR REPLACE FUNCTION public.update_user_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update trips count
    UPDATE public.users 
    SET trips_count = (
        SELECT COUNT(*) 
        FROM public.trips 
        WHERE user_id = COALESCE(NEW.user_id, OLD.user_id)
    )
    WHERE id = COALESCE(NEW.user_id, OLD.user_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers to update user stats
CREATE TRIGGER update_user_stats_on_trip_insert
    AFTER INSERT ON public.trips
    FOR EACH ROW EXECUTE FUNCTION public.update_user_stats();

CREATE TRIGGER update_user_stats_on_trip_delete
    AFTER DELETE ON public.trips
    FOR EACH ROW EXECUTE FUNCTION public.update_user_stats();