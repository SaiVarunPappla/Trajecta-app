import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import {
  Sparkles,
  MapPin,
  Calendar,
  TrendingUp,
  Camera,
  Navigation,
  Star,
  Clock,
} from 'lucide-react-native';
import { useTravelStore } from '@/providers/TravelProvider';

const quickActions = [
  {
    id: 'plan-trip',
    title: 'Plan Trip',
    subtitle: 'AI Assistant',
    icon: Sparkles,
    gradient: ['#00D4FF', '#7C3AED'] as const,
    route: '/trip-planner',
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
    route: '/(tabs)/explore',
  },
  {
    id: 'capture',
    title: 'Capture',
    subtitle: 'AR Photos',
    icon: Camera,
    gradient: ['#A8E6CF', '#7FCDCD'] as const,
    route: '/ar-camera',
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

  const fetchTrending = useCallback(async () => {
    try {
      setLoadingTrending(true);
      const res = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'Return 6 trending travel destinations as JSON array with keys: id, name, image (unsplash url), rating (0-5), activities (int). Only JSON.',
            },
            {
              role: 'user',
              content: 'Trending destinations worldwide, photogenic and popular this month.',
            },
          ],
        }),
      });
      const data = await res.json();
      const parsed = JSON.parse(data.completion ?? '[]') as TrendingDestination[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setTrending(parsed.slice(0, 6));
      }
    } catch (e) {
      console.log('Failed to fetch trending, using defaults', e);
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
                      <Text style={styles.tripDetailText}>Day {currentTrip.currentDay}</Text>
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
                      onPress={() => router.push(action.route as any)}
                    >
                      <LinearGradient colors={action.gradient} style={styles.quickActionGradient}>
                        <View style={styles.quickActionIconContainer}>
                          <IconComponent size={28} color="#FFFFFF" />
                          <View style={styles.quickActionGlow} />
                        </View>
                        <Text style={styles.quickActionTitle}>{action.title}</Text>
                        <Text style={styles.quickActionSubtitle}>{action.subtitle}</Text>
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
              <TouchableOpacity>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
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
  quickActionsContainer: { paddingHorizontal: 20, marginBottom: 30 },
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
    padding: 20,
    alignItems: 'center',
    minHeight: 140,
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
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  seeAllText: { fontSize: 14, color: '#00D4FF', fontWeight: '600' },
  destinationCard: {
    width: 300,
    height: 220,
    marginLeft: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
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
    marginLeft: 4,
  },
});
