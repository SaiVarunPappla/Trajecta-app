import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    Calendar,
    Camera,
    Clock,
    Heart,
    MapPin,
    Navigation,
    Search,
    Star,
    Users
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

type ExploreState = 'states' | 'cities' | 'places' | 'details';

interface State {
  id: string;
  name: string;
  image: string;
  description: string;
  cities: number;
}

interface City {
  id: string;
  name: string;
  state: string;
  image: string;
  description: string;
  places: number;
}

interface TouristPlace {
  id: string;
  name: string;
  city: string;
  state: string;
  image: string;
  description: string;
  rating: number;
  timings: string;
  entryFee: string;
  bestTime: string;
  category: string;
  highlights: string[];
  gallery: string[];
}

const indianStates: State[] = [
  {
    id: 'andhra-pradesh',
    name: 'Andhra Pradesh',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&q=80',
    description: 'Land of ancient temples, pristine beaches, and rich cultural heritage',
    cities: 8
  },
  {
    id: 'kerala',
    name: 'Kerala',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80',
    description: 'Gods own country with backwaters, spices, and tropical beauty',
    cities: 12
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    image: 'https://images.unsplash.com/photo-1477650112965-999095361212?w=600&q=80',
    description: 'Royal heritage, magnificent palaces, and desert landscapes',
    cities: 15
  },
  {
    id: 'goa',
    name: 'Goa',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
    description: 'Pristine beaches, Portuguese architecture, and vibrant nightlife',
    cities: 4
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    image: 'https://images.unsplash.com/photo-1563131353-a55f9037bf70?w=600&q=80',
    description: 'Garden city, ancient ruins, and coffee plantations',
    cities: 10
  },
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80',
    description: 'Commercial capital, hill stations, and historic caves',
    cities: 18
  }
];

const cities: { [key: string]: City[] } = {
  'andhra-pradesh': [
    {
      id: 'visakhapatnam',
      name: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
      description: 'Port city with beautiful beaches and naval heritage',
      places: 12
    },
    {
      id: 'tirupati',
      name: 'Tirupati',
      state: 'Andhra Pradesh', 
      image: 'https://images.unsplash.com/photo-1609952020041-66e09cd1bc7a?w=600&q=80',
      description: 'Sacred temple town and spiritual destination',
      places: 8
    },
    {
      id: 'vijayawada',
      name: 'Vijayawada',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&q=80',
      description: 'Commercial hub on Krishna river banks',
      places: 10
    }
  ],
  'kerala': [
    {
      id: 'kochi',
      name: 'Kochi',
      state: 'Kerala',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80',
      description: 'Queen of Arabian Sea with colonial charm',
      places: 15
    },
    {
      id: 'munnar',
      name: 'Munnar',
      state: 'Kerala',
      image: 'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=600&q=80',
      description: 'Hill station with tea gardens and misty mountains',
      places: 8
    }
  ]
};

