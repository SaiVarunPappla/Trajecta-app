import { AITripPlanner } from '@/components/AITripPlanner';
import { useTravelStore } from '@/providers/TravelProvider';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import {
    Calendar,
    Camera,
    CheckCircle,
    Clock,
    MapPin,
    Navigation,
    Sparkles,
    Star,
    TrendingUp,
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    ImageBackground,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { MapsService } from '../../lib/services/maps';

const quickActions = [
  {
    id: 'plan-trip',
    title: 'AI Trip Planner',
    subtitle: 'Smart Travel Assistant',
    icon: Sparkles,
    gradient: ['#667eea', '#764ba2', '#f093fb'] as const,
    action: 'ai-planner',
  },
  {
    id: 'ar-navigate',
    title: 'AR Navigate',
    subtitle: 'Live Guidance',
    icon: Navigation,
    gradient: ['#FF6B6B', '#FF8E53'] as const,
    route: '/ar-navigation',
  },
  {
    id: 'explore',
    title: 'Explore',
    subtitle: 'Nearby Places',
    icon: MapPin,
    gradient: ['#4ECDC4', '#44A08D'] as const,
    route: '/nearby-places',
  },
  {
    id: 'capture',
    title: 'Capture',
    subtitle: 'AR Photos',
    icon: Camera,
    gradient: ['#A8E6CF', '#7FCDCD'] as const,
    route: '/ar-camera',
  },
  {
    id: 'test-connection',
    title: 'Test Connection',
    subtitle: 'Verify Setup',
    icon: CheckCircle,
    gradient: ['#10B981', '#059669'] as const,
    route: '/test-connection',
  },
];

type TrendingDestination = {
  id: string;
  name: string;
  image: string;
  rating: number;
  activities: number;
};

const defaultTrending: TrendingDestination[] = [
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    rating: 4.9,
    activities: 127,
  },
  {
    id: 'santorini',
    name: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80',
    rating: 4.8,
    activities: 89,
  },
  {
    id: 'bali',
    name: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800&q=80',
    rating: 4.7,
    activities: 156,
  },
];

