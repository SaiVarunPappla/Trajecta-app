import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import {
    ArrowLeft,
    Camera,
    Clock,
    Heart,
    Loader2,
    MapPin,
    Navigation,
    Star,
    Users
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface NearbyPlace {
  id: string;
  name: string;
  description: string;
  image: string;
  rating: number;
  distance: string;
  category: string;
  timings: string;
  entryFee: string;
  highlights: string[];
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

// Sample nearby places data - in a real app this would come from Google Places API
const generateNearbyPlaces = (userLocation: { latitude: number; longitude: number }): NearbyPlace[] => {
  return [
    {
      id: 'nearby-1',
      name: 'Local Heritage Museum',
      description: 'Discover the rich history and culture of your local area with artifacts and interactive exhibits.',
      image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=600&q=80',
      rating: 4.5,
      distance: '0.8 km',
      category: 'Museum',
      timings: '9:00 AM - 6:00 PM',
      entryFee: '₹50',
      highlights: ['Historical Artifacts', 'Interactive Exhibits', 'Guided Tours'],
      coordinates: {
        latitude: userLocation.latitude + 0.007,
        longitude: userLocation.longitude + 0.007,
      },
    },
    {
      id: 'nearby-2',
      name: 'City Central Park',
      description: 'A beautiful green space perfect for morning walks, jogging, and family picnics with lake views.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
      rating: 4.7,
      distance: '1.2 km',
      category: 'Park',
      timings: '5:00 AM - 9:00 PM',
      entryFee: 'Free',
      highlights: ['Lake Views', 'Walking Trails', 'Children\'s Play Area'],
      coordinates: {
        latitude: userLocation.latitude - 0.010,
        longitude: userLocation.longitude + 0.009,
      },
    },
    {
      id: 'nearby-3',
      name: 'Artisan Craft Market',
      description: 'Local artisans showcase handmade crafts, traditional art, and authentic local cuisine.',
      image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
      rating: 4.3,
      distance: '2.1 km',
      category: 'Market',
      timings: '10:00 AM - 8:00 PM',
      entryFee: 'Free',
      highlights: ['Handmade Crafts', 'Local Cuisine', 'Cultural Shows'],
      coordinates: {
        latitude: userLocation.latitude + 0.015,
        longitude: userLocation.longitude - 0.012,
      },
    },
    {
      id: 'nearby-4',
      name: 'Scenic Viewpoint',
      description: 'Panoramic views of the city skyline, perfect for photography and sunset watching.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
      rating: 4.8,
      distance: '3.5 km',
      category: 'Viewpoint',
      timings: '24 Hours',
      entryFee: 'Free',
      highlights: ['City Views', 'Photography Spot', 'Sunset Views'],
      coordinates: {
        latitude: userLocation.latitude + 0.025,
        longitude: userLocation.longitude + 0.020,
      },
    },
    {
      id: 'nearby-5',
      name: 'Historic Temple',
      description: 'Ancient temple with beautiful architecture and peaceful surroundings for meditation.',
      image: 'https://images.unsplash.com/photo-1609952020041-66e09cd1bc7a?w=600&q=80',
      rating: 4.6,
      distance: '4.2 km',
      category: 'Religious',
      timings: '5:00 AM - 10:00 PM',
      entryFee: 'Free',
      highlights: ['Ancient Architecture', 'Peaceful Environment', 'Religious Significance'],
      coordinates: {
        latitude: userLocation.latitude - 0.030,
        longitude: userLocation.longitude - 0.025,
      },
    },
  ];
};

export default function NearbyPlacesScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState('🔄 Detecting your location...');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const requestLocationPermission = useCallback(async () => {
    try {
      setIsLoading(true);
      setLocationStatus('🔄 Requesting location permission...');

      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setLocationStatus('❌ Location permission denied');
        Alert.alert(
          'Location Permission Required',
          'To show nearby places, please enable location access in settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Go Back', onPress: () => router.back() },
          ]
        );
        return;
      }

      setLocationStatus('📍 Getting your current location...');
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const userCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setUserLocation(userCoords);
      setLocationStatus('✅ Location detected successfully!');
      
      // Generate nearby places based on user location
      const places = generateNearbyPlaces(userCoords);
      setNearbyPlaces(places);

      // Start animations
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

    } catch (error) {
      console.error('Location error:', error);
      setLocationStatus('❌ Failed to get location');
      Alert.alert(
        'Location Error',
        'Unable to get your location. Please try again or check your GPS settings.',
        [
          { text: 'Retry', onPress: requestLocationPermission },
          { text: 'Go Back', onPress: () => router.back() },
        ]
      );
    } finally {
      setIsLoading(false);
    }
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    requestLocationPermission();
  }, [requestLocationPermission]);

  const handlePlaceSelect = (place: NearbyPlace) => {
    setSelectedPlace(place);
  };

  const handleBack = () => {
    if (selectedPlace) {
      setSelectedPlace(null);
    } else {
      router.back();
    }
  };

  const getDirections = (place: NearbyPlace) => {
    if (!userLocation) return;
    
    const url = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${place.coordinates.latitude},${place.coordinates.longitude}`;
    // In a real app, you would use Linking.openURL(url)
    Alert.alert('Navigation', `Directions to ${place.name}`);
  };

  const renderPlaceCard = (place: NearbyPlace) => (
    <TouchableOpacity
      key={place.id}
      style={styles.placeCard}
      onPress={() => handlePlaceSelect(place)}
    >
      <Image source={{ uri: place.image }} style={styles.placeImage} />
      <View style={styles.placeInfo}>
        <View style={styles.placeHeader}>
          <Text style={styles.placeName}>{place.name}</Text>
          <View style={styles.placeRating}>
            <Star size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{place.rating}</Text>
          </View>
        </View>
        <Text style={styles.placeDescription} numberOfLines={2}>{place.description}</Text>
        <View style={styles.placeDetails}>
          <View style={styles.placeDetail}>
            <MapPin size={12} color="#00D4FF" />
            <Text style={styles.detailText}>{place.distance}</Text>
          </View>
          <View style={styles.placeDetail}>
            <Clock size={12} color="#00D4FF" />
            <Text style={styles.detailText}>{place.category}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderPlaceDetails = () => {
    if (!selectedPlace) return null;

    return (
      <ScrollView style={styles.detailsContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.detailsImageContainer}>
          <Image source={{ uri: selectedPlace.image }} style={styles.detailsMainImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
            style={styles.detailsImageOverlay}
          >
            <TouchableOpacity style={styles.favoriteButton}>
              <BlurView intensity={20} style={styles.favoriteBlur}>
                <Heart size={20} color="#FF6B6B" />
              </BlurView>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <View style={styles.detailsContent}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsName}>{selectedPlace.name}</Text>
            <View style={styles.detailsRating}>
              <Star size={16} color="#FFD700" />
              <Text style={styles.detailsRatingText}>{selectedPlace.rating}</Text>
            </View>
          </View>

          <Text style={styles.detailsDescription}>{selectedPlace.description}</Text>

          <View style={styles.detailsInfoGrid}>
            <View style={styles.infoCard}>
              <MapPin size={18} color="#00D4FF" />
              <Text style={styles.infoLabel}>Distance</Text>
              <Text style={styles.infoValue}>{selectedPlace.distance}</Text>
            </View>
            <View style={styles.infoCard}>
              <Clock size={18} color="#4ECDC4" />
              <Text style={styles.infoLabel}>Timings</Text>
              <Text style={styles.infoValue}>{selectedPlace.timings}</Text>
            </View>
            <View style={styles.infoCard}>
              <Users size={18} color="#FFD93D" />
              <Text style={styles.infoLabel}>Entry Fee</Text>
              <Text style={styles.infoValue}>{selectedPlace.entryFee}</Text>
            </View>
            <View style={styles.infoCard}>
              <Camera size={18} color="#FF8E53" />
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{selectedPlace.category}</Text>
            </View>
          </View>

          <View style={styles.highlightsSection}>
            <Text style={styles.sectionTitle}>Highlights</Text>
            <View style={styles.highlightsList}>
              {selectedPlace.highlights.map((highlight, index) => (
                <View key={index} style={styles.highlightItem}>
                  <Text style={styles.highlightText}>• {highlight}</Text>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity 
            style={styles.navigateButton}
            onPress={() => getDirections(selectedPlace)}
          >
            <LinearGradient
              colors={['#00D4FF', '#7C3AED']}
              style={styles.navigateGradient}
            >
              <Navigation size={20} color="#FFFFFF" />
              <Text style={styles.navigateText}>Get Directions</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  if (isLoading || !userLocation) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <ArrowLeft size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Nearby Places</Text>
            </View>
            
            <View style={styles.loadingContainer}>
              <Animated.View style={{ transform: [{ rotate: '0deg' }] }}>
                <Loader2 size={48} color="#00D4FF" />
              </Animated.View>
              <Text style={styles.loadingText}>{locationStatus}</Text>
              <Text style={styles.loadingSubtext}>
                We're finding amazing places near you...
              </Text>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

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
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <ArrowLeft size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>
                {selectedPlace ? selectedPlace.name : 'Nearby Places'}
              </Text>
              <Text style={styles.headerSubtitle}>
                {selectedPlace 
                  ? `${selectedPlace.distance} away` 
                  : `${nearbyPlaces.length} places found near you`
                }
              </Text>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {selectedPlace ? (
              renderPlaceDetails()
            ) : (
              <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.placesGrid}>
                  {nearbyPlaces.map(renderPlaceCard)}
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 20,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  placesGrid: {
    paddingBottom: 100,
  },
  placeCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  placeImage: {
    width: 100,
    height: 120,
  },
  placeInfo: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  placeName: {
    fontSize: 16,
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
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  placeDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 16,
    marginBottom: 8,
  },
  placeDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  placeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 4,
  },
  detailText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    marginLeft: 4,
  },
  detailsContainer: {
    flex: 1,
  },
  detailsImageContainer: {
    height: 300,
    position: 'relative',
  },
  detailsMainImage: {
    width: '100%',
    height: '100%',
  },
  detailsImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 20,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  favoriteBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContent: {
    padding: 20,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailsName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 16,
  },
  detailsRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsRatingText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  detailsDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 24,
    marginBottom: 24,
  },
  detailsInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
    gap: 12,
  },
  infoCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 8,
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },
  highlightsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  highlightsList: {
    gap: 8,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  highlightText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 8,
  },
  navigateButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
  },
  navigateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  navigateText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});