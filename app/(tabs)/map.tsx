import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  MapPin,
  Navigation,
  Layers,
  Search,
  Filter,
  Compass,
  Zap,
  Star,
  Clock,
} from 'lucide-react-native';
import { router } from 'expo-router';

const { width, height } = Dimensions.get('window');

const mapPins = [
  { id: '1', x: width * 0.3, y: height * 0.4, type: 'restaurant', name: 'Ramen Yokocho' },
  { id: '2', x: width * 0.7, y: height * 0.3, type: 'attraction', name: 'Senso-ji Temple' },
  { id: '3', x: width * 0.5, y: height * 0.6, type: 'hotel', name: 'Tokyo Hotel' },
  { id: '4', x: width * 0.2, y: height * 0.7, type: 'activity', name: 'Karaoke Box' },
  { id: '5', x: width * 0.8, y: height * 0.5, type: 'shopping', name: 'Shibuya Mall' },
];

const nearbyPlaces = [
  {
    id: '1',
    name: 'Senso-ji Temple',
    distance: '0.3 km',
    rating: 4.8,
    type: 'attraction',
    estimatedTime: '5 min walk',
  },
  {
    id: '2',
    name: 'Ramen Yokocho',
    distance: '0.5 km',
    rating: 4.6,
    type: 'restaurant',
    estimatedTime: '7 min walk',
  },
  {
    id: '3',
    name: 'Tokyo Skytree',
    distance: '1.2 km',
    rating: 4.7,
    type: 'attraction',
    estimatedTime: '15 min walk',
  },
];