const touristPlaces: { [key: string]: TouristPlace[] } = {
  'visakhapatnam': [
    {
      id: 'rk-beach',
      name: 'RK Beach (Ramakrishna Beach)',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
      description: 'Most popular beach in Visakhapatnam with golden sands, submarine museum, and vibrant beachfront activities. Perfect for sunrise and sunset views.',
      rating: 4.6,
      timings: '24 Hours',
      entryFee: 'Free',
      bestTime: 'October to March',
      category: 'Beach',
      highlights: ['Submarine Museum', 'Beach Activities', 'Food Stalls', 'Sunrise Views'],
      gallery: [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80'
      ]
    },
    {
      id: 'kailasagiri',
      name: 'Kailasagiri Hill Park',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
      description: 'Hilltop park offering panoramic views of the city and coastline. Features ropeway, floral gardens, and giant statues of Shiva and Parvati.',
      rating: 4.7,
      timings: '10:00 AM - 10:00 PM',
      entryFee: '₹30 per person',
      bestTime: 'October to February',
      category: 'Hill Station',
      highlights: ['Ropeway Ride', 'City Views', 'Shiva Parvati Statue', 'Gardens'],
      gallery: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
        'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600&q=80',
        'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=600&q=80'
      ]
    },
    {
      id: 'submarine-museum',
      name: 'INS Kurusura Submarine Museum',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=600&q=80',
      description: 'Unique submarine museum housed in a real decommissioned submarine. Explore naval history and submarine operations.',
      rating: 4.5,
      timings: '2:00 PM - 8:30 PM',
      entryFee: '₹40 for adults, ₹20 for children',
      bestTime: 'Year round',
      category: 'Museum',
      highlights: ['Real Submarine', 'Naval History', 'Interactive Displays', 'Unique Experience'],
      gallery: [
        'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=600&q=80',
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80'
      ]
    },
    {
      id: 'araku-valley',
      name: 'Araku Valley',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=600&q=80',
      description: 'Scenic hill station known for coffee plantations, tribal culture, and breathtaking valleys. Famous train journey through tunnels.',
      rating: 4.8,
      timings: '24 Hours',
      entryFee: 'Free',
      bestTime: 'October to March',
      category: 'Hill Station',
      highlights: ['Coffee Plantations', 'Tribal Museum', 'Train Journey', 'Valley Views'],
      gallery: [
        'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=600&q=80',
        'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600&q=80',
        'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=600&q=80'
      ]
    },
    {
      id: 'borra-caves',
      name: 'Borra Caves',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=600&q=80',
      description: 'Million-year-old limestone caves with stunning stalactite and stalagmite formations. Natural wonder in Ananthagiri Hills.',
      rating: 4.4,
      timings: '10:00 AM - 5:00 PM',
      entryFee: '₹50 per person',
      bestTime: 'October to March',
      category: 'Natural Wonder',
      highlights: ['Limestone Formations', 'Natural Beauty', 'Photography', 'Geological Marvel'],
      gallery: [
        'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=600&q=80',
        'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=600&q=80',
        'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600&q=80'
      ]
    }
  ]
};

