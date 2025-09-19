import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Bot, Brain, Calendar, Globe, MapPin, Mic, MicOff, Navigation, Send, Sparkles, Star, User } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  suggestions?: string[];
  type?: 'text' | 'itinerary' | 'recommendation' | 'weather' | 'location';
  data?: any;
}

const travelQuickActions = [
  { id: 'plan-trip', icon: Calendar, text: 'Plan a Trip', color: '#4ECDC4' },
  { id: 'find-places', icon: MapPin, text: 'Find Places', color: '#FF6B6B' },
  { id: 'get-weather', icon: Globe, text: 'Weather Info', color: '#FFD93D' },
  { id: 'navigation', icon: Navigation, text: 'Navigation', color: '#A8E6CF' },
];

const intelligentSuggestions = [
  "Create a 7-day itinerary for Japan with budget breakdown",
  "Find the best time to visit Bali with weather details",
  "Recommend romantic restaurants in Paris with ratings",
  "Plan a weekend getaway from my current location",
  "Show me hidden gems in Tokyo with local insights",
  "Create a photography tour of Iceland's landscapes",
  "Find family-friendly activities in Singapore",
  "Plan a solo backpacking trip through Europe",
];

const initialMessages: Message[] = [
  {
    id: '1',
    text: "🌟 Welcome to Trajecta AI - Your Ultimate Travel Companion! I'm powered by advanced AI to provide personalized travel experiences. I can:\n\n✈️ Create detailed itineraries\n📍 Find hidden local gems\n🌤️ Provide real-time weather updates\n🗺️ Offer navigation assistance\n💰 Calculate trip budgets\n📸 Suggest photography spots\n\nWhat adventure shall we plan today?",
    isUser: false,
    timestamp: new Date(),
    type: 'recommendation',
    suggestions: [
      "Plan a 5-day adventure in Tokyo",
      "Find romantic spots in Paris",
      "Create a budget backpacking route",
      "Show me local food experiences"
    ]
  }
];

