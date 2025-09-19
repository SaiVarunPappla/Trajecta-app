import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowLeft,
  Car,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Route,
  User
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { MapsService } from '../lib/services/maps';

const { width, height } = Dimensions.get('window');

interface NavigationStep {
  instruction: string;
  distance: string;
  duration: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

export default function ARNavigationScreen() {
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [destination, setDestination] = useState<string>('');
  const [isNavigating, setIsNavigating] = useState(false);
  const [navigationSteps, setNavigationSteps] = useState<NavigationStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [routeCoordinates, setRouteCoordinates] = useState<any[]>([]);
  const [travelMode, setTravelMode] = useState<'driving' | 'walking'>('driving');
  const [isLoading, setIsLoading] = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for navigation');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  const startNavigation = async (destinationName: string) => {
    if (!location) {
      Alert.alert('Error', 'Current location not available');
      return;
    }

    setIsLoading(true);
    try {
      // Get directions using Google Maps API
      const directions = await MapsService.getDirections(
        {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        },
        destinationName,
        travelMode
      );

      if (directions.routes && directions.routes.length > 0) {
        const route = directions.routes[0];
        const steps: NavigationStep[] = [];
        const coordinates: any[] = [];

        // Process route steps
        route.legs.forEach((leg) => {
          leg.steps.forEach((step) => {
            steps.push({
              instruction: step.html_instructions.replace(/<[^>]*>/g, ''),
              distance: step.distance.text,
              duration: step.duration.text,
              coordinates: {
                latitude: step.start_location.lat,
                longitude: step.start_location.lng,
              },
            });

            coordinates.push({
              latitude: step.start_location.lat,
              longitude: step.start_location.lng,
            });
          });
        });

        setNavigationSteps(steps);
        setRouteCoordinates(coordinates);
        setIsNavigating(true);
        setCurrentStep(0);

        // Fit map to show route
        if (mapRef.current && coordinates.length > 0) {
          mapRef.current.fitToCoordinates(coordinates, {
            edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
            animated: true,
          });
        }
      }
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Error', 'Failed to get navigation directions');
    } finally {
      setIsLoading(false);
    }
  };

  const stopNavigation = () => {
    setIsNavigating(false);
    setNavigationSteps([]);
    setRouteCoordinates([]);
    setCurrentStep(0);
  };

