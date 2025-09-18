import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Sparkles,
  Send,
  Clock,
  Star,
  Navigation,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const budgetOptions = [
  { id: 'budget', label: 'Budget', range: '$50-100/day', color: '#4ECDC4' },
  { id: 'mid', label: 'Mid-range', range: '$100-200/day', color: '#FFD93D' },
  { id: 'luxury', label: 'Luxury', range: '$200+/day', color: '#FF6B6B' },
];

const travelStyles = [
  { id: 'adventure', label: 'Adventure', icon: '🏔' },
  { id: 'cultural', label: 'Cultural', icon: '🏛' },
  { id: 'relaxation', label: 'Relaxation', icon: '🏖' },
  { id: 'foodie', label: 'Foodie', icon: '🍜' },
  { id: 'nightlife', label: 'Nightlife', icon: '🌃' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
];

export default function TripPlannerScreen() {
  const [step, setStep] = useState<number>(1);
  const [destination, setDestination] = useState<string>('');
  const params = useLocalSearchParams<{ q?: string }>();
  const [duration, setDuration] = useState<string>('');
  const [travelers, setTravelers] = useState<string>('2');
  const [budget, setBudget] = useState<string>('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedItinerary, setGeneratedItinerary] = useState<any>(null);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (typeof params.q === 'string' && params.q.trim()) {
      setDestination(params.q);
    }
  }, [params.q]);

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
  }, [step]);

  const handleStyleToggle = (styleId: string) => {
    setSelectedStyles(prev =>
      prev.includes(styleId)
        ? prev.filter(id => id !== styleId)
        : [...prev, styleId]
    );
  };

  const generateItinerary = async () => {
    setIsGenerating(true);
    
    const prompt = "Create a detailed ${duration}-day travel itinerary for ${destination} for ${travelers} travelers with a ${budget} budget. Travel style preferences: ${selectedStyles.join(', ')}. Include specific recommendations for accommodations, restaurants, activities, and transportation. Format as a day-by-day plan with times, locations, and brief descriptions.";

    try {
      const response = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are a professional travel planner. Create detailed, practical itineraries with specific recommendations, times, and helpful tips. Focus on authentic experiences and local insights.'
            },
            {
              role: 'user',
              content: prompt
            }
          ]
        }),
      });

      const data = await response.json();
      setGeneratedItinerary({
        destination,
        duration,
        travelers,
        budget,
        styles: selectedStyles,
        content: data.completion || "I couldn't generate an itinerary at this time. Please try again."
      });
      setStep(4);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      setGeneratedItinerary({
        destination,
        duration,
        travelers,
        budget,
        styles: selectedStyles,
        content: "Sorry, I couldn't generate your itinerary right now. Please check your connection and try again."
      });
      setStep(4);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStep1 = () => (
    <Animated.View
      style={[
        styles.stepContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.stepTitle} testID="trip-step1-title">Where would you like to go?</Text>
      <Text style={styles.stepSubtitle}>Tell me your dream destination</Text>

      <View style={styles.inputContainer}>
        <BlurView intensity={20} style={styles.inputBlur}>
          <View style={styles.inputContent}>
            <MapPin size={20} color="#00D4FF" />
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Tokyo, Japan"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={destination}
              onChangeText={setDestination}
            />
          </View>
        </BlurView>
      </View>

      <TouchableOpacity
        style={[styles.nextButton, !destination.trim() && styles.disabledButton]}
        onPress={() => destination.trim() && setStep(2)}
        disabled={!destination.trim()}
      >
        <LinearGradient
          colors={destination.trim() ? ['#00D4FF', '#7C3AED'] : ['#4A5568', '#4A5568']}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>Next</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View
      style={[
        styles.stepContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.stepTitle}>Trip Details</Text>
      <Text style={styles.stepSubtitle}>Help me plan the perfect trip</Text>

      <View style={styles.detailsContainer}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Duration (days)</Text>
          <BlurView intensity={20} style={styles.inputBlur}>
            <View style={styles.inputContent}>
              <Calendar size={20} color="#00D4FF" />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., 7"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={duration}
                onChangeText={setDuration}
                keyboardType="numeric"
              />
            </View>
          </BlurView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Number of travelers</Text>
          <BlurView intensity={20} style={styles.inputBlur}>
            <View style={styles.inputContent}>
              <Users size={20} color="#00D4FF" />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., 2"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={travelers}
                onChangeText={setTravelers}
                keyboardType="numeric"
              />
            </View>
          </BlurView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Budget range</Text>
          <View style={styles.budgetOptions}>
            {budgetOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.budgetOption,
                  budget === option.id && styles.selectedBudgetOption,
                ]}
                onPress={() => setBudget(option.id)}
              >
                <BlurView intensity={20} style={styles.budgetOptionBlur}>
                  <View style={styles.budgetOptionContent}>
                    <Text style={[
                      styles.budgetLabel,
                      budget === option.id && styles.selectedBudgetLabel
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={styles.budgetRange}>{option.range}</Text>
                  </View>
                </BlurView>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.nextButton, (!duration.trim() || !budget) && styles.disabledButton]}
        onPress={() => duration.trim() && budget && setStep(3)}
        disabled={!duration.trim() || !budget}
      >
        <LinearGradient
          colors={(duration.trim() && budget) ? ['#00D4FF', '#7C3AED'] : ['#4A5568', '#4A5568']}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>Next</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderStep3 = () => (
    <Animated.View
      style={[
        styles.stepContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.stepTitle}>Travel Style</Text>
      <Text style={styles.stepSubtitle}>What kind of experience are you looking for?</Text>

      <View style={styles.stylesGrid}>
        {travelStyles.map((style) => (
          <TouchableOpacity
            key={style.id}
            style={[
              styles.styleOption,
              selectedStyles.includes(style.id) && styles.selectedStyleOption,
            ]}
            onPress={() => handleStyleToggle(style.id)}
          >
            <BlurView intensity={20} style={styles.styleOptionBlur}>
              <View style={styles.styleOptionContent}>
                <Text style={styles.styleIcon}>{style.icon}</Text>
                <Text style={[
                  styles.styleLabel,
                  selectedStyles.includes(style.id) && styles.selectedStyleLabel
                ]}>
                  {style.label}
                </Text>
              </View>
            </BlurView>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextButton, selectedStyles.length === 0 && styles.disabledButton]}
        onPress={() => selectedStyles.length > 0 && generateItinerary()}
        disabled={selectedStyles.length === 0 || isGenerating}
      >
        <LinearGradient
          colors={selectedStyles.length > 0 ? ['#00D4FF', '#7C3AED'] : ['#4A5568', '#4A5568']}
          style={styles.buttonGradient}
        >
          {isGenerating ? (
            <View style={styles.loadingContent}>
              <Text style={styles.buttonText}>Generating...</Text>
              <Sparkles size={20} color="#FFFFFF" style={styles.loadingIcon} />
            </View>
          ) : (
            <>
              <Text style={styles.buttonText}>Generate Itinerary</Text>
              <Sparkles size={20} color="#FFFFFF" style={styles.buttonIcon} />
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderStep4 = () => (
    <Animated.View
      style={[
        styles.stepContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.stepTitle}>Your Itinerary</Text>
      <Text style={styles.stepSubtitle}>{destination} • {duration} days • {travelers} travelers</Text>

      <ScrollView style={styles.itineraryContainer} showsVerticalScrollIndicator={false}>
        <BlurView intensity={20} style={styles.itineraryBlur}>
          <View style={styles.itineraryContent}>
            <Text style={styles.itineraryText}>{generatedItinerary?.content}</Text>
          </View>
        </BlurView>
      </ScrollView>

      <View style={styles.itineraryActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => setStep(1)}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
            style={styles.actionButtonGradient}
          >
            <Text style={styles.actionButtonText}>New Trip</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <LinearGradient
            colors={['#00D4FF', '#7C3AED']}
            style={styles.actionButtonGradient}
          >
            <Text style={styles.actionButtonText}>Save Itinerary</Text>
            <Star size={16} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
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
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoid}
          >
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${(step / 4) * 100}%` }]} />
              </View>
              <Text style={styles.progressText}>Step {step} of 4</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
              {step === 4 && renderStep4()}
            </ScrollView>
          </KeyboardAvoidingView>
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
  keyboardAvoid: {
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
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 100,
    paddingBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: 4,
    backgroundColor: '#00D4FF',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: 40,
  },
  inputContainer: {
    marginBottom: 40,
  },
  inputBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 12,
  },
  detailsContainer: {
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  budgetOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetOption: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  selectedBudgetOption: {
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  budgetOptionBlur: {
    borderRadius: 12,
  },
  budgetOptionContent: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  budgetLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  selectedBudgetLabel: {
    color: '#00D4FF',
  },
  budgetRange: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  styleOption: {
    width: (width - 60) / 2,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  selectedStyleOption: {
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  styleOptionBlur: {
    borderRadius: 16,
  },
  styleOptionContent: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  styleIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  styleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  selectedStyleLabel: {
    color: '#00D4FF',
  },
  nextButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingIcon: {
    marginLeft: 8,
  },
  itineraryContainer: {
    flex: 1,
    marginBottom: 20,
  },
  itineraryBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  itineraryContent: {
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  itineraryText: {
    fontSize: 16,
    color: '#E2E8F0',
    lineHeight: 24,
  },
  itineraryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 6,
  },
});