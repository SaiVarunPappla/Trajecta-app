import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Compass,
  Zap,
  Camera,
  Target,
  Clock,
  Star,
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const arPins = [
  { id: '1', x: width * 0.3, y: height * 0.4, distance: '50m', name: 'Ramen Shop', type: 'restaurant' },
  { id: '2', x: width * 0.7, y: height * 0.3, distance: '120m', name: 'Temple', type: 'attraction' },
  { id: '3', x: width * 0.5, y: height * 0.6, distance: '200m', name: 'Hotel', type: 'hotel' },
];

export default function ARNavigationScreen() {
  const [isARActive, setIsARActive] = useState<boolean>(true);
  const [selectedPin, setSelectedPin] = useState<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const getPinColor = (type: string) => {
    switch (type) {
      case 'restaurant': return '#FF6B6B';
      case 'attraction': return '#4ECDC4';
      case 'hotel': return '#FFD93D';
      default: return '#00D4FF';
    }
  };

  const renderARPin = (pin: any) => (
    <Animated.View
      key={pin.id}
      style={[
        styles.arPin,
        {
          left: pin.x - 30,
          top: pin.y - 60,
          opacity: fadeAnim,
          transform: [{ scale: pulseAnim }],
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => setSelectedPin(pin)}
        style={styles.arPinTouchable}
      >
        <LinearGradient
          colors={[getPinColor(pin.type), getPinColor(pin.type) + '80']}
          style={styles.arPinGradient}
        >
          <MapPin size={24} color="#FFFFFF" />
        </LinearGradient>
        <View style={styles.arPinInfo}>
          <Text style={styles.arPinDistance}>{pin.distance}</Text>
          <Text style={styles.arPinName}>{pin.name}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <BlurView intensity={20} style={styles.backButtonBlur}>
                <ArrowLeft size={24} color="#FFFFFF" />
              </BlurView>
            </TouchableOpacity>
          ),
        }}
      />

      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.arContainer,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <LinearGradient
              colors={['#1A2332', '#2D3748', '#4A5568']}
              style={styles.arBackground}
            >
              <View style={styles.arOverlay}>
                <View style={styles.compassIndicator}>
                  <Animated.View
                    style={[
                      styles.compassNeedle,
                      {
                        transform: [{ rotate: '45deg' }],
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={['#00D4FF', '#7C3AED']}
                      style={styles.compassNeedleGradient}
                    />
                  </Animated.View>
                </View>

                <View style={styles.crosshair}>
                  <Target size={40} color="rgba(255, 255, 255, 0.6)" />
                </View>

                {arPins.map(renderARPin)}

                <View style={styles.directionIndicator}>
                  <BlurView intensity={20} style={styles.directionBlur}>
                    <View style={styles.directionContent}>
                      <Navigation size={20} color="#00D4FF" />
                      <Text style={styles.directionText}>Turn right in 50m</Text>
                    </View>
                  </BlurView>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View
            style={[
              styles.arControls,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <BlurView intensity={20} style={styles.controlsBlur}>
              <View style={styles.controlsContent}>
                <TouchableOpacity style={styles.controlButton}>
                  <Camera size={24} color="#00D4FF" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.arToggle, isARActive && styles.arToggleActive]}
                  onPress={() => setIsARActive(!isARActive)}
                >
                  <LinearGradient
                    colors={isARActive ? ['#00D4FF', '#7C3AED'] : ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                    style={styles.arToggleGradient}
                  >
                    <Zap size={20} color="#FFFFFF" />
                    <Text style={styles.arToggleText}>AR Mode</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.controlButton}>
                  <Compass size={24} color="#00D4FF" />
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          {selectedPin && (
            <Animated.View
              style={[
                styles.pinDetails,
                {
                  opacity: fadeAnim,
                },
              ]}
            >
              <BlurView intensity={20} style={styles.pinDetailsBlur}>
                <View style={styles.pinDetailsContent}>
                  <View style={styles.pinDetailsHeader}>
                    <Text style={styles.pinDetailsName}>{selectedPin.name}</Text>
                    <TouchableOpacity onPress={() => setSelectedPin(null)}>
                      <Text style={styles.closeButton}>×</Text>
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.pinDetailsInfo}>
                    <View style={styles.pinDetailItem}>
                      <MapPin size={16} color="#00D4FF" />
                      <Text style={styles.pinDetailText}>{selectedPin.distance} away</Text>
                    </View>
                    <View style={styles.pinDetailItem}>
                      <Clock size={16} color="#00D4FF" />
                      <Text style={styles.pinDetailText}>2 min walk</Text>
                    </View>
                    <View style={styles.pinDetailItem}>
                      <Star size={16} color="#FFD700" />
                      <Text style={styles.pinDetailText}>4.8 rating</Text>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.navigateButton}>
                    <LinearGradient
                      colors={['#00D4FF', '#7C3AED']}
                      style={styles.navigateGradient}
                    >
                      <Navigation size={16} color="#FFFFFF" />
                      <Text style={styles.navigateText}>Navigate Here</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </Animated.View>
          )}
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
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    marginLeft: 20,
  },
  backButtonBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  arBackground: {
    flex: 1,
  },
  arOverlay: {
    flex: 1,
    position: 'relative',
  },
  compassIndicator: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  compassNeedle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
  },
  compassNeedleGradient: {
    flex: 1,
    borderRadius: 15,
  },
  crosshair: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -20,
    marginLeft: -20,
    zIndex: 3,
  },
  arPin: {
    position: 'absolute',
    zIndex: 4,
  },
  arPinTouchable: {
    alignItems: 'center',
  },
  arPinGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  arPinInfo: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  arPinDistance: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#00D4FF',
  },
  arPinName: {
    fontSize: 10,
    color: '#FFFFFF',
    marginTop: 2,
  },
  directionIndicator: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
  },
  directionBlur: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  directionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  directionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  arControls: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  controlsBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  controlsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arToggle: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  arToggleActive: {
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  arToggleGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  arToggleText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  pinDetails: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    right: 20,
  },
  pinDetailsBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  pinDetailsContent: {
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  pinDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pinDetailsName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: 'bold',
  },
  pinDetailsInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pinDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pinDetailText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginLeft: 4,
  },
  navigateButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  navigateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  navigateText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});