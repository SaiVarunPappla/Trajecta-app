import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from "react-native";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ImageBackground,

} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Sparkles, Globe, MapPin, Zap } from 'lucide-react-native';

const onboardingSteps = [
  {
    id: 'welcome',
    title: "Welcome to Trajecta",
    subtitle: "Your AI-Powered Travel Companion",
    description: "Experience the future of travel with personalized AI assistance, AR navigation, and real-time recommendations.",
    icon: Sparkles,
    gradient: ['#0B1426', '#1A2332', '#2D3748'] as const
  },
  {
    id: 'planning',
    title: "AI Trip Planning",
    subtitle: "Intelligent Itineraries",
    description: "Let our advanced AI create perfect travel plans tailored to your preferences, budget, and travel style.",
    icon: Globe,
    gradient: ['#1A2332', '#2D3748', '#4A5568'] as const
  },
  {
    id: 'navigation',
    title: "AR Navigation",
    subtitle: "Augmented Reality Guidance",
    description: "Navigate with confidence using AR overlays, real-time directions, and immersive location discovery.",
    icon: MapPin,
    gradient: ['#2D3748', '#4A5568', '#718096'] as const
  }
];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  // const { width } = useWindowDimensions();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentStep, fadeAnim, slideAnim, scaleAnim]);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStep(currentStep + 1);
        fadeAnim.setValue(0);
        slideAnim.setValue(0);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start();
      });
    } else {
      router.replace('/auth');
    }
  };

  const step = onboardingSteps[currentStep];
  const IconComponent = step.icon;

  return (
    <>
    <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={step.gradient}
        style={styles.background}
      >
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80' }}
          style={styles.backgroundImage}
          blurRadius={3}
        >
          <BlurView intensity={40} style={styles.overlay}>
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0],
                      }),
                    },
                    { scale: scaleAnim },
                  ],
                },
              ]}
            >
              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={['#00D4FF', '#7C3AED']}
                  style={styles.iconGradient}
                >
                  <IconComponent size={48} color="#FFFFFF" />
                </LinearGradient>
              </View>

              <Text style={styles.title}>{step.title}</Text>
              <Text style={styles.subtitle}>{step.subtitle}</Text>
              <Text style={styles.description}>{step.description}</Text>

              <View style={styles.pagination}>
                {onboardingSteps.map((step, index) => (
                  <View
                    key={step.id}
                    style={[
                      styles.dot,
                      index === currentStep && styles.activeDot,
                    ]}
                  />
                ))}
              </View>

              <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                <LinearGradient
                  colors={['#00D4FF', '#7C3AED']}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>
                    {currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
                  </Text>
                  <Zap size={20} color="#FFFFFF" style={styles.buttonIcon} />
                </LinearGradient>
              </TouchableOpacity>

              {currentStep >= 0 && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={() => router.replace('/auth')}
                >
                  <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          </BlurView>
        </ImageBackground>
      </LinearGradient>
    </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: '90%',
  },
  iconContainer: {
    marginBottom: 40,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#00D4FF',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#00D4FF',
    width: 24,
  },
  nextButton: {
    marginBottom: 20,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },
  skipButton: {
    padding: 10,
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
  },
});