export default function HomeScreen() {
  const { currentTrip } = useTravelStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const [greeting, setGreeting] = useState<string>('');
  const { width } = useWindowDimensions();
  const [trending, setTrending] = useState<TrendingDestination[]>(defaultTrending);
  const [loadingTrending, setLoadingTrending] = useState<boolean>(false);
  const [showAIPlanner, setShowAIPlanner] = useState(false);

  const fetchTrending = useCallback(async () => {
    try {
      setLoadingTrending(true);
      
      // Get user's current location first
      let userLocation = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          userLocation = location;
        }
      } catch (locationError) {
        console.log('Location access denied, using default destinations');
      }
      
      // Try to fetch from Google Places API with trending destinations
      const googleApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDwAknBYDLZBp0qEhI-zJEiHe5tq-9vqUo';
      
      if (googleApiKey && googleApiKey !== 'your_api_key_here') {
        try {
          // If we have user location, search for nearby tourist attractions
          if (userLocation) {
            const nearbyPlaces = await MapsService.getNearbyPlaces(
              {
                lat: userLocation.coords.latitude,
                lng: userLocation.coords.longitude,
              },
              'tourist_attraction',
              50000 // 50km radius
            );
            
            if (nearbyPlaces && nearbyPlaces.length > 0) {
              const trendingFromNearby: TrendingDestination[] = nearbyPlaces.slice(0, 6).map((place: any, index: number) => ({
                id: place.place_id || `nearby_${index}`,
                name: place.name || 'Amazing Place',
                image: place.photos && place.photos.length > 0 
                  ? MapsService.getPhotoUrl(place.photos[0].photo_reference, 800)
                  : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
                rating: place.rating || 4.5,
                activities: Math.floor(Math.random() * 100) + 50,
              }));
              
              setTrending(trendingFromNearby);
              return;
            }
          }
          
          // Fallback to popular Indian destinations
          const popularIndianCities = [
            'ChIJbU60yXAWrjsR4E9-A9CCeKs', // New Delhi
            'ChIJwe1EZjDG5zsRaYxkjY_tpF0', // Mumbai
            'ChIJ3S-JXmauEmsRUcIaakb8vi8', // Jaipur
            'ChIJbfVQBfC5rjsRb7ZkMNLkKfI', // Agra
            'ChIJ5ygKVt-YrjsRoOXlBaHraaM', // Goa
            'ChIJbU60yXAWrjsR4E9-A9CCeKs'  // Kerala
          ];
          
          const trendingDestinations: TrendingDestination[] = [];
          
          for (const placeId of popularIndianCities.slice(0, 4)) {
            try {
              const response = await fetch(
                `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,rating,photos,geometry&key=${googleApiKey}`
              );
              
              const data = await response.json();
              
              if (data.status === 'OK' && data.result) {
                const place = data.result;
                let imageUrl = 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800&q=80';
                
                // Get photo from Google Places if available
                if (place.photos && place.photos.length > 0) {
                  const photoReference = place.photos[0].photo_reference;
                  imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photoReference}&key=${googleApiKey}`;
                }
                
                trendingDestinations.push({
                  id: placeId,
                  name: place.name || 'Amazing Destination',
                  image: imageUrl,
                  rating: place.rating || 4.5,
                  activities: Math.floor(Math.random() * 200) + 50 // Random activity count
                });
              }
            } catch (placeError) {
              console.log('Error fetching place details:', placeError);
            }
          }
          
          if (trendingDestinations.length > 0) {
            setTrending(trendingDestinations);
            return;
          }
        } catch (apiError) {
          console.log('Google Places API error:', apiError);
        }
      }
      
      // Fallback to curated trending destinations with high-quality images
      const curatedTrending: TrendingDestination[] = [
        {
          id: 'paris',
          name: 'Paris, France',
          image: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800&q=80',
          rating: 4.9,
          activities: 256,
        },
        {
          id: 'tokyo',
          name: 'Tokyo, Japan',
          image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
          rating: 4.8,
          activities: 334,
        },
        {
          id: 'dubai',
          name: 'Dubai, UAE',
          image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
          rating: 4.7,
          activities: 289,
        },
        {
          id: 'singapore',
          name: 'Singapore',
          image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80',
          rating: 4.8,
          activities: 207,
        },
        {
          id: 'bali',
          name: 'Bali, Indonesia',
          image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800&q=80',
          rating: 4.6,
          activities: 195,
        },
        {
          id: 'santorini',
          name: 'Santorini, Greece',
          image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80',
          rating: 4.9,
          activities: 128,
        },
        {
          id: 'maldives',
          name: 'Maldives',
          image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
          rating: 4.8,
          activities: 89,
        },
        {
          id: 'iceland',
          name: 'Reykjavik, Iceland',
          image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
          rating: 4.7,
          activities: 156,
        }
      ];
      
      // Shuffle and select 6 random destinations
      const shuffled = curatedTrending.sort(() => 0.5 - Math.random());
      setTrending(shuffled.slice(0, 6));
      
    } catch (e) {
      console.log('Using default trending destinations due to error:', e);
      setTrending(defaultTrending);
    } finally {
      setLoadingTrending(false);
    }
  }, []);

  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();
    floatAnimation.start();

    return () => {
      pulseAnimation.stop();
      floatAnimation.stop();
    };
  }, [fadeAnim, slideAnim, pulseAnim, floatAnim]);

  const handleQuickAction = (action: typeof quickActions[0]) => {
    if (action.action === 'ai-planner') {
      setShowAIPlanner(true);
    } else if (action.route) {
      router.push(action.route as any);
    }
  };

  const handleTripCreated = (tripId: string) => {
    // Navigate to the explore page to see the created trip
    router.push('/(tabs)/explore');
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.greetingContainer}>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.username}>Explorer</Text>
            </View>
            <Animated.View
              style={{
                transform: [{ scale: pulseAnim }],
              }}
            >
              <TouchableOpacity style={styles.profileButton}>
                <LinearGradient colors={['#00D4FF', '#7C3AED']} style={styles.profileGradient}>
                  <Text style={styles.profileInitial}>T</Text>
                </LinearGradient>
                <View style={styles.profileBadge}>
                  <View style={styles.profileBadgeDot} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          {currentTrip && (
            <Animated.View
              style={[
                styles.currentTripCard,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <BlurView intensity={20} style={styles.tripCardBlur}>
                <LinearGradient
                  colors={['rgba(0, 212, 255, 0.1)', 'rgba(124, 58, 237, 0.1)']}
                  style={styles.tripCardGradient}
                >
                  <View style={styles.tripCardHeader}>
                    <MapPin size={20} color="#00D4FF" />
                    <Text style={styles.tripCardTitle}>Current Trip</Text>
                  </View>
                  <Text style={styles.tripDestination}>{currentTrip.destination}</Text>
                  <View style={styles.tripDetails}>
                    <View style={styles.tripDetail}>
                      <Calendar size={16} color="#E2E8F0" />
                      <Text style={styles.tripDetailText}>{currentTrip.duration}</Text>
                    </View>
                    <View style={styles.tripDetail}>
                      <Clock size={16} color="#E2E8F0" />
                      <Text style={styles.tripDetailText}>Day {Math.ceil((new Date().getTime() - new Date(currentTrip.start_date).getTime()) / (1000 * 60 * 60 * 24)) || 1}</Text>
                    </View>
                  </View>
                </LinearGradient>
              </BlurView>
            </Animated.View>
          )}

          <Animated.View
            style={[
              styles.quickActionsContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => {
                const IconComponent = action.icon;
                
                return (
                  <Animated.View
                    key={action.id}
                    style={[
                      { width: (width - 60) / 2 },
                      {
                        transform: [{ translateY: floatAnim }],
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.quickActionCard}
                      onPress={() => handleQuickAction(action)}
                    >
                      <LinearGradient 
                        colors={action.gradient} 
                        style={styles.quickActionGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <View style={styles.quickActionIconContainer}>
                          <IconComponent size={28} color="#FFFFFF" />
                          <View style={styles.quickActionGlow} />
                        </View>
                        <Text style={styles.quickActionTitle}>
                          {action.title}
                        </Text>
                        <Text style={styles.quickActionSubtitle}>
                          {action.subtitle}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.trendingContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Trending Destinations</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {trending.map((destination, index) => (
                <Animated.View
                  key={destination.id}
                  style={[
                    styles.destinationCard,
                    {
                      transform: [
                        {
                          translateY: floatAnim.interpolate({
                            inputRange: [-10, 0],
                            outputRange: [-5 - index * 2, index * 2],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    testID={`trending-destination-${destination.id}`}
                    style={styles.destinationCardTouchable}
                    onPress={() =>
                      router.push({
                        pathname: '/trip-planner',
                        params: { q: destination.name },
                      } as any)
                    }
                  >
                    <ImageBackground
                      source={{ uri: destination.image }}
                      style={styles.destinationImage}
                      imageStyle={styles.destinationImageStyle}
                    >
                      <LinearGradient
                        colors={['transparent', 'rgba(0, 0, 0, 0.8)']}
                        style={styles.destinationOverlay}
                      >
                        <View style={styles.destinationBadge}>
                          <Text style={styles.destinationBadgeText}>HOT</Text>
                        </View>
                        <View style={styles.destinationInfo}>
                          <Text style={styles.destinationName}>{destination.name}</Text>
                          <View style={styles.destinationStats}>
                            <View style={styles.destinationStat}>
                              <Star size={14} color="#FFD700" />
                              <Text style={styles.destinationRating}>{destination.rating}</Text>
                            </View>
                            <View style={styles.destinationStat}>
                              <TrendingUp size={14} color="#00D4FF" />
                              <Text style={styles.destinationActivities}>
                                {destination.activities} activities
                              </Text>
                            </View>
                          </View>
                        </View>
                      </LinearGradient>
                    </ImageBackground>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
      
      {/* AI Trip Planner Modal */}
      <AITripPlanner
        visible={showAIPlanner}
        onClose={() => setShowAIPlanner(false)}
        onTripCreated={handleTripCreated}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, },
  background: { flex: 1 },
  scrollView: { flex: 1,paddingTop: 30 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 20,
  },
  greetingContainer: { flex: 1 },
  greeting: { fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', marginBottom: 4 },
  username: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  profileButton: { width: 50, height: 50 },
  profileGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  profileBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0B1426',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBadgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4ECDC4' },
  profileInitial: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  currentTripCard: { marginHorizontal: 20, marginBottom: 30, borderRadius: 20, overflow: 'hidden' },
  tripCardBlur: { padding: 20 },
  tripCardGradient: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tripCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  tripCardTitle: { fontSize: 16, color: '#00D4FF', fontWeight: '600', marginLeft: 8 },
  tripDestination: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 15 },
  tripDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  tripDetail: { flexDirection: 'row', alignItems: 'center' },
  tripDetailText: { fontSize: 14, color: '#E2E8F0', marginLeft: 6 },
  quickActionsContainer: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 20 },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  quickActionCard: {
    marginBottom: 15,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  quickActionGradient: {
    padding: 16,
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
    position: 'relative',
  },
  quickActionIconContainer: { position: 'relative', marginBottom: 12 },
  quickActionGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    opacity: 0.5,
  },
  quickActionTitle: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF', marginTop: 10, textAlign: 'center' },
  quickActionSubtitle: { fontSize: 12, color: 'rgba(255, 255, 255, 0.8)', marginTop: 4, textAlign: 'center' },
  trendingContainer: { paddingBottom: 100 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  seeAllText: { fontSize: 14, color: '#00D4FF', fontWeight: '600' },
  destinationCard: {
    width: 280,
    height: 200,
    marginLeft: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  destinationCardTouchable: { flex: 1 },
  destinationImage: { flex: 1 },
  destinationImageStyle: { borderRadius: 20 },
  destinationBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  destinationBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
  destinationOverlay: { flex: 1, justifyContent: 'flex-end' },
  destinationInfo: { padding: 20 },
destinationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  destinationStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  destinationStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destinationRating: {
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  destinationActivities: {
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  // Promotional Banner Styles
  promoCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  promoCardTouchable: {
    flex: 1,
  },
  promoGradient: {
    padding: 20,
    position: 'relative',
  },
  promoBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  promoBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  promoContent: {
    paddingRight: 60,
  },
  promoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  promoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  promoSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
    lineHeight: 20,
  },
  promoFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  promoFeature: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginRight: 16,
    marginBottom: 4,
  },
  promoCTA: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  promoCTAText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Featured Action Styles
  featuredActionCard: {
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 16,
  },
  featuredActionGradient: {
    minHeight: 140,
    position: 'relative',
  },
  actionBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  actionBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  featuredActionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  featuredActionSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  featuredActionDescription: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 6,
    textAlign: 'center',
  },
});
