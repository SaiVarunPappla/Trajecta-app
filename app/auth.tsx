import { useAuth } from '@/providers/AuthProvider';
import * as AuthSession from 'expo-auth-session';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { ArrowRight, Chrome, Eye, EyeOff, Lock, Mail, User } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../lib/auth';

const { width, height } = Dimensions.get('window');

WebBrowser.maybeCompleteAuthSession();

const googleClientId = '717799251742-rair72r4f5vis28r0b20cmr5ukn2vak6.apps.googleusercontent.com';

const getRedirectUri = () => {
  if (Platform.OS === 'web') {
    return window.location.origin;
  }
  return AuthSession.makeRedirectUri({ scheme: 'trajecta' });
};

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  
  const { signIn, signUp, error, clearError } = useAuth();
  const router = useRouter();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Handle keyboard visibility
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: googleClientId,
      scopes: ['openid', 'profile', 'email'],
      redirectUri: getRedirectUri(),
      responseType: AuthSession.ResponseType.Code,
      prompt: AuthSession.Prompt.SelectAccount,
    },
    discovery
  );

  useEffect(() => {
    if (response?.type === 'success') {
      const { code, id_token, access_token } = response.params;
      if (code || id_token || access_token) {
        handleGoogleAuthSuccess(id_token || access_token || code);
      }
    } else if (response?.type === 'error') {
      console.error('Google auth error:', response.error);
      setIsLoading(false);
      Alert.alert('Authentication Error', response.error?.message || 'Google authentication failed');
    } else if (response?.type === 'dismiss') {
      setIsLoading(false);
    }
  }, [response]);

  const handleGoogleAuthSuccess = async (token: string) => {
    try {
      setIsLoading(true);
      await AuthService.signInWithGoogle();
      Alert.alert('Welcome!', 'Google authentication successful');
      setTimeout(() => router.replace('/(tabs)/home'), 1000);
    } catch (err: any) {
      Alert.alert('Authentication Failed', err.message || 'Google authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!isLogin && !name.trim()) {
      newErrors.name = 'Name is required';
    } else if (!isLogin && name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleMode = () => {
    clearError();
    setErrors({});
    setIsLoading(false);
    setIsLogin(!isLogin);
    Keyboard.dismiss();
  };

  const handleGoogleAuth = async () => {
    try {
      setIsLoading(true);
      Keyboard.dismiss();
      
      // Use Supabase OAuth for better compatibility
      const result = await AuthService.signInWithGoogle();
      if (result && 'url' in result && result.url) {
        await WebBrowser.openBrowserAsync(result.url);
      }
    } catch (err: any) {
      console.error('Google auth error:', err);
      
      // Show user-friendly error message
      Alert.alert(
        'Google Authentication Unavailable', 
        err.message || 'Google authentication is not configured yet. Please use email/password login instead.',
        [
          { text: 'OK', style: 'default' }
        ]
      );
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      clearError();
      Keyboard.dismiss();

      if (isLogin) {
        await signIn(email.trim(), password);
        Alert.alert('Welcome back!', 'Login successful');
        setTimeout(() => router.replace('/(tabs)/home'), 1000);
      } else {
        await signUp(email.trim(), password, name.trim());
        Alert.alert('Account Created!', 'Registration successful');
        setTimeout(() => router.replace('/(tabs)/home'), 1000);
      }
    } catch (err: any) {
      Alert.alert(
        isLogin ? 'Login Failed' : 'Registration Failed',
        err.message || (isLogin ? 'Please check your credentials' : 'Please try again')
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              keyboardVisible && styles.scrollContentKeyboard
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View
              style={[
                styles.content,
                { opacity: fadeAnim },
              ]}
            >
              <View style={styles.header}>
                <View style={styles.logoContainer}>
                  <View style={styles.logo}>
                    <Text style={styles.logoText}>T</Text>
                  </View>
                </View>
                <Text style={styles.title}>Trajecta</Text>
                <Text style={styles.subtitle}>
                  {isLogin ? 'Welcome back, explorer' : 'Begin your journey'}
                </Text>
              </View>

              <BlurView intensity={20} tint="dark" style={styles.formCard}>
                <View style={styles.cardContent}>
                  <View style={styles.modeToggle}>
                    <TouchableOpacity
                      style={[styles.modeButton, isLogin && styles.activeModeButton]}
                      onPress={() => !isLogin && toggleMode()}
                      disabled={isLoading}
                    >
                      <Text style={[styles.modeText, isLogin && styles.activeModeText]}>
                        Sign In
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modeButton, !isLogin && styles.activeModeButton]}
                      onPress={() => isLogin && toggleMode()}
                      disabled={isLoading}
                    >
                      <Text style={[styles.modeText, !isLogin && styles.activeModeText]}>
                        Sign Up
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.formFields}>
                    {!isLogin && (
                      <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Full Name</Text>
                        <View style={styles.inputWrapper}>
                          <User size={20} color="#667eea" style={styles.inputIcon} />
                          <TextInput
                            style={styles.textInput}
                            placeholder="Enter your full name"
                            placeholderTextColor="rgba(255,255,255,0.7)"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            returnKeyType="next"
                            blurOnSubmit={false}
                          />
                        </View>
                        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                      </View>
                    )}

                    <View style={styles.inputContainer}>
                      <Text style={styles.inputLabel}>Email Address</Text>
                      <View style={styles.inputWrapper}>
                        <Mail size={20} color="#667eea" style={styles.inputIcon} />
                        <TextInput
                          style={styles.textInput}
                          placeholder="Enter your email"
                          placeholderTextColor="rgba(255,255,255,0.7)"
                          value={email}
                          onChangeText={setEmail}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          returnKeyType="next"
                          blurOnSubmit={false}
                        />
                      </View>
                      {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>

                    <View style={styles.inputContainer}>
                      <Text style={styles.inputLabel}>Password</Text>
                      <View style={styles.inputWrapper}>
                        <Lock size={20} color="#667eea" style={styles.inputIcon} />
                        <TextInput
                          style={styles.textInput}
                          placeholder="Enter your password"
                          placeholderTextColor="rgba(255,255,255,0.7)"
                          value={password}
                          onChangeText={setPassword}
                          secureTextEntry={!showPassword}
                          returnKeyType="done"
                          blurOnSubmit={false}
                        />
                        <TouchableOpacity
                          onPress={() => setShowPassword(!showPassword)}
                          style={styles.eyeIcon}
                        >
                          {showPassword ? (
                            <EyeOff size={20} color="rgba(255, 255, 255, 0.6)" />
                          ) : (
                            <Eye size={20} color="rgba(255, 255, 255, 0.6)" />
                          )}
                        </TouchableOpacity>
                      </View>
                      {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>
                  </View>

                  {error && (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={handleSubmit}
                    disabled={isLoading}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.buttonGradient}
                    >
                      {isLoading ? (
                        <ActivityIndicator size={20} color="white" />
                      ) : (
                        <>
                          <Text style={styles.primaryButtonText}>
                            {isLogin ? 'Sign In' : 'Create Account'}
                          </Text>
                          <ArrowRight size={20} color="white" />
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>

                  <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <TouchableOpacity
                    style={styles.googleButton}
                    onPress={handleGoogleAuth}
                    disabled={isLoading}
                    activeOpacity={0.9}
                  >
                    <View style={styles.googleContent}>
                      <Chrome size={20} color="#667eea" />
                      <Text style={styles.googleText}>Continue with Google</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.skipButton}
                    onPress={() => {
                      Alert.alert('Guest Mode', 'You can sign in later from your profile');
                      router.replace('/(tabs)/home');
                    }}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    <BlurView intensity={10} tint="dark" style={styles.skipBlur}>
                      <Text style={styles.skipText}>Skip for now</Text>
                      <Text style={styles.skipSubtext}>Continue as guest</Text>
                    </BlurView>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  scrollContentKeyboard: {
    paddingVertical: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    minHeight: height * 0.85,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: 'white',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontWeight: '400',
  },
  formCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardContent: {
    padding: 24,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 28,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeModeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  modeText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  activeModeText: {
    color: 'white',
  },
  formFields: {
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: 'white',
    paddingVertical: 4,
  },
  eyeIcon: {
    padding: 4,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    marginTop: 4,
  },
  primaryButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 20,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: 'white',
    marginRight: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  dividerText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '500',
  },
  googleButton: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  googleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  googleText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 12,
  },
  skipButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  skipBlur: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 2,
  },
  skipSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400',
  },
});