  const nextStep = () => {
    if (currentStep < navigationSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const popularDestinations = [
    'India Gate, New Delhi',
    'Gateway of India, Mumbai',
    'Hawa Mahal, Jaipur',
    'Marina Beach, Chennai',
    'Palace of Mysore, Mysore',
    'Red Fort, Delhi',
    'Charminar, Hyderabad',
    'Victoria Memorial, Kolkata',
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={['#0B1426', '#1A2332', '#2D3748']}
        style={styles.background}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AR Navigation</Text>
          <View style={styles.headerRight}>
            <Navigation size={24} color="#3B82F6" />
          </View>
        </View>

        {/* Map View */}
        <View style={styles.mapContainer}>
          {location ? (
            <MapView
              ref={mapRef}
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              showsUserLocation={true}
              showsMyLocationButton={true}
              followsUserLocation={isNavigating}
            >
              {/* Current location marker */}
              <Marker
                coordinate={{
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }}
                title="Your Location"
                pinColor="blue"
              />

              {/* Route polyline */}
              {routeCoordinates.length > 0 && (
                <Polyline
                  coordinates={routeCoordinates}
                  strokeColor="#3B82F6"
                  strokeWidth={4}
                />
              )}

              {/* Navigation steps markers */}
              {navigationSteps.map((step, index) => (
                <Marker
                  key={index}
                  coordinate={step.coordinates}
                  title={`Step ${index + 1}`}
                  description={step.instruction}
                  pinColor={index === currentStep ? 'red' : 'orange'}
                />
              ))}
            </MapView>
          ) : (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={styles.loadingText}>Getting your location...</Text>
            </View>
          )}
        </View>

        {/* Navigation Controls */}
        {!isNavigating ? (
          <View style={styles.controlsContainer}>
            <Text style={styles.controlsTitle}>Where do you want to go?</Text>

            {/* Travel Mode Selection */}
            <View style={styles.travelModeContainer}>
              <TouchableOpacity
                style={[
                  styles.travelModeButton,
                  travelMode === 'driving' && styles.activeTravelMode,
                ]}
                onPress={() => setTravelMode('driving')}
              >
                <Car size={20} color={travelMode === 'driving' ? 'white' : '#6B7280'} />
                <Text
                  style={[
                    styles.travelModeText,
                    travelMode === 'driving' && styles.activeTravelModeText,
                  ]}
                >
                  Driving
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.travelModeButton,
                  travelMode === 'walking' && styles.activeTravelMode,
                ]}
                onPress={() => setTravelMode('walking')}
              >
                <User size={20} color={travelMode === 'walking' ? 'white' : '#6B7280'} />
                <Text
                  style={[
                    styles.travelModeText,
                    travelMode === 'walking' && styles.activeTravelModeText,
                  ]}
                >
                  Walking
                </Text>
              </TouchableOpacity>
            </View>

            {/* Popular Destinations */}
            <Text style={styles.popularTitle}>Popular Destinations</Text>
            <View style={styles.destinationsContainer}>
              {popularDestinations.map((dest, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.destinationButton}
                  onPress={() => startNavigation(dest)}
                  disabled={isLoading}
                >
                  <MapPin size={16} color="#3B82F6" />
                  <Text style={styles.destinationText}>{dest}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.navigationContainer}>
            {/* Current Step */}
            <View style={styles.currentStepContainer}>
              <View style={styles.stepHeader}>
                <Compass size={20} color="#3B82F6" />
                <Text style={styles.stepNumber}>
                  Step {currentStep + 1} of {navigationSteps.length}
                </Text>
              </View>

              {navigationSteps[currentStep] && (
                <>
                  <Text style={styles.stepInstruction}>
                    {navigationSteps[currentStep].instruction}
                  </Text>
                  <View style={styles.stepDetails}>
                    <View style={styles.stepDetail}>
                      <Route size={16} color="#6B7280" />
                      <Text style={styles.stepDetailText}>
                        {navigationSteps[currentStep].distance}
                      </Text>
                    </View>
                    <View style={styles.stepDetail}>
                      <Clock size={16} color="#6B7280" />
                      <Text style={styles.stepDetailText}>
                        {navigationSteps[currentStep].duration}
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </View>

            {/* Navigation Controls */}
            <View style={styles.navigationControls}>
              <TouchableOpacity
                style={[styles.navButton, currentStep === 0 && styles.disabledButton]}
                onPress={previousStep}
                disabled={currentStep === 0}
              >
                <Text style={styles.navButtonText}>Previous</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.stopButton}
                onPress={stopNavigation}
              >
                <Text style={styles.stopButtonText}>Stop Navigation</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.navButton,
                  currentStep === navigationSteps.length - 1 && styles.disabledButton,
                ]}
                onPress={nextStep}
                disabled={currentStep === navigationSteps.length - 1}
              >
                <Text style={styles.navButtonText}>Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Getting directions...</Text>
          </View>
        )}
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
  headerRight: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  loadingText: {
    color: 'white',
    marginTop: 16,
    fontSize: 16,
  },
  controlsContainer: {
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  controlsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  travelModeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 4,
  },
  travelModeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTravelMode: {
    backgroundColor: '#3B82F6',
  },
  travelModeText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  activeTravelModeText: {
    color: 'white',
  },
  popularTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 12,
  },
  destinationsContainer: {
    gap: 8,
  },
  destinationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    gap: 12,
  },
  destinationText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  navigationContainer: {
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  currentStepContainer: {
    backgroundColor: 'rgba(59,130,246,0.2)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  stepNumber: {
    color: '#3B82F6',
    fontWeight: '600',
    fontSize: 14,
  },
  stepInstruction: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  stepDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  stepDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stepDetailText: {
    color: '#E5E7EB',
    fontSize: 12,
  },
  navigationControls: {
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
    backgroundColor: 'rgba(59,130,246,0.2)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  navButtonText: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  stopButton: {
    flex: 2,
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  stopButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