export default function MapScreen() {
  const [selectedPin, setSelectedPin] = useState<any>(null);
  const [mapMode, setMapMode] = useState<'standard' | 'satellite' | 'ar'>('standard');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [directionText, setDirectionText] = useState<string>('');
  const fetchMapboxDirections = useCallback(async (): Promise<void> => {
    try {
      const token = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '';
      if (!token) {
        setDirectionText('Set EXPO_PUBLIC_MAPBOX_TOKEN to enable Mapbox directions');
        return;
      }
      const origin: [number, number] = [139.7006, 35.6895];
      const dest: [number, number] = [139.7967, 35.7119];
      const url = "https://api.mapbox.com/directions/v5/mapbox/walking/${origin[0]},${origin[1]};${dest[0]},${dest[1]}?overview=simplified&steps=true&access_token=${token}";
      const res = await fetch(url);
      const json = await res.json();
      const step = json?.routes?.[0]?.legs?.[0]?.steps?.[0]?.maneuver?.instruction as string | undefined;
      if (step) setDirectionText(step);
    } catch (e) {
      console.log('Mapbox directions error', e);
      setDirectionText('Failed to load directions');
    }
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
    fetchMapboxDirections();

    return () => pulseAnimation.stop();
  }, [fetchMapboxDirections, fadeAnim, slideAnim, pulseAnim]);

  const getPinColor = (type: string) => {
    switch (type) {
      case 'restaurant': return '#FF6B6B';
      case 'attraction': return '#4ECDC4';
      case 'hotel': return '#FFD93D';
      case 'activity': return '#A8E6CF';
      case 'shopping': return '#FF8E53';
      default: return '#00D4FF';
    }
  };

  const renderMapPin = (pin: any) => (
    <Animated.View
      key={pin.id}
      style={[
        styles.mapPin,
        {
          left: pin.x - 20,
          top: pin.y - 40,
          opacity: fadeAnim,
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => setSelectedPin(pin)}
        style={styles.pinTouchable}
      >
        <Animated.View
          style={[
            styles.pinContainer,
            {
              transform: [{ scale: selectedPin?.id === pin.id ? pulseAnim : 1 }],
            },
          ]}
        >
          <LinearGradient
            colors={[getPinColor(pin.type), getPinColor(pin.type) + '80']}
            style={styles.pinGradient}
          >
            <MapPin size={20} color="#FFFFFF" />
          </LinearGradient>
          {selectedPin?.id === pin.id && (
            <View style={styles.pinLabel}>
              <Text style={styles.pinLabelText}>{pin.name}</Text>
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <BlurView intensity={20} style={styles.headerBlur}>
              <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                  <Text style={styles.headerTitle}>Smart Map</Text>
                  <Text style={styles.headerSubtitle}>Tokyo, Japan</Text>
                </View>
                <View style={styles.headerRight}>
                  <TouchableOpacity style={styles.headerButton}>
                    <Search size={20} color="#00D4FF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.headerButton}>
                    <Filter size={20} color="#00D4FF" />
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </Animated.View>

          <View style={styles.mapContainer}>
            <LinearGradient
              colors={['#1A2332', '#2D3748', '#4A5568']}
              style={styles.mapBackground}
            >
              <View style={styles.mapGrid}>
                {Array.from({ length: 20 }).map((_, i) => (
                  <View key={i} style={styles.gridLine} />
                ))}
              </View>

              <View style={styles.userLocation}>
                <Animated.View
                  style={[
                    styles.userDot,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#00D4FF', '#7C3AED']}
                    style={styles.userDotGradient}
                  />
                </Animated.View>
              </View>

              {mapPins.map(renderMapPin)}

              <Animated.View
                style={[
                  styles.compassContainer,
                  {
                    opacity: fadeAnim,
                  },
                ]}
              >
                <TouchableOpacity style={styles.compassButton}>
                  <BlurView intensity={20} style={styles.compassBlur}>
                    <Compass size={24} color="#00D4FF" />
                  </BlurView>
                </TouchableOpacity>
              </Animated.View>
            </LinearGradient>
          </View>

          <Animated.View
            style={[
              styles.mapControls,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <BlurView intensity={20} style={styles.controlsBlur}>
              <View style={styles.controlsContent}>
                <TouchableOpacity
                  style={[styles.controlButton, mapMode === 'standard' && styles.activeControl]}
                  onPress={() => setMapMode('standard')}
                >
                  <Layers size={20} color={mapMode === 'standard' ? '#FFFFFF' : '#00D4FF'} />
                  <Text style={[styles.controlText, mapMode === 'standard' && styles.activeControlText]}>
                    Map
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.controlButton, mapMode === 'ar' && styles.activeControl]}
                  onPress={() => setMapMode('ar')}
                >
                  <Zap size={20} color={mapMode === 'ar' ? '#FFFFFF' : '#00D4FF'} />
                  <Text style={[styles.controlText, mapMode === 'ar' && styles.activeControlText]}>
                    AR
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.navigationButton} onPress={() => router.push('/ar-navigation' as any)}>
                  <LinearGradient
                    colors={['#00D4FF', '#7C3AED']}
                    style={styles.navigationGradient}
                  >
                    <Navigation size={20} color="#FFFFFF" />
                    <Text style={styles.navigationText}>Navigate</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          <Animated.View
            style={[
              styles.bottomSheet,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <BlurView intensity={20} style={styles.bottomSheetBlur}>
              <View style={styles.bottomSheetContent}>
                <View style={styles.bottomSheetHandle} />
                <Text style={styles.bottomSheetTitle}>Nearby Places</Text>
                {directionText ? (
                  <Text style={{ color: '#A0AEC0', marginBottom: 8 }} testID="mapbox-direction-text">{directionText}</Text>
                ) : null}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {nearbyPlaces.map((place, index) => (
                    <TouchableOpacity key={place.id} style={styles.placeCard}>
                      <View style={styles.placeCardContent}>
                        <View style={styles.placeHeader}>
                          <Text style={styles.placeName}>{place.name}</Text>
                          <View style={styles.placeRating}>
                            <Star size={12} color="#FFD700" />
                            <Text style={styles.ratingText}>{place.rating}</Text>
                          </View>
                        </View>
                        
                        <View style={styles.placeDetails}>
                          <View style={styles.placeDetail}>
                            <MapPin size={12} color="#00D4FF" />
                            <Text style={styles.detailText}>{place.distance}</Text>
                          </View>
                          <View style={styles.placeDetail}>
                            <Clock size={12} color="#00D4FF" />
                            <Text style={styles.detailText}>{place.estimatedTime}</Text>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </BlurView>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    zIndex: 10,
  },
  headerBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#00D4FF',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  mapBackground: {
    flex: 1,
    position: 'relative',
  },
  mapGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridLine: {
    width: width / 10,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: height / 20,
  },
  userLocation: {
    position: 'absolute',
    top: height * 0.5,
    left: width * 0.5 - 30,
    zIndex: 5,
  },
  userDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  userDotGradient: {
    flex: 1,
    borderRadius: 10,
  },
  mapPin: {
    position: 'absolute',
    zIndex: 3,
  },
  pinTouchable: {
    padding: 10,
  },
  pinContainer: {
    alignItems: 'center',
  },
  pinGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pinLabel: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  pinLabelText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  compassContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  compassButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
  },
  compassBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapControls: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  controlsBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  controlsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 12,
  },
  activeControl: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
  },
  controlText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  activeControlText: {
    color: '#FFFFFF',
  },
  navigationButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  navigationGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  navigationText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  bottomSheet: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  bottomSheetBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  bottomSheetContent: {
    padding: 20,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  placeCard: {
    width: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  placeCardContent: {
    padding: 12,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  placeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 8,
  },
  placeRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 2,
  },
  placeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  placeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    marginLeft: 4,
  },
});