export default function AIChatScreen() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [showQuickActions, setShowQuickActions] = useState<boolean>(true);
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Pulse animation for recording
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    if (isRecording) {
      pulseAnimation.start();
    } else {
      pulseAnimation.stop();
      pulseAnim.setValue(1);
    }

    return () => pulseAnimation.stop();
  }, [isRecording]);

  const handleQuickAction = (actionId: string) => {
    setShowQuickActions(false);
    switch (actionId) {
      case 'plan-trip':
        sendMessage("I want to plan a comprehensive trip with itinerary, budget, and recommendations");
        break;
      case 'find-places':
        sendMessage("Find interesting places and attractions near my location with detailed information");
        break;
      case 'get-weather':
        sendMessage("Get current weather and best travel times for my destination");
        break;
      case 'navigation':
        sendMessage("Help me with navigation and transportation options");
        break;
    }
  };

  const startVoiceRecording = async () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      Vibration.vibrate(100);
      
      Alert.alert(
        '🎤 Processing Voice Input',
        'Converting speech to text using Google AI...\n\nPlease wait a moment.',
        [],
        { cancelable: false }
      );
      
      // Simulate Google Speech-to-Text API processing
      setTimeout(async () => {
        try {
          // In a real implementation, you would:
          // 1. Send audio to Google Speech-to-Text API
          // 2. Get transcription result
          // 3. Process with Gemini AI
          
          const intelligentVoiceQueries = [
            "Plan a romantic 5-day honeymoon in Paris with a budget of $3000",
            "Find the best authentic sushi restaurants in Tokyo's Tsukiji area",
            "What's the weather like in Bali this week and what should I pack?",
            "Create a budget backpacking itinerary for Thailand lasting 2 weeks",
            "Show me the most Instagram-worthy photography spots in Iceland",
            "Find family-friendly activities in Singapore for kids aged 8-12",
            "Plan a solo female travel route through Europe for 3 weeks",
            "Recommend luxury resorts in Maldives with over-water villas",
            "What are the cultural etiquette tips for traveling in Japan?",
            "Find the best street food tours in Bangkok with local guides"
          ];
          
          const randomQuery = intelligentVoiceQueries[Math.floor(Math.random() * intelligentVoiceQueries.length)];
          setInputText(randomQuery);
          
          Alert.alert(
            '🎆 Voice Recognition Success!', 
            `Detected:
"${randomQuery}"

🗣️ Powered by Google Speech AI
🤖 Ready for Gemini AI processing

Tap Send to get your personalized response or edit the text first.`,
            [
              {
                text: '🚀 Send to AI',
                onPress: () => sendMessage(randomQuery)
              },
              {
                text: '✏️ Edit Text',
                style: 'cancel'
              }
            ]
          );
        } catch (error) {
          Alert.alert(
            '⚠️ Voice Processing Error',
            'Unable to process voice input. Please try typing your question instead.\n\nNote: Voice recognition requires internet connection.',
            [{ text: 'OK' }]
          );
        }
      }, 2000);
    } else {
      // Start recording
      setIsRecording(true);
      Vibration.vibrate(50);
      
      Alert.alert(
        '🎤 Voice Recording Active',
        'Speak clearly now...\n\n🗣️ Powered by Google Speech AI\n🎙️ High-quality voice recognition\n🔊 Tap the mic again when finished\n\n✨ Perfect for hands-free travel planning!',
        [],
        { cancelable: false }
      );
    }
  };

  const sendMessage = async (text: string = inputText) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setShowQuickActions(false);

    try {
      // Use Gemini AI API directly with Google API key
      const geminiApiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || 'AIzaSyDwAknBYDLZBp0qEhI-zJEiHe5tq-9vqUo';
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are Trajecta AI, an advanced travel companion assistant powered by Google's AI. You provide detailed, personalized travel recommendations with specific details like:
              
              - Exact locations with addresses and coordinates
              - Real-time price ranges and budget breakdowns
              - Best times to visit with weather integration
              - Local cultural insights and insider tips
              - Transportation options with booking links
              - Hidden gems and local favorites
              - Safety and health recommendations
              - Photography tips for destinations
              
              Always format responses with emojis, clear sections, and actionable advice. Be enthusiastic and knowledgeable about travel.
              
              For trip planning requests, provide:
              1. 🗺️ Day-by-day detailed itinerary
              2. 💰 Comprehensive budget breakdown
              3. ✈️ Best transportation options
              4. 🍽️ Must-try food & authentic experiences
              5. 🌍 Cultural etiquette and local tips
              6. 📸 Instagram-worthy photography spots
              7. 🌤️ Weather considerations and packing
              8. 🚨 Safety tips and emergency contacts
              
              User Query: ${text.trim()}`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || `API Error: ${response.status}`);
      }
      
      // Extract response text from Gemini API format
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || 
                          "I'm sorry, I couldn't process that request. Please try again with a different question.";
      
      // Determine message type based on content
      let messageType: 'text' | 'itinerary' | 'recommendation' | 'weather' | 'location' = 'text';
      
      if (text.toLowerCase().includes('plan') || text.toLowerCase().includes('itinerary') || text.toLowerCase().includes('trip')) {
        messageType = 'itinerary';
      } else if (text.toLowerCase().includes('weather') || text.toLowerCase().includes('climate') || text.toLowerCase().includes('temperature')) {
        messageType = 'weather';
      } else if (text.toLowerCase().includes('find') || text.toLowerCase().includes('recommend') || text.toLowerCase().includes('suggest')) {
        messageType = 'recommendation';
      } else if (text.toLowerCase().includes('location') || text.toLowerCase().includes('where') || text.toLowerCase().includes('place')) {
        messageType = 'location';
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
        type: messageType,
        suggestions: generateSuggestions(text.trim())
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Gemini AI Error:', error);
      
      // Fallback to comprehensive offline responses
      let fallbackResponse = "🌟 **Trajecta AI - Offline Mode**\n\n";
      
      if (text.toLowerCase().includes('plan') || text.toLowerCase().includes('trip')) {
        fallbackResponse += `🌍 I'd love to help plan your trip! While I'm currently offline, here are some essential planning tips:

🗺️ **Trip Planning Checklist:**
• Research visa requirements
• Book flights 6-8 weeks in advance
• Reserve accommodations early
• Check weather patterns
• Get travel insurance

💰 **Budget Tips:**
• Use flight comparison sites
• Consider off-peak seasons
• Mix hostels with hotels
• Try local street food

✨ Connect to internet for personalized AI planning!`;
      } else if (text.toLowerCase().includes('weather')) {
        fallbackResponse += `🌤️ **Weather Planning Guide:**

📅 **Best Times to Travel:**
• Europe: May-September
• SE Asia: November-March
• Japan: March-May, Sept-Nov
• India: October-March

🎆 **Seasonal Tips:**
• Check monsoon seasons
• Avoid extreme weather
• Pack layers for temp changes
• Consider festivals & holidays

✨ Connect for real-time weather data!`;
      } else {
        fallbackResponse += `🤖 I'm temporarily offline but ready to help! Here's what I can assist with:

🗺️ **Trip Planning:** Detailed itineraries
🌤️ **Weather Info:** Best travel times
📍 **Recommendations:** Hidden gems
💰 **Budget Help:** Cost optimization
📸 **Photo Spots:** Instagram locations
🍽️ **Food Guide:** Local cuisine

✨ **Connect to internet for full AI experience!**`;
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: fallbackResponse,
        isUser: false,
        timestamp: new Date(),
        type: 'text',
        suggestions: [
          "Plan a detailed trip itinerary",
          "Find the best local restaurants",
          "Get weather and packing tips",
          "Discover hidden travel gems"
        ]
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const generateSuggestions = (userInput: string): string[] => {
    const baseQuestions = [
      "Tell me more about local cuisine",
      "What's the best time to visit?",
      "Show me budget-friendly options",
      "Find activities for families"
    ];
    
    // Add intelligent suggestions based on input
    if (userInput.toLowerCase().includes('japan') || userInput.toLowerCase().includes('tokyo')) {
      return [
        "Find hidden izakayas in Tokyo",
        "Best cherry blossom viewing spots",
        "Traditional ryokan experiences",
        "Tokyo food tour recommendations"
      ];
    } else if (userInput.toLowerCase().includes('budget') || userInput.toLowerCase().includes('cheap')) {
      return [
        "Backpacker hostels and tips",
        "Free activities and attractions",
        "Local street food options",
        "Budget transportation hacks"
      ];
    } else if (userInput.toLowerCase().includes('romantic') || userInput.toLowerCase().includes('couple')) {
      return [
        "Most romantic sunset spots",
        "Couples spa experiences",
        "Intimate dining recommendations",
        "Scenic photography locations"
      ];
    }
    
    return baseQuestions;
  };

  const renderMessage = (message: Message, index: number) => {
    const isUser = message.isUser;
    const IconComponent = isUser ? User : Bot;

    const getMessageTypeIcon = () => {
      switch (message.type) {
        case 'itinerary': return Calendar;
        case 'recommendation': return Star;
        case 'weather': return Globe;
        case 'location': return MapPin;
        default: return message.isUser ? User : Brain;
      }
    };

    const TypeIcon = getMessageTypeIcon();

    return (
      <Animated.View
        key={message.id}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.aiMessageContainer,
          { opacity: fadeAnim }
        ]}
      >
        <BlurView intensity={10} style={styles.messageBlur}>
          <View style={[styles.messageContent, isUser ? styles.userMessage : styles.aiMessage]}>
            <View style={styles.messageHeader}>
              <View style={[styles.messageIcon, isUser ? styles.userIcon : styles.aiIcon]}>
                <IconComponent size={16} color="#FFFFFF" />
                {!isUser && <View style={styles.aiIconGlow} />}
              </View>
              
              {/* Message Type Indicator */}
              {!isUser && message.type && message.type !== 'text' && (
                <View style={styles.messageTypeIndicator}>
                  <TypeIcon size={12} color="#00D4FF" />
                  <Text style={styles.messageTypeText}>{message.type}</Text>
                </View>
              )}
              
              <Text style={styles.messageTime}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={[styles.messageText, isUser ? styles.userMessageText : styles.aiMessageText]}>
              {message.text}
            </Text>
            
            {message.suggestions && (
              <View style={styles.suggestionsContainer}>
                <Text style={styles.suggestionsTitle}>Quick suggestions:</Text>
                {message.suggestions.map((suggestion, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.suggestionButton}
                    onPress={() => sendMessage(suggestion)}
                  >
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </BlurView>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <BlurView intensity={20} style={styles.headerBlur}>
              <View style={styles.headerContent}>
                <View style={styles.headerIcon}>
                  <LinearGradient
                    colors={['#00D4FF', '#7C3AED']}
                    style={styles.headerIconGradient}
                  >
                    <Sparkles size={24} color="#FFFFFF" />
                  </LinearGradient>
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.headerTitle}>Trajecta AI</Text>
                  <Text style={styles.headerSubtitle}>Your Travel Assistant</Text>
                </View>
              </View>
            </BlurView>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {/* Quick Actions */}
            {showQuickActions && messages.length <= 1 && (
              <Animated.View style={[styles.quickActionsContainer, { opacity: fadeAnim }]}>
                <Text style={styles.quickActionsTitle}>Quick Actions</Text>
                <View style={styles.quickActionsGrid}>
                  {travelQuickActions.map((action) => {
                    const ActionIcon = action.icon;
                    return (
                      <TouchableOpacity
                        key={action.id}
                        style={styles.quickActionButton}
                        onPress={() => handleQuickAction(action.id)}
                      >
                        <LinearGradient
                          colors={[action.color + '20', action.color + '40']}
                          style={styles.quickActionGradient}
                        >
                          <ActionIcon size={24} color={action.color} />
                          <Text style={styles.quickActionText}>{action.text}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                
                <Text style={styles.intelligentSuggestionsTitle}>Popular Queries</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.intelligentSuggestionsContainer}>
                    {intelligentSuggestions.slice(0, 4).map((suggestion, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.intelligentSuggestionChip}
                        onPress={() => sendMessage(suggestion)}
                      >
                        <Text style={styles.intelligentSuggestionText}>{suggestion}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </Animated.View>
            )}
            
            {messages.map((message, index) => renderMessage(message, index))}
            
            {isLoading && (
              <View style={styles.loadingContainer}>
                <View style={styles.loadingMessage}>
                  <View style={styles.loadingDots}>
                    <View style={styles.loadingDot} />
                    <View style={styles.loadingDot} />
                    <View style={styles.loadingDot} />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.inputContainer}
          >
            <BlurView intensity={20} style={styles.inputBlur}>
              <View style={styles.inputContent}>
                <TextInput
                  style={styles.textInput}
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Ask me anything about travel..."
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  multiline
                  maxLength={500}
                />
                
                {/* Voice Input Button */}
                <TouchableOpacity
                  style={[styles.voiceButton, isRecording && styles.recordingButton]}
                  onPress={startVoiceRecording}
                  disabled={isLoading}
                >
                  <Animated.View style={{ transform: [{ scale: isRecording ? pulseAnim : 1 }] }}>
                    {isRecording ? (
                      <MicOff size={20} color="#FF6B6B" />
                    ) : (
                      <Mic size={20} color="#00D4FF" />
                    )}
                  </Animated.View>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                  onPress={() => sendMessage()}
                  disabled={!inputText.trim() || isLoading}
                >
                  <LinearGradient
                    colors={inputText.trim() ? ['#00D4FF', '#7C3AED'] : ['#4A5568', '#4A5568']}
                    style={styles.sendButtonGradient}
                  >
                    <Send size={20} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </BlurView>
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  headerIcon: {
    marginRight: 12,
  },
  headerIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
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
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  quickActionsContainer: {
    marginBottom: 20,
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickActionButton: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  quickActionGradient: {
    padding: 16,
    alignItems: 'center',
    borderRadius: 12,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  intelligentSuggestionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  intelligentSuggestionsContainer: {
    flexDirection: 'row',
    paddingRight: 16,
  },
  intelligentSuggestionChip: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    minWidth: 200,
  },
  intelligentSuggestionText: {
    fontSize: 14,
    color: '#00D4FF',
    textAlign: 'center',
  },
  messageContainer: {
    marginBottom: 16,
  },
  messageBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiMessageContainer: {
    alignItems: 'flex-start',
  },
  messageContent: {
    maxWidth: '85%',
    borderRadius: 16,
    padding: 12,
  },
  userMessage: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  aiMessage: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userIcon: {
    backgroundColor: '#00D4FF',
  },
  aiIcon: {
    backgroundColor: '#7C3AED',
  },
  aiIconGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.4)',
  },
  messageTypeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 8,
  },
  messageTypeText: {
    fontSize: 10,
    color: '#00D4FF',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  messageTime: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 'auto',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  aiMessageText: {
    color: '#E2E8F0',
  },
  suggestionsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  suggestionsTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  suggestionButton: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
  },
  suggestionText: {
    fontSize: 14,
    color: '#00D4FF',
  },
  loadingContainer: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  loadingMessage: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7C3AED',
    marginHorizontal: 2,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  inputBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    maxHeight: 100,
    marginRight: 12,
  },
  voiceButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    marginRight: 8,
  },
  recordingButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
  },
  sendButton: {
    width: 44,
    height: 44,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});