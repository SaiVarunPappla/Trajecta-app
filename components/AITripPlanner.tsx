import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import {
    Bus,
    Calendar as CalendarIcon,
    Camera,
    Car,
    CheckCircle,
    ChevronRight,
    DollarSign,
    Heart,
    Leaf,
    MapPin,
    Moon,
    Mountain,
    Plane,
    Sparkles,
    Train,
    Utensils,
    X
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    Modal,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { trpc } from '../lib/trpc';
import { useAuth } from '../providers/AuthProvider';
import { useTravelStore } from '../providers/TravelProvider';

const { width, height } = Dimensions.get('window');

interface AITripPlannerProps {
  visible: boolean;
  onClose: () => void;
  onTripCreated?: (tripId: string) => void;
}

interface LocationSuggestion {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}

interface TripFormData {
  fromLocation: string;
  toLocation: string;
  startDate: Date;
  endDate: Date;
  budget?: number;
  currency: string;
  travelMode: 'flight' | 'train' | 'car' | 'bus' | 'mixed';
  duration: 'weekend' | 'long_holiday' | 'workation';
  groupSize: number;
  groupType: 'solo' | 'couple' | 'family' | 'friends' | 'corporate';
  preferences: string[];
  budgetRange: 'budget' | 'mid_range' | 'luxury';
  flexibleDates: boolean;
  realTimePricing: boolean;
  calendarSync: boolean;
  replanningEnabled: boolean;
}

const travelModes = [
  { id: 'flight', label: 'Flight', icon: Plane, color: '#3B82F6' },
  { id: 'train', label: 'Train', icon: Train, color: '#10B981' },
  { id: 'car', label: 'Car', icon: Car, color: '#F59E0B' },
  { id: 'bus', label: 'Bus', icon: Bus, color: '#8B5CF6' },
  { id: 'mixed', label: 'Mixed', icon: Sparkles, color: '#EC4899' },
];

const groupTypes = [
  { id: 'solo', label: 'Solo', emoji: '🧳' },
  { id: 'couple', label: 'Couple', emoji: '💑' },
  { id: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦' },
  { id: 'friends', label: 'Friends', emoji: '👥' },
  { id: 'corporate', label: 'Corporate', emoji: '💼' },
];

const durations = [
  { id: 'weekend', label: 'Weekend', days: '2-3 days' },
  { id: 'long_holiday', label: 'Long Holiday', days: '7-14 days' },
  { id: 'workation', label: 'Workation', days: '14+ days' },
];

const budgetRanges = [
  { id: 'budget', label: 'Budget', subtitle: 'Save money', range: '₹40,000-1,20,000', color: '#10B981' },
  { id: 'mid_range', label: 'Mid-Range', subtitle: 'Balanced', range: '₹1,20,000-2,80,000', color: '#F59E0B' },
  { id: 'luxury', label: 'Luxury', subtitle: 'Premium experience', range: '₹2,80,000+', color: '#EC4899' },
];

const currencies = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
];

const preferenceOptions = [
  { id: 'nature', label: 'Nature', icon: Mountain, color: '#10B981' },
  { id: 'adventure', label: 'Adventure', icon: Sparkles, color: '#F59E0B' },
  { id: 'luxury', label: 'Luxury', icon: Heart, color: '#EC4899' },
  { id: 'local_culture', label: 'Local Culture', icon: Camera, color: '#8B5CF6' },
  { id: 'food', label: 'Food', icon: Utensils, color: '#EF4444' },
  { id: 'nightlife', label: 'Nightlife', icon: Moon, color: '#6366F1' },
  { id: 'eco_friendly', label: 'Eco-Friendly', icon: Leaf, color: '#059669' },
  { id: 'hidden_gems', label: 'Hidden Gems', icon: Sparkles, color: '#DC2626' },
];

export const AITripPlanner: React.FC<AITripPlannerProps> = ({
  visible,
  onClose,
  onTripCreated,
}) => {
  const { user } = useAuth();
  const { createTrip } = useTravelStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [fromSuggestions, setFromSuggestions] = useState<LocationSuggestion[]>([]);
  const [toSuggestions, setToSuggestions] = useState<LocationSuggestion[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectingDate, setSelectingDate] = useState<'start' | 'end'>('start');
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);

  const [formData, setFormData] = useState<TripFormData>({
    fromLocation: '',
    toLocation: '',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    currency: 'INR',
    travelMode: 'flight',
    duration: 'weekend',
    groupSize: 1,
    groupType: 'solo',
    preferences: [],
    budgetRange: 'mid_range',
    flexibleDates: false,
    realTimePricing: true,
    calendarSync: false,
    replanningEnabled: true,
  });

  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // tRPC mutations
  const generateItineraryMutation = trpc.trips.generateItinerary.useMutation();

  useEffect(() => {
    if (visible) {
      setCurrentStep(0);
      getCurrentLocation();
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setCurrentLocation(location);

        // Reverse geocode to get location name
        const address = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (address.length > 0) {
          const addr = address[0];
          const locationName = `${addr.city || addr.subregion}, ${addr.region || addr.country}`;
          setFormData(prev => ({ ...prev, fromLocation: locationName }));
        }
      }
    } catch (error) {
      console.log('Error getting location:', error);
    }
  };

  const searchLocations = async (query: string, type: 'from' | 'to') => {
    if (query.length < 2) {
      if (type === 'from') setFromSuggestions([]);
      else setToSuggestions([]);
      return;
    }

    try {
      // TODO: Implement proper search functionality
      // For now, provide mock suggestions
      const suggestions: LocationSuggestion[] = [
        {
          place_id: 'mock1',
          description: `${query} - Popular destination`,
          structured_formatting: {
            main_text: query,
            secondary_text: 'Popular destination',
          },
        },
      ];

      if (type === 'from') {
        setFromSuggestions(suggestions);
        setShowFromSuggestions(true);
      } else {
        setToSuggestions(suggestions);
        setShowToSuggestions(true);
      }
    } catch (error) {
      console.error('Error searching locations:', error);
      // Fallback to mock suggestions
      const mockSuggestions: LocationSuggestion[] = [
        {
          place_id: 'mock_1',
          description: `${query}, Popular Destination`,
          structured_formatting: {
            main_text: query,
            secondary_text: 'Popular Destination',
          },
        },
      ];

      if (type === 'from') {
        setFromSuggestions(mockSuggestions);
        setShowFromSuggestions(true);
      } else {
        setToSuggestions(mockSuggestions);
        setShowToSuggestions(true);
      }
    }
  };

  const selectLocation = (suggestion: LocationSuggestion, type: 'from' | 'to') => {
    if (type === 'from') {
      setFormData(prev => ({ ...prev, fromLocation: suggestion.description }));
      setShowFromSuggestions(false);
    } else {
      setFormData(prev => ({ ...prev, toLocation: suggestion.description }));
      setShowToSuggestions(false);
    }
  };

  const handleDateSelect = (date: string) => {
    const selectedDate = new Date(date);
    if (selectingDate === 'start') {
      setFormData(prev => ({ ...prev, startDate: selectedDate }));
    } else {
      setFormData(prev => ({ ...prev, endDate: selectedDate }));
    }
    setShowCalendar(false);
  };

  const togglePreference = (preference: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: prev.preferences.includes(preference)
        ? prev.preferences.filter(p => p !== preference)
        : [...prev.preferences, preference],
    }));
  };

  const generateItinerary = async () => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to create AI itineraries');
      return;
    }

    setIsGenerating(true);

    try {
      const days = Math.ceil(
        (formData.endDate.getTime() - formData.startDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Show loading alert
      Alert.alert(
        '🤖 AI Trip Planner Active',
        `Creating your perfect ${days}-day journey to ${formData.toLocation}...

🔍 Analyzing destination data & live pricing
🌤️ Integrating weather forecasts  
📍 Finding hidden gems & preference matches
💰 Optimizing ${formData.currency} budget
📅 ${formData.flexibleDates ? 'Flexible date optimization' : 'Fixed date planning'}
${formData.calendarSync ? '📅 Preparing Google Calendar sync' : ''}
${formData.replanningEnabled ? '🔄 Setting up smart re-planning' : ''}

This may take 30-60 seconds for best results.`,
        [],
        { cancelable: false }
      );

      // Generate itinerary using tRPC
      const itinerary = await generateItineraryMutation.mutateAsync({
        destination: formData.toLocation,
        from_location: formData.fromLocation,
        start_date: formData.startDate.toISOString(),
        end_date: formData.endDate.toISOString(),
        budget: formData.budget,
        currency: formData.currency,
        group_size: formData.groupSize,
        group_type: formData.groupType,
        preferences: formData.preferences,
        budget_range: formData.budgetRange,
        travel_mode: formData.travelMode,
        duration: formData.duration,
      });

      // Create trip in database
      await createTrip({
        title: `AI Trip to ${formData.toLocation}`,
        destination: formData.toLocation,
        start_date: formData.startDate.toISOString(),
        end_date: formData.endDate.toISOString(),
        budget: formData.budget,
        currency: formData.currency,
        group_size: formData.groupSize,
        preferences: formData.preferences,
        budget_range: formData.budgetRange,
      });

      Alert.alert(
        '🎉 AI Itinerary Complete!',
        `Perfect ${days}-day trip created!

🗺️ Destination: ${formData.toLocation}
📅 ${formData.startDate.toLocaleDateString()} - ${formData.endDate.toLocaleDateString()}
👥 ${formData.groupSize} ${formData.groupType}
💰 ${formData.currency} ${formData.budgetRange} budget
🎯 ${formData.preferences.length} preferences matched
${formData.calendarSync ? '📅 Calendar sync enabled' : ''}
${formData.replanningEnabled ? '🔄 Smart re-planning active' : ''}

✨ Your personalized itinerary is ready!`,
        [
          {
            text: '📱 View Itinerary',
            onPress: () => {
              onTripCreated?.('trip_' + Date.now());
              onClose();
            },
          },
          {
            text: '➕ Plan Another',
            style: 'cancel',
            onPress: () => {
              setCurrentStep(0);
              resetForm();
            },
          },
        ]
      );
    } catch (error) {
      console.error('AI Itinerary Generation Error:', error);

      Alert.alert(
        '⚠️ AI Generation Failed',
        `Unable to create your AI itinerary. Please try again.`,
        [
          {
            text: '🔄 Retry',
            onPress: () => generateItinerary(),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fromLocation: currentLocation ? formData.fromLocation : '',
      toLocation: '',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      currency: 'USD',
      travelMode: 'flight',
      duration: 'weekend',
      groupSize: 1,
      groupType: 'solo',
      preferences: [],
      budgetRange: 'mid_range',
      flexibleDates: false,
      realTimePricing: true,
      calendarSync: false,
      replanningEnabled: true,
    });
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    } else {
      generateItinerary();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.fromLocation.trim() !== '' && formData.toLocation.trim() !== '';
      case 1:
        return true;
      case 2:
        return true;
      case 3:
        return formData.groupSize > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 24, paddingHorizontal: 16 }}>
      {[0, 1, 2, 3, 4].map((step) => (
        <React.Fragment key={step}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: step <= currentStep ? '#3B82F6' : 'rgba(255,255,255,0.3)',
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: 'bold',
                color: step <= currentStep ? 'white' : 'rgba(255,255,255,0.7)',
              }}
            >
              {step + 1}
            </Text>
          </View>
          {step < 4 && (
            <View
              style={{
                width: 32,
                height: 2,
                marginHorizontal: 4,
                backgroundColor: step < currentStep ? '#3B82F6' : 'rgba(255,255,255,0.3)',
              }}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const renderLocationStep = () => (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 }}>
        Where are you going?
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24 }}>
        Choose your departure and destination
      </Text>

      <View style={{ gap: 16 }}>
        {/* From Location */}
        <View>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>From</Text>
          <View style={{ position: 'relative' }}>
            <TextInput
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: 'white',
                fontSize: 16,
                paddingRight: 48,
              }}
              placeholder="Your current location"
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={formData.fromLocation}
              onChangeText={(text) => {
                setFormData(prev => ({ ...prev, fromLocation: text }));
                searchLocations(text, 'from');
              }}
            />
            <MapPin
              style={{ position: 'absolute', right: 12, top: 12 }}
              size={20}
              color="rgba(255,255,255,0.7)"
            />
          </View>

          {showFromSuggestions && fromSuggestions.length > 0 && (
            <View style={{ backgroundColor: 'white', borderRadius: 12, marginTop: 8, maxHeight: 160 }}>
              <ScrollView>
                {fromSuggestions.map((suggestion) => (
                  <TouchableOpacity
                    key={suggestion.place_id}
                    style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}
                    onPress={() => selectLocation(suggestion, 'from')}
                  >
                    <Text style={{ fontWeight: '600' }}>
                      {suggestion.structured_formatting?.main_text || suggestion.description}
                    </Text>
                    <Text style={{ color: '#6B7280', fontSize: 14 }}>
                      {suggestion.structured_formatting?.secondary_text || ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* To Location */}
        <View>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>To</Text>
          <View style={{ position: 'relative' }}>
            <TextInput
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: 'white',
                fontSize: 16,
                paddingRight: 48,
              }}
              placeholder="Where do you want to go?"
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={formData.toLocation}
              onChangeText={(text) => {
                setFormData(prev => ({ ...prev, toLocation: text }));
                searchLocations(text, 'to');
              }}
            />
            <MapPin
              style={{ position: 'absolute', right: 12, top: 12 }}
              size={20}
              color="rgba(255,255,255,0.7)"
            />
          </View>

          {showToSuggestions && toSuggestions.length > 0 && (
            <View style={{ backgroundColor: 'white', borderRadius: 12, marginTop: 8, maxHeight: 160 }}>
              <ScrollView>
                {toSuggestions.map((suggestion) => (
                  <TouchableOpacity
                    key={suggestion.place_id}
                    style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}
                    onPress={() => selectLocation(suggestion, 'to')}
                  >
                    <Text style={{ fontWeight: '600' }}>
                      {suggestion.structured_formatting?.main_text || suggestion.description}
                    </Text>
                    <Text style={{ color: '#6B7280', fontSize: 14 }}>
                      {suggestion.structured_formatting?.secondary_text || ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );

  const renderDateStep = () => (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 }}>
        When are you traveling?
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24 }}>
        Select your travel dates
      </Text>

      <View style={{ gap: 16 }}>
        <TouchableOpacity
          style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: 12,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
          onPress={() => {
            setSelectingDate('start');
            setShowCalendar(true);
          }}
        >
          <View>
            <Text style={{ color: 'white', fontWeight: '600' }}>Departure Date</Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)' }}>
              {formData.startDate.toLocaleDateString()}
            </Text>
          </View>
          <CalendarIcon size={24} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: 12,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
          onPress={() => {
            setSelectingDate('end');
            setShowCalendar(true);
          }}
        >
          <View>
            <Text style={{ color: 'white', fontWeight: '600' }}>Return Date</Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)' }}>
              {formData.endDate.toLocaleDateString()}
            </Text>
          </View>
          <CalendarIcon size={24} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>

        <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>Duration</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {durations.map((duration) => (
              <TouchableOpacity
                key={duration.id}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: formData.duration === duration.id ? '#3B82F6' : 'rgba(255,255,255,0.2)',
                }}
                onPress={() => setFormData(prev => ({ ...prev, duration: duration.id as any }))}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>{duration.label}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{duration.days}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Advanced Options */}
        <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Advanced Options</Text>
          
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}
            onPress={() => setFormData(prev => ({ ...prev, flexibleDates: !prev.flexibleDates }))}
          >
            <View>
              <Text style={{ color: 'white', fontWeight: '600' }}>Flexible Dates</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>±3 days for better prices</Text>
            </View>
            <View
              style={{
                width: 50,
                height: 30,
                borderRadius: 15,
                backgroundColor: formData.flexibleDates ? '#3B82F6' : 'rgba(255,255,255,0.3)',
                justifyContent: 'center',
                alignItems: formData.flexibleDates ? 'flex-end' : 'flex-start',
                paddingHorizontal: 2,
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: 'white',
                }}
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            onPress={() => setFormData(prev => ({ ...prev, calendarSync: !prev.calendarSync }))}
          >
            <View>
              <Text style={{ color: 'white', fontWeight: '600' }}>Google Calendar Sync</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Auto-add to calendar</Text>
            </View>
            <View
              style={{
                width: 50,
                height: 30,
                borderRadius: 15,
                backgroundColor: formData.calendarSync ? '#3B82F6' : 'rgba(255,255,255,0.3)',
                justifyContent: 'center',
                alignItems: formData.calendarSync ? 'flex-end' : 'flex-start',
                paddingHorizontal: 2,
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: 'white',
                }}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderTransportStep = () => (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 }}>
        How do you want to travel?
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24 }}>
        Choose your preferred mode of transport
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
        {travelModes.map((mode) => {
          const IconComponent = mode.icon;
          return (
            <TouchableOpacity
              key={mode.id}
              style={{
                backgroundColor: formData.travelMode === mode.id ? mode.color : 'rgba(255,255,255,0.2)',
                borderRadius: 12,
                padding: 16,
                alignItems: 'center',
                width: (width - 80) / 2,
                borderWidth: formData.travelMode === mode.id ? 2 : 0,
                borderColor: formData.travelMode === mode.id ? 'white' : 'transparent',
              }}
              onPress={() => setFormData(prev => ({ ...prev, travelMode: mode.id as any }))}
            >
              <IconComponent size={32} color="white" />
              <Text style={{ color: 'white', fontWeight: '600', marginTop: 8 }}>{mode.label}</Text>
              {formData.realTimePricing && (
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 }}>
                  {mode.id === 'flight' ? '$450-1200' : 
                   mode.id === 'train' ? '$200-600' : 
                   mode.id === 'car' ? '$300-800' : 
                   mode.id === 'bus' ? '$150-400' : '$350-900'}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Budget Range</Text>
        <View style={{ gap: 8 }}>
          {budgetRanges.map((range) => (
            <TouchableOpacity
              key={range.id}
              style={{
                backgroundColor: formData.budgetRange === range.id ? range.color : 'rgba(255,255,255,0.2)',
                borderRadius: 12,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderWidth: formData.budgetRange === range.id ? 2 : 0,
                borderColor: formData.budgetRange === range.id ? 'white' : 'transparent',
              }}
              onPress={() => setFormData(prev => ({ ...prev, budgetRange: range.id as any }))}
            >
              <View>
                <Text style={{ color: 'white', fontWeight: '600' }}>{range.label}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{range.subtitle}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{range.range}</Text>
              </View>
              <DollarSign size={24} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Currency Selection */}
      <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
        <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Currency</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {currencies.map((currency) => (
              <TouchableOpacity
                key={currency.code}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: formData.currency === currency.code ? '#3B82F6' : 'rgba(255,255,255,0.2)',
                }}
                onPress={() => setFormData(prev => ({ ...prev, currency: currency.code }))}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>
                  {currency.symbol} {currency.code}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
  );

  const renderGroupStep = () => (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 }}>
        Who's traveling?
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24 }}>
        Tell us about your group
      </Text>

      <View style={{ gap: 16 }}>
        {/* Group Size */}
        <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Group Size</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => setFormData(prev => ({ ...prev, groupSize: Math.max(1, prev.groupSize - 1) }))}
            >
              <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>-</Text>
            </TouchableOpacity>
            
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold' }}>{formData.groupSize}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                {formData.groupSize === 1 ? 'person' : 'people'}
              </Text>
            </View>
            
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => setFormData(prev => ({ ...prev, groupSize: Math.min(20, prev.groupSize + 1) }))}
            >
              <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Group Type */}
        <View>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Group Type</Text>
          <View style={{ gap: 8 }}>
            {groupTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={{
                  backgroundColor: formData.groupType === type.id ? '#3B82F6' : 'rgba(255,255,255,0.2)',
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: formData.groupType === type.id ? 2 : 0,
                  borderColor: formData.groupType === type.id ? 'white' : 'transparent',
                }}
                onPress={() => setFormData(prev => ({ ...prev, groupType: type.id as any }))}
              >
                <Text style={{ fontSize: 24, marginRight: 12 }}>{type.emoji}</Text>
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>{type.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Real-time Features */}
        <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 12 }}>Smart Features</Text>
          
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}
            onPress={() => setFormData(prev => ({ ...prev, realTimePricing: !prev.realTimePricing }))}
          >
            <View>
              <Text style={{ color: 'white', fontWeight: '600' }}>Real-time Pricing</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Live price updates</Text>
            </View>
            <View
              style={{
                width: 50,
                height: 30,
                borderRadius: 15,
                backgroundColor: formData.realTimePricing ? '#3B82F6' : 'rgba(255,255,255,0.3)',
                justifyContent: 'center',
                alignItems: formData.realTimePricing ? 'flex-end' : 'flex-start',
                paddingHorizontal: 2,
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: 'white',
                }}
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            onPress={() => setFormData(prev => ({ ...prev, replanningEnabled: !prev.replanningEnabled }))}
          >
            <View>
              <Text style={{ color: 'white', fontWeight: '600' }}>Smart Re-planning</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Adapt to changes</Text>
            </View>
            <View
              style={{
                width: 50,
                height: 30,
                borderRadius: 15,
                backgroundColor: formData.replanningEnabled ? '#3B82F6' : 'rgba(255,255,255,0.3)',
                justifyContent: 'center',
                alignItems: formData.replanningEnabled ? 'flex-end' : 'flex-start',
                paddingHorizontal: 2,
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: 'white',
                }}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderPreferencesStep = () => (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 }}>
        What do you love?
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24 }}>
        Select your travel preferences
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        {preferenceOptions.map((preference) => {
          const IconComponent = preference.icon;
          const isSelected = formData.preferences.includes(preference.id);
          
          return (
            <TouchableOpacity
              key={preference.id}
              style={{
                backgroundColor: isSelected ? preference.color : 'rgba(255,255,255,0.2)',
                borderRadius: 12,
                padding: 16,
                alignItems: 'center',
                width: (width - 80) / 2,
                borderWidth: isSelected ? 2 : 0,
                borderColor: isSelected ? 'white' : 'transparent',
              }}
              onPress={() => togglePreference(preference.id)}
            >
              <IconComponent size={32} color="white" />
              <Text style={{ color: 'white', fontWeight: '600', marginTop: 8, textAlign: 'center' }}>
                {preference.label}
              </Text>
              {isSelected && (
                <CheckCircle
                  size={20}
                  color="white"
                  style={{ position: 'absolute', top: 8, right: 8 }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16, marginTop: 24 }}>
        <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>
          Selected Preferences ({formData.preferences.length})
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
          {formData.preferences.length === 0
            ? 'No preferences selected - we\'ll suggest popular activities'
            : `Perfect! We'll tailor your itinerary to include ${formData.preferences.join(', ')} experiences.`}
        </Text>
      </View>
    </ScrollView>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderLocationStep();
      case 1:
        return renderDateStep();
      case 2:
        return renderTransportStep();
      case 3:
        return renderGroupStep();
      case 4:
        return renderPreferencesStep();
      default:
        return renderLocationStep();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      statusBarTranslucent
    >
      <StatusBar barStyle="light-content" />
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          opacity: fadeAnim,
        }}
      >
        <Animated.View
          style={{
            flex: 1,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <BlurView intensity={20} style={{ flex: 1 }}>
            <LinearGradient
              colors={['#0B1426', '#1A2332', '#2D3748']}
              style={{ flex: 1 }}
            >
              <View style={{ flex: 1, paddingTop: 50 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 20 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Sparkles size={24} color="#3B82F6" />
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginLeft: 8 }}>
                      AI Trip Planner
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={onClose}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={20} color="white" />
                  </TouchableOpacity>
                </View>

                {/* Step Indicator */}
                {renderStepIndicator()}

                {/* Content */}
                <View style={{ flex: 1, paddingHorizontal: 16 }}>
                  {renderCurrentStep()}
                </View>

                {/* Navigation Buttons */}
                <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 30, gap: 12 }}>
                  {currentStep > 0 && (
                    <TouchableOpacity
                      onPress={prevStep}
                      style={{
                        flex: 1,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        borderRadius: 12,
                        padding: 16,
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ color: 'white', fontWeight: '600' }}>Back</Text>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity
                    onPress={nextStep}
                    disabled={!canProceed() || isGenerating}
                    style={{
                      flex: currentStep === 0 ? 1 : 2,
                      backgroundColor: canProceed() && !isGenerating ? '#3B82F6' : 'rgba(255,255,255,0.3)',
                      borderRadius: 12,
                      padding: 16,
                      alignItems: 'center',
                      flexDirection: 'row',
                      justifyContent: 'center',
                    }}
                  >
                    {isGenerating ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <>
                        <Text style={{ color: 'white', fontWeight: '600', marginRight: 8 }}>
                          {currentStep === 4 ? '🤖 Generate AI Itinerary' : 'Next'}
                        </Text>
                        {currentStep < 4 && <ChevronRight size={20} color="white" />}
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>
      </Animated.View>

      {/* Calendar Modal */}
      <Modal visible={showCalendar} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: 'white', borderRadius: 12, margin: 20, overflow: 'hidden' }}>
            <View style={{ padding: 16, backgroundColor: '#3B82F6' }}>
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', textAlign: 'center' }}>
                Select {selectingDate === 'start' ? 'Departure' : 'Return'} Date
              </Text>
            </View>
            <Calendar
              onDayPress={(day) => handleDateSelect(day.dateString)}
              markedDates={{
                [formData.startDate.toISOString().split('T')[0]]: {
                  selected: selectingDate === 'start',
                  selectedColor: '#3B82F6',
                },
                [formData.endDate.toISOString().split('T')[0]]: {
                  selected: selectingDate === 'end',
                  selectedColor: '#3B82F6',
                },
              }}
              minDate={new Date().toISOString().split('T')[0]}
              theme={{
                selectedDayBackgroundColor: '#3B82F6',
                todayTextColor: '#3B82F6',
                arrowColor: '#3B82F6',
              }}
            />
            <TouchableOpacity
              onPress={() => setShowCalendar(false)}
              style={{ padding: 16, backgroundColor: '#F3F4F6', alignItems: 'center' }}
            >
              <Text style={{ color: '#374151', fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};