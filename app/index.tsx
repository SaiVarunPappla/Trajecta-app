import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
    ArrowRight,
    Compass,
    Globe,
    MapPin,
    Sparkles,
    Star,
    TrendingUp,
    Users
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Floating particle animation component
const FloatingParticle = ({ delay = 0, color = '#00D4FF' }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.parallel([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 4000 + Math.random() * 2000,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacityValue, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityValue, {
              toValue: 0.3,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityValue, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    };

    setTimeout(startAnimation, delay);
  }, []);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [height + 50, -50],
  });

  const translateX = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, Math.random() * 100 - 50, Math.random() * 200 - 100],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          transform: [{ translateY }, { translateX }],
          opacity: opacityValue,
          backgroundColor: color,
        },
      ]}
    />
  );
};

export default function LandingScreen() {
  const router = useRouter();
  const [currentFeature, setCurrentFeature] = useState(0);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Feature carousel data
  const features = [
    {
      icon: <MapPin size={32} color="#00D4FF" />,
      title: "AI Trip Planning",
      subtitle: "Smart itineraries in seconds",
      color: "#00D4FF"
    },
    {
      icon: <Compass size={32} color="#7C3AED" />,
      title: "AR Navigation",
      subtitle: "Navigate like never before",
      color: "#7C3AED"
    },
    {
      icon: <Users size={32} color="#F59E0B" />,
      title: "Social Discovery",
      subtitle: "Connect with fellow travelers",
      color: "#F59E0B"
    },
    {
      icon: <Sparkles size={32} color="#EF4444" />,
      title: "Gamified Travel",
      subtitle: "Earn rewards for exploring",
      color: "#EF4444"
    }
  ];

  useEffect(() => {
    // Initial entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous animations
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

    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );

    pulseAnimation.start();
    rotateAnimation.start();

    // Feature carousel
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 3000);

    return () => {
      clearInterval(interval);
      pulseAnimation.stop();
      rotateAnimation.stop();
    };
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleGetStarted = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start(() => {
      router.replace('/auth');
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Animated Background */}
      <LinearGradient
        colors={['#0B1426', '#1E293B', '#7C3AED']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Floating Particles */}
        {[...Array(15)].map((_, i) => (
          <FloatingParticle
            key={i}
            delay={i * 300}
            color={features[i % features.length].color}
          />
        ))}

        {/* Rotating Background Circle */}
        <Animated.View
          style={[
            styles.rotatingCircle,
            {
              transform: [{ rotate }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(0, 212, 255, 0.1)', 'rgba(124, 58, 237, 0.1)']}
            style={styles.circle}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim },
              ],
            },
          ]}
        >
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              <LinearGradient
                colors={['#00D4FF', '#7C3AED']}
                style={styles.logoGradient}
              >
                <Globe size={48} color="white" />
              </LinearGradient>
            </Animated.View>

            <Text style={styles.appName}>Trajecta</Text>
            <Text style={styles.tagline}>The Future of Travel</Text>

            <BlurView intensity={20} style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>2M+</Text>
                <Text style={styles.statLabel}>Destinations</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>500K+</Text>
                <Text style={styles.statLabel}>Travelers</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>4.9★</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            </BlurView>
          </View>

          {/* Dynamic Feature Showcase */}
          <View style={styles.featureShowcase}>
            <Animated.View
              key={currentFeature}
              style={[
                styles.featureCard,
                {
                  transform: [
                    {
                      scale: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <BlurView intensity={25} style={styles.featureCardBlur}>
                <LinearGradient
                  colors={[
                    features[currentFeature].color + '20',
                    features[currentFeature].color + '05',
                  ]}
                  style={styles.featureCardGradient}
                >
                  <View style={styles.featureIcon}>
                    {features[currentFeature].icon}
                  </View>
                  <Text style={styles.featureTitle}>
                    {features[currentFeature].title}
                  </Text>
                  <Text style={styles.featureSubtitle}>
                    {features[currentFeature].subtitle}
                  </Text>
                </LinearGradient>
              </BlurView>
            </Animated.View>

            {/* Feature Indicators */}
            <View style={styles.indicators}>
              {features.map((_, index) => (
                <Animated.View
                  key={index}
                  style={[
                    styles.indicator,
                    {
                      backgroundColor:
                        index === currentFeature
                          ? features[currentFeature].color
                          : 'rgba(255, 255, 255, 0.3)',
                      transform: [
                        {
                          scale: index === currentFeature ? 1.2 : 1,
                        },
                      ],
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* CTA Buttons */}
          <View style={styles.ctaContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleGetStarted}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#00D4FF', '#7C3AED']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.primaryButtonText}>Start Your Journey</Text>
                <ArrowRight size={20} color="white" />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.8}>
              <BlurView intensity={20} style={styles.secondaryButtonBlur}>
                <Text style={styles.secondaryButtonText}>Watch Demo</Text>
                <Star size={16} color="#00D4FF" />
              </BlurView>
            </TouchableOpacity>
          </View>

          {/* Innovation Badge */}
          <View style={styles.innovationBadge}>
            <BlurView intensity={30} style={styles.badgeBlur}>
              <Sparkles size={16} color="#F59E0B" />
              <Text style={styles.badgeText}>Award-Winning AI Technology</Text>
              <TrendingUp size={16} color="#10B981" />
            </BlurView>
          </View>
        </Animated.View>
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
    position: 'relative',
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    left: Math.random() * width,
  },
  rotatingCircle: {
    position: 'absolute',
    top: -200,
    right: -200,
    width: 400,
    height: 400,
  },
  circle: {
    flex: 1,
    borderRadius: 200,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 60,
    justifyContent: 'space-between',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 20,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00D4FF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 8,
  },
  featureShowcase: {
    alignItems: 'center',
    marginVertical: 40,
  },
  featureCard: {
    width: width - 32,
    height: 120,
    marginBottom: 16,
  },
  featureCardBlur: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  featureCardGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  featureIcon: {
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 4,
  },
  featureSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  ctaContainer: {
    marginBottom: 20,
  },
  primaryButton: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginRight: 8,
  },
  secondaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  secondaryButtonBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginRight: 8,
  },
  innovationBadge: {
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  badgeBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    marginHorizontal: 8,
  },
});