export default function ExploreScreen() {
  const [currentState, setCurrentState] = useState<ExploreState>('states');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedPlace, setSelectedPlace] = useState<TouristPlace | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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
  }, [currentState]);

  const handleStateSelect = (stateId: string) => {
    setSelectedState(stateId);
    setCurrentState('cities');
  };

  const handleCitySelect = (cityId: string) => {
    setSelectedCity(cityId);
    setCurrentState('places');
  };

  const handlePlaceSelect = (place: TouristPlace) => {
    setSelectedPlace(place);
    setCurrentState('details');
  };

  const handleBack = () => {
    if (currentState === 'details') {
      setCurrentState('places');
    } else if (currentState === 'places') {
      setCurrentState('cities');
    } else if (currentState === 'cities') {
      setCurrentState('states');
    }
  };

  const getHeaderTitle = () => {
    switch (currentState) {
      case 'states': return 'Explore India';
      case 'cities': return indianStates.find(s => s.id === selectedState)?.name || 'Cities';
      case 'places': return cities[selectedState]?.find(c => c.id === selectedCity)?.name || 'Places';
      case 'details': return selectedPlace?.name || 'Details';
      default: return 'Explore';
    }
  };

  const getHeaderSubtitle = () => {
    switch (currentState) {
      case 'states': return 'Discover incredible destinations across India';
      case 'cities': return 'Choose your destination';
      case 'places': return 'Amazing places to visit';
      case 'details': return `${selectedPlace?.city}, ${selectedPlace?.state}`;
      default: return '';
    }
  };

  const renderStateCard = (state: State) => (
    <TouchableOpacity
      key={state.id}
      style={styles.stateCard}
      onPress={() => handleStateSelect(state.id)}
    >
      <Image source={{ uri: state.image }} style={styles.stateImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0, 0, 0, 0.8)']}
        style={styles.stateOverlay}
      >
        <View style={styles.stateContent}>
          <Text style={styles.stateName}>{state.name}</Text>
          <Text style={styles.stateDescription}>{state.description}</Text>
          <View style={styles.stateFooter}>
            <Text style={styles.cityCount}>{state.cities} cities</Text>
            <Navigation size={16} color="#00D4FF" />
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderCityCard = (city: City) => (
    <TouchableOpacity
      key={city.id}
      style={styles.cityCard}
      onPress={() => handleCitySelect(city.id)}
    >
      <Image source={{ uri: city.image }} style={styles.cityImage} />
      <BlurView intensity={20} style={styles.cityOverlay}>
        <Text style={styles.cityName}>{city.name}</Text>
        <Text style={styles.cityDescription}>{city.description}</Text>
        <View style={styles.cityFooter}>
          <Text style={styles.placeCount}>{city.places} places</Text>
          <Star size={14} color="#FFD700" />
        </View>
      </BlurView>
    </TouchableOpacity>
  );

  const renderPlaceCard = (place: TouristPlace) => (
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
        <Text style={styles.placeDescription}>{place.description}</Text>
        <View style={styles.placeDetails}>
          <View style={styles.placeDetail}>
            <Clock size={12} color="#00D4FF" />
            <Text style={styles.detailText}>{place.timings}</Text>
          </View>
          <View style={styles.placeDetail}>
            <MapPin size={12} color="#00D4FF" />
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
              <Clock size={18} color="#00D4FF" />
              <Text style={styles.infoLabel}>Timings</Text>
              <Text style={styles.infoValue}>{selectedPlace.timings}</Text>
            </View>
            <View style={styles.infoCard}>
              <Users size={18} color="#4ECDC4" />
              <Text style={styles.infoLabel}>Entry Fee</Text>
              <Text style={styles.infoValue}>{selectedPlace.entryFee}</Text>
            </View>
            <View style={styles.infoCard}>
              <Calendar size={18} color="#FFD93D" />
              <Text style={styles.infoLabel}>Best Time</Text>
              <Text style={styles.infoValue}>{selectedPlace.bestTime}</Text>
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

          <View style={styles.gallerySection}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {selectedPlace.gallery.map((imageUrl, index) => (
                <Image key={index} source={{ uri: imageUrl }} style={styles.galleryImage} />
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity style={styles.navigateButton}>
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

  const renderContent = () => {
    switch (currentState) {
      case 'states':
        return (
          <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.statesGrid}>
              {indianStates.map(renderStateCard)}
            </View>
          </ScrollView>
        );
      case 'cities':
        const stateCities = cities[selectedState] || [];
        return (
          <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.citiesGrid}>
              {stateCities.map(renderCityCard)}
            </View>
          </ScrollView>
        );
      case 'places':
        const cityPlaces = touristPlaces[selectedCity] || [];
        return (
          <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.placesGrid}>
              {cityPlaces.map(renderPlaceCard)}
            </View>
          </ScrollView>
        );
      case 'details':
        return renderPlaceDetails();
      default:
        return null;
    }
  };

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
            <View style={styles.headerTop}>
              {currentState !== 'states' && (
                <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                  <ArrowLeft size={24} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
                <Text style={styles.headerSubtitle}>{getHeaderSubtitle()}</Text>
              </View>
            </View>

            {currentState !== 'details' && (
              <View style={styles.searchContainer}>
                <BlurView intensity={20} style={styles.searchBlur}>
                  <View style={styles.searchContent}>
                    <Search size={20} color="rgba(255, 255, 255, 0.6)" />
                    <TextInput
                      style={styles.searchInput}
                      placeholder={`Search ${currentState}...`}
                      placeholderTextColor="rgba(255, 255, 255, 0.5)"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>
                </BlurView>
              </View>
            )}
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
            {renderContent()}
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
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  searchContainer: { marginTop: 10 },
  searchBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  searchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statesGrid: {
    paddingBottom: 100,
  },
  stateCard: {
    height: 200,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  stateImage: {
    width: '100%',
    height: '100%',
  },
  stateOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'flex-end',
    padding: 20,
  },
  stateContent: {
    marginBottom: 10,
  },
  stateName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  stateDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 12,
    lineHeight: 20,
  },
  stateFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityCount: {
    fontSize: 12,
    color: '#00D4FF',
    fontWeight: '600',
  },
  citiesGrid: {
    paddingBottom: 100,
  },
  cityCard: {
    height: 140,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  cityImage: {
    width: '100%',
    height: '100%',
  },
  cityOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  cityName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cityDescription: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: 8,
  },
  cityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeCount: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '600',
    marginRight: 4,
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
  gallerySection: {
    marginBottom: 24,
  },
  galleryImage: {
    width: 120,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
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