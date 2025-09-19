import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
    ArrowLeft,
    Clock,
    Filter,
    Globe,
    Heart,
    MapPin,
    Navigation,
    Phone,
    Search,
    Star,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { MapsService } from '../lib/services/maps';
import { useTravelStore } from '../providers/TravelProvider';

interface Place {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  price_level?: number;
  types: string[];
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  opening_hours?: {
    open_now: boolean;
  };
  formatted_phone_number?: string;
  website?: string;
}

const placeTypes = [
  { id: 'tourist_attraction', label: 'Attractions', emoji: '🏛️' },
  { id: 'restaurant', label: 'Restaurants', emoji: '🍽️' },
  { id: 'lodging', label: 'Hotels', emoji: '🏨' },
  { id: 'shopping_mall', label: 'Shopping', emoji: '🛍️' },
  { id: 'amusement_park', label: 'Entertainment', emoji: '🎢' },
  { id: 'museum', label: 'Museums', emoji: '🏛️' },
  { id: 'park', label: 'Parks', emoji: '🌳' },
  { id: 'hospital', label: 'Healthcare', emoji: '🏥' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const { addToFavorites, removeFromFavorites, isFavorite } = useTravelStore();
  
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('tourist_attraction');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (location) {
      searchNearbyPlaces();
    }
  }, [location, selectedType]);

  const getCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please enable location access to discover nearby places.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => Location.requestForegroundPermissionsAsync() },
          ]
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setLocation(currentLocation);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get your location. Please try again.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const searchNearbyPlaces = async () => {
    if (!location) return;

    setIsLoading(true);
    try {
      const nearbyPlaces = await MapsService.getNearbyPlaces(
        {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        },
        selectedType,
        10000 // 10km radius
      );

      setPlaces(nearbyPlaces);
    } catch (error) {
      console.error('Error searching places:', error);
      Alert.alert('Error', 'Failed to search nearby places. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const searchPlaces = async () => {
    if (!searchQuery.trim() || !location) return;

    setIsLoading(true);
    try {
      const searchResults = await MapsService.searchPlaces(
        searchQuery,
        {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        },
        20000 // 20km radius for search
      );

      setPlaces(searchResults);
    } catch (error) {
      console.error('Error searching places:', error);
      Alert.alert('Error', 'Failed to search places. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (place: Place) => {
    try {
      if (isFavorite(place.place_id)) {
        await removeFromFavorites(place.place_id);
      } else {
        await addToFavorites(place.place_id);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorites.');
    }
  };

  const getPlaceImage = (place: Place) => {
    if (place.photos && place.photos.length > 0) {
      return MapsService.getPhotoUrl(place.photos[0].photo_reference, 400);
    }
    return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80';
  };

  const getPriceLevel = (level?: number) => {
    if (!level) return 'N/A';
    return '₹'.repeat(level);
  };

  const getDistance = (place: Place) => {
    if (!location) return '';
    
    const distance = MapsService.calculateDistance(
      { lat: location.coords.latitude, lng: location.coords.longitude },
      place.geometry.location
    );
    
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  if (isLoadingLocation) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Getting your location...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Explore Places</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={24} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search places near you..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={searchPlaces}
              returnKeyType="search"
            />
          </View>
        </View>

        {/* Place Types */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.typesContainer}
          contentContainerStyle={styles.typesContent}
        >
          {placeTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.typeButton,
                selectedType === type.id && styles.activeTypeButton,
              ]}
              onPress={() => setSelectedType(type.id)}
            >
              <Text style={styles.typeEmoji}>{type.emoji}</Text>
              <Text
                style={[
                  styles.typeText,
                  selectedType === type.id && styles.activeTypeText,
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Places List */}
        <ScrollView style={styles.placesContainer} showsVerticalScrollIndicator={false}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={styles.loadingText}>Finding amazing places...</Text>
            </View>
          ) : places.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MapPin size={48} color="#6B7280" />
              <Text style={styles.emptyText}>No places found</Text>
              <Text style={styles.emptySubtext}>Try searching for something else</Text>
            </View>
          ) : (
            places.map((place) => (
              <View key={place.place_id} style={styles.placeCard}>
                <Image source={{ uri: getPlaceImage(place) }} style={styles.placeImage} />
                
                <View style={styles.placeContent}>
                  <View style={styles.placeHeader}>
                    <Text style={styles.placeName} numberOfLines={2}>
                      {place.name}
                    </Text>
                    <TouchableOpacity
                      style={styles.favoriteButton}
                      onPress={() => toggleFavorite(place)}
                    >
                      <Heart
                        size={20}
                        color={isFavorite(place.place_id) ? '#EF4444' : '#6B7280'}
                        fill={isFavorite(place.place_id) ? '#EF4444' : 'transparent'}
                      />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.placeAddress} numberOfLines={2}>
                    {place.formatted_address}
                  </Text>

                  <View style={styles.placeDetails}>
                    {place.rating && (
                      <View style={styles.placeDetail}>
                        <Star size={14} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.placeDetailText}>{place.rating}</Text>
                      </View>
                    )}
                    
                    <View style={styles.placeDetail}>
                      <Navigation size={14} color="#6B7280" />
                      <Text style={styles.placeDetailText}>{getDistance(place)}</Text>
                    </View>

                    {place.price_level && (
                      <View style={styles.placeDetail}>
                        <Text style={styles.priceLevel}>{getPriceLevel(place.price_level)}</Text>
                      </View>
                    )}

                    {place.opening_hours && (
                      <View style={styles.placeDetail}>
                        <Clock size={14} color={place.opening_hours.open_now ? '#10B981' : '#EF4444'} />
                        <Text
                          style={[
                            styles.placeDetailText,
                            { color: place.opening_hours.open_now ? '#10B981' : '#EF4444' },
                          ]}
                        >
                          {place.opening_hours.open_now ? 'Open' : 'Closed'}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.placeActions}>
                    {place.formatted_phone_number && (
                      <TouchableOpacity style={styles.actionButton}>
                        <Phone size={16} color="#3B82F6" />
                        <Text style={styles.actionText}>Call</Text>
                      </TouchableOpacity>
                    )}
                    
                    {place.website && (
                      <TouchableOpacity style={styles.actionButton}>
                        <Globe size={16} color="#3B82F6" />
                        <Text style={styles.actionText}>Website</Text>
                      </TouchableOpacity>
                    )}
                    
                    <TouchableOpacity style={styles.actionButton}>
                      <Navigation size={16} color="#3B82F6" />
                      <Text style={styles.actionText}>Directions</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  filterButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: 'white',
  },
  typesContainer: {
    marginBottom: 16,
  },
  typesContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  typeButton: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    minWidth: 80,
  },
  activeTypeButton: {
    backgroundColor: '#3B82F6',
  },
  typeEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  typeText: {
    fontSize: 12,
    color: '#E5E7EB',
    fontWeight: '500',
  },
  activeTypeText: {
    color: 'white',
  },
  placesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: 'white',
    marginTop: 16,
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 4,
  },
  placeCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  placeImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#374151',
  },
  placeContent: {
    padding: 16,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  placeName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginRight: 12,
  },
  favoriteButton: {
    padding: 4,
  },
  placeAddress: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  placeDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  placeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  placeDetailText: {
    fontSize: 12,
    color: '#E5E7EB',
  },
  priceLevel: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: 'bold',
  },
  placeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(59,130,246,0.2)',
    borderRadius: 8,
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
});