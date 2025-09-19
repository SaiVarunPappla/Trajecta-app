import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import {
  AlertCircle,
  Clock,
  Compass,
  Filter,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Satellite,
  Search,
  Star
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

const { width, height } = Dimensions.get('window');

// Type definitions
interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

const mapPins = [
  { 
    id: '1', 
    coordinate: { latitude: 17.7231, longitude: 83.3241 }, 
    type: 'restaurant', 
    name: 'Coastal Spice Restaurant',
    description: 'Authentic Andhra cuisine'
  },
  { 
    id: '2', 
    coordinate: { latitude: 17.7001, longitude: 83.2988 }, 
    type: 'attraction', 
    name: 'RK Beach',
    description: 'Famous beach in Visakhapatnam'
  },
  { 
    id: '3', 
    coordinate: { latitude: 17.7132, longitude: 83.3056 }, 
    type: 'hotel', 
    name: 'Hotel Daspalla',
    description: 'Luxury accommodation in Vizag'
  }
];

const nearbyPlaces = [
  {
    id: '1',
    name: 'RK Beach',
    distance: '2.1 km',
    rating: 4.6,
    type: 'attraction',
    estimatedTime: '8 min drive',
  },
  {
    id: '2',
    name: 'Kailasagiri Hill',
    distance: '3.5 km',
    rating: 4.7,
    type: 'attraction',
    estimatedTime: '12 min drive',
  },
  {
    id: '3',
    name: 'Submarine Museum',
    distance: '2.8 km',
    rating: 4.5,
    type: 'attraction',
    estimatedTime: '10 min drive',
  },
  {
    id: '4',
    name: 'Coastal Spice',
    distance: '1.2 km',
    rating: 4.4,
    type: 'restaurant',
    estimatedTime: '5 min drive',
  },
];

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

// Real Google Maps Component with WebView
const GoogleMapsComponent = ({ region, mapType }: { region: Region; mapType: string }) => {
  const apiKey = 'AIzaSyAuKFkzUC-p7RPctekiD_Js91CM2Xg_VOw';
  
  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body { margin: 0; padding: 0; }
            #map { height: 100vh; width: 100vw; }
            .coordinates {
                position: absolute;
                bottom: 10px;
                left: 10px;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 12px;
                z-index: 1000;
            }
        </style>
    </head>
    <body>
        <div class="coordinates">
            📍 ${region.latitude.toFixed(6)}, ${region.longitude.toFixed(6)}
        </div>
        <div id="map"></div>
        
        <script>
            let map;
            let service;
            let infoWindow;
            
            function initMap() {
                map = new google.maps.Map(document.getElementById("map"), {
                    zoom: 15,
                    center: { lat: ${region.latitude}, lng: ${region.longitude} },
                    mapTypeId: '${mapType === 'satellite' ? 'satellite' : 'roadmap'}',
                    disableDefaultUI: false,
                    zoomControl: true,
                    mapTypeControl: true,
                    scaleControl: true,
                    streetViewControl: true,
                    rotateControl: true,
                    fullscreenControl: true
                });
                
                infoWindow = new google.maps.InfoWindow();
                service = new google.maps.places.PlacesService(map);
                
                // Add user location marker with custom animation
                const userMarker = new google.maps.Marker({
                    position: { lat: ${region.latitude}, lng: ${region.longitude} },
                    map: map,
                    title: "Your Current Location",
                    icon: {
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 12,
                        fillColor: '#4285F4',
                        fillOpacity: 1,
                        strokeColor: '#ffffff',
                        strokeWeight: 3
                    },
                    animation: google.maps.Animation.BOUNCE
                });
                
                // Stop bouncing after 3 seconds
                setTimeout(() => {
                    userMarker.setAnimation(null);
                }, 3000);
                
                // Search for nearby places using Places API
                const request = {
                    location: { lat: ${region.latitude}, lng: ${region.longitude} },
                    radius: 2000,
                    type: ['restaurant', 'tourist_attraction', 'lodging', 'hospital', 'bank']
                };
                
                service.nearbySearch(request, (results, status) => {
                    if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                        // Add markers for nearby places
                        for (let i = 0; i < Math.min(results.length, 10); i++) {
                            createMarker(results[i]);
                        }
                    }
                });
                
                // Add click listener to show places info
                map.addListener('click', (event) => {
                    const clickedLocation = event.latLng;
                    searchNearbyPlaces(clickedLocation);
                });
            }
            
            function createMarker(place) {
                if (!place.geometry || !place.geometry.location) return;
                
                const marker = new google.maps.Marker({
                    map: map,
                    position: place.geometry.location,
                    title: place.name,
                    icon: {
                        path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                        scale: 5,
                        fillColor: getPlaceColor(place.types),
                        fillOpacity: 0.9,
                        strokeColor: '#ffffff',
                        strokeWeight: 2
                    }
                });
                
                marker.addListener('click', () => {
                    const rating = place.rating ? place.rating.toFixed(1) : 'N/A';
                    const priceLevel = place.price_level ? '💰'.repeat(place.price_level) : '';
                    
                    infoWindow.setContent(\`
                        <div style="padding: 8px; max-width: 200px;">
                            <h3 style="margin: 0 0 8px 0; color: #333;">\${place.name}</h3>
                            <p style="margin: 4px 0; color: #666;">
                                ⭐ \${rating} \${priceLevel}<br>
                                📍 \${place.vicinity || 'Visakhapatnam'}
                            </p>
                            \${place.photos && place.photos[0] ? 
                                \`<img src="\${place.photos[0].getUrl({maxWidth: 150, maxHeight: 100})}" 
                                     style="width: 100%; height: 80px; object-fit: cover; border-radius: 4px;"/>\` 
                                : ''}
                        </div>
                    \`);
                    infoWindow.open(map, marker);
                });
            }
            
            function getPlaceColor(types) {
                if (types.includes('restaurant') || types.includes('food')) return '#FF6B6B';
                if (types.includes('tourist_attraction')) return '#4ECDC4';
                if (types.includes('lodging')) return '#FFD93D';
                if (types.includes('hospital')) return '#FF8E53';
                if (types.includes('bank')) return '#A8E6CF';
                return '#00D4FF';
            }
            
            function searchNearbyPlaces(location) {
                const request = {
                    location: location,
                    radius: 500,
                    type: ['restaurant', 'tourist_attraction']
                };
                
                service.nearbySearch(request, (results, status) => {
                    if (status === google.maps.places.PlacesServiceStatus.OK && results && results[0]) {
                        const place = results[0];
                        infoWindow.setContent(\`
                            <div style="padding: 8px;">
                                <h4 style="margin: 0; color: #333;">\${place.name}</h4>
                                <p style="margin: 4px 0; color: #666;">📍 Nearby place found!</p>
                            </div>
                        \`);
                        infoWindow.setPosition(location);
                        infoWindow.open(map);
                    }
                });
            }
            
            window.initMap = initMap;
        </script>
        <script async defer
            src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=geometry,places">
        </script>
    </body>
    </html>
  `;
  
  return (
    <View style={styles.mapView}>
      <WebView
        source={{ html: mapHtml }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <LinearGradient
              colors={['#0B1426', '#1A2332', '#2D3748']}
              style={styles.loadingGradient}
            >
              <Text style={styles.loadingText}>🗺️ Loading Google Maps...</Text>
              <Text style={styles.loadingSubtext}>Connecting to Google Maps API</Text>
            </LinearGradient>
          </View>
        )}
        onError={(error) => {
          console.log('WebView error:', error);
          Alert.alert('Map Error', 'Failed to load Google Maps. Please check your internet connection.');
        }}
        onHttpError={(error) => {
          console.log('HTTP error:', error);
        }}
      />
    </View>
  );
};

export default function MapScreen() {
  const [mapMode, setMapMode] = useState<'standard' | 'satellite'>('standard');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);
  const [locationPermissionStatus, setLocationPermissionStatus] = useState<string>('🔄 Requesting location access...');
  const [region, setRegion] = useState<Region | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const requestLocationPermission = useCallback(async () => {
    setIsLocationLoading(true);
    setLocationPermissionStatus('🔄 Detecting your location...');
    
    try {
      const foregroundStatus = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus.status !== 'granted') {
        setLocationPermissionStatus('❌ Location permission denied');
        // Set fallback to Visakhapatnam if permission denied
        const fallbackRegion = {
          latitude: 17.7231,
          longitude: 83.3241,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(fallbackRegion);
        Alert.alert(
          'Location Permission Required',
          'To show your exact location, please enable location access in your device settings.',
          [
            { text: 'Use Default Location', style: 'cancel', onPress: () => {
              setLocationPermissionStatus('📍 Using default location: Visakhapatnam')
            }},
            { text: 'Open Settings', onPress: () => {
              if (Platform.OS === 'ios') {
                Linking.openURL('app-settings:');
              } else {
                Alert.alert('Settings', 'Please enable location permission in device settings.');
              }
            }}
          ]
        );
        setIsLocationLoading(false);
        return;
      }

      setLocationPermissionStatus('📡 Getting your precise location...');
      
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setLocation(currentLocation);
      setLocationPermissionStatus('✅ Location found successfully!');
      
      const newRegion = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      
      setRegion(newRegion);
      
    } catch (error) {
      console.log('Location error:', error);
      setLocationPermissionStatus('⚠️ Unable to get location. Using default area.');
      // Fallback to Visakhapatnam
      const fallbackRegion = {
        latitude: 17.7231,
        longitude: 83.3241,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(fallbackRegion);
    } finally {
      setIsLocationLoading(false);
    }
  }, []);

  const centerOnUserLocation = useCallback(() => {
    if (location && region) {
      const userRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(userRegion);
      
      Alert.alert(
        'Location Centered',
        `📍 Centered on: ${userRegion.latitude.toFixed(6)}, ${userRegion.longitude.toFixed(6)}`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert(
        'Location Required',
        'Please allow location access to center the map on your position.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Request Location', onPress: requestLocationPermission }
        ]
      );
    }
  }, [location, region, requestLocationPermission]);

  useEffect(() => {
    requestLocationPermission();
    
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

    return () => pulseAnimation.stop();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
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
                  <Text style={styles.headerTitle}>Live Google Maps</Text>
                  <Text style={styles.headerSubtitle}>
                    {location ? `✅ Live Location: ${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}` : (region ? '📍 Location detected' : '🔄 Detecting location...')}
                  </Text>
                </View>
                <View style={styles.headerRight}>
                  <TouchableOpacity 
                    style={styles.headerButton}
                    onPress={() => {
                      if (region) {
                        const url = `https://www.google.com/maps/@${region.latitude},${region.longitude},15z`;
                        Linking.openURL(url);
                      }
                    }}
                  >
                    <Search size={20} color="#00D4FF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.headerButton}>
                    <Filter size={20} color="#00D4FF" />
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </Animated.View>

          {/* Map Container */}
          <View style={styles.mapContainer}>
            {region ? (
              <GoogleMapsComponent region={region} mapType={mapMode} />
            ) : (
              <View style={styles.loadingContainer}>
                <LinearGradient
                  colors={['#0B1426', '#1A2332', '#2D3748']}
                  style={styles.loadingGradient}
                >
                  <Text style={styles.loadingText}>📍 Detecting your location...</Text>
                  <Text style={styles.loadingSubtext}>Please allow location access</Text>
                </LinearGradient>
              </View>
            )}

            {/* Location Button */}
            <Animated.View
              style={[
                styles.locationButton,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: isLocationLoading ? pulseAnim : 1 }],
                },
              ]}
            >
              <TouchableOpacity 
                style={styles.locationButtonTouchable}
                onPress={centerOnUserLocation}
                disabled={isLocationLoading}
              >
                <BlurView intensity={20} style={styles.locationButtonBlur}>
                  <LocateFixed size={24} color={location ? "#00D4FF" : "#666"} />
                </BlurView>
              </TouchableOpacity>
            </Animated.View>

            {/* Compass */}
            <Animated.View style={[styles.compassContainer, { opacity: fadeAnim }]}>
              <TouchableOpacity style={styles.compassButton}>
                <BlurView intensity={20} style={styles.compassBlur}>
                  <Compass size={24} color="#00D4FF" />
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Map Controls */}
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
                  style={[styles.controlButton, mapMode === 'satellite' && styles.activeControl]}
                  onPress={() => setMapMode('satellite')}
                >
                  <Satellite size={20} color={mapMode === 'satellite' ? '#FFFFFF' : '#00D4FF'} />
                  <Text style={[styles.controlText, mapMode === 'satellite' && styles.activeControlText]}>
                    Satellite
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

          {/* Bottom Sheet */}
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
                
                {locationPermissionStatus ? (
                  <View style={styles.statusContainer}>
                    <AlertCircle size={16} color={location ? "#4ECDC4" : "#FFD93D"} />
                    <Text style={[styles.statusText, { color: location ? "#4ECDC4" : "#FFD93D" }]}>
                      {locationPermissionStatus}
                    </Text>
                  </View>
                ) : null}
                
                <Text style={styles.bottomSheetTitle}>Nearby Places</Text>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {nearbyPlaces.map((place) => (
                    <TouchableOpacity 
                      key={place.id} 
                      style={styles.placeCard}
                      onPress={() => {
                        Alert.alert(
                          place.name,
                          `Distance: ${place.distance}\nRating: ${place.rating} ⭐`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { 
                              text: 'Navigate', 
                              onPress: () => {
                                const url = 'https://www.google.com/maps/search/' + encodeURIComponent(place.name + ' Visakhapatnam');
                                Linking.openURL(url);
                              }
                            }
                          ]
                        );
                      }}
                    >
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
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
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
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  mapView: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#00D4FF',
  },
  locationButton: {
    position: 'absolute',
    bottom: 120,
    right: 20,
  },
  locationButtonTouchable: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
  },
  locationButtonBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    paddingHorizontal: 16,
    paddingBottom: 8,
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
    paddingHorizontal: 16,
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
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  statusText: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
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