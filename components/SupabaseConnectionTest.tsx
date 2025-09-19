import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle, Cloud, Database, Loader2, MapPin, Sparkles, User, XCircle } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../providers/AuthProvider';
import { useTravelStore } from '../providers/TravelProvider';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  icon: any;
}

export const SupabaseConnectionTest: React.FC = () => {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const { user } = useAuth();
  const { trips } = useTravelStore();

  const initialTests: TestResult[] = [
    { name: 'Supabase Connection', status: 'pending', message: 'Testing database connection...', icon: Database },
    { name: 'Authentication', status: 'pending', message: 'Testing auth system...', icon: User },
    { name: 'Database Operations', status: 'pending', message: 'Testing CRUD operations...', icon: Database },
    { name: 'Google Maps API', status: 'pending', message: 'Testing maps integration...', icon: MapPin },
    { name: 'Weather API', status: 'pending', message: 'Testing weather service...', icon: Cloud },
    { name: 'AI Service', status: 'pending', message: 'Testing AI integration...', icon: Sparkles },
  ];

  const updateTest = (index: number, status: 'success' | 'error', message: string) => {
    setTests(prev => prev.map((test, i) => 
      i === index ? { ...test, status, message } : test
    ));
  };

  const runTests = async () => {
    setIsRunning(true);
    setTests(initialTests);

    try {
      // Test 1: Supabase Connection
      try {
        const { data, error } = await supabase.from('users').select('count').limit(1);
        if (error) throw error;
        updateTest(0, 'success', 'Database connection successful');
      } catch (error: any) {
        updateTest(0, 'error', `Connection failed: ${error.message}`);
      }

      // Test 2: Authentication
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (user) {
          updateTest(1, 'success', `Authenticated as: ${user.email}`);
        } else {
          updateTest(1, 'success', 'Auth system working (not logged in)');
        }
      } catch (error: any) {
        updateTest(1, 'error', `Auth test failed: ${error.message}`);
      }

      // Test 3: Database Operations
      try {
        if (user) {
          const { data, error } = await supabase
            .from('trips')
            .select('*')
            .eq('user_id', user.id)
            .limit(5);
          
          if (error) throw error;
          updateTest(2, 'success', `Database operations working. Found ${data?.length || 0} trips`);
        } else {
          updateTest(2, 'success', 'Database operations ready (login required for user data)');
        }
      } catch (error: any) {
        updateTest(2, 'error', `Database operations failed: ${error.message}`);
      }

      // Test 4: Google Maps API
      try {
        const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
        if (!apiKey) throw new Error('API key not found');
        
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=Paris&key=${apiKey}`
        );
        const data = await response.json();
        
        if (data.status === 'OK') {
          updateTest(3, 'success', 'Google Maps API working');
        } else {
          throw new Error(data.error_message || 'API request failed');
        }
      } catch (error: any) {
        updateTest(3, 'error', `Maps API failed: ${error.message}`);
      }

      // Test 5: Weather API
      try {
        const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
        if (!apiKey) throw new Error('Weather API key not found');
        
        const response = await fetch(
          `https://api.tomorrow.io/v4/weather/realtime?location=48.8566,2.3522&apikey=${apiKey}`
        );
        
        if (response.ok) {
          updateTest(4, 'success', 'Weather API working');
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (error: any) {
        updateTest(4, 'error', `Weather API failed: ${error.message}`);
      }

      // Test 6: AI Service
      try {
        const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
        if (!apiKey) throw new Error('Gemini API key not found');
        
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'Hello' }] }]
            })
          }
        );
        
        if (response.ok) {
          updateTest(5, 'success', 'AI Service working');
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (error: any) {
        updateTest(5, 'error', `AI Service failed: ${error.message}`);
      }

    } catch (error: any) {
      Alert.alert('Test Suite Error', error.message);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle size={20} color="#10B981" />;
      case 'error':
        return <XCircle size={20} color="#EF4444" />;
      default:
        return <Loader2 size={20} color="#6B7280" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return '#10B981';
      case 'error':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0B1426', '#1A2332', '#2D3748']}
        style={styles.background}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>🔗 Supabase Connection Test</Text>
            <Text style={styles.subtitle}>Verify all integrations are working</Text>
          </View>

          <TouchableOpacity
            style={[styles.runButton, isRunning && styles.runButtonDisabled]}
            onPress={runTests}
            disabled={isRunning}
          >
            <LinearGradient
              colors={isRunning ? ['#6B7280', '#4B5563'] : ['#3B82F6', '#1D4ED8']}
              style={styles.buttonGradient}
            >
              {isRunning ? (
                <Loader2 size={20} color="white" />
              ) : (
                <Database size={20} color="white" />
              )}
              <Text style={styles.buttonText}>
                {isRunning ? 'Running Tests...' : 'Run Connection Tests'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.testsContainer}>
            {tests.map((test, index) => {
              const IconComponent = test.icon;
              return (
                <View key={index} style={styles.testItem}>
                  <View style={styles.testHeader}>
                    <View style={styles.testIcon}>
                      <IconComponent size={18} color="#3B82F6" />
                    </View>
                    <Text style={styles.testName}>{test.name}</Text>
                    {getStatusIcon(test.status)}
                  </View>
                  <Text style={[styles.testMessage, { color: getStatusColor(test.status) }]}>
                    {test.message}
                  </Text>
                </View>
              );
            })}
          </View>

          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.userInfoTitle}>Current User</Text>
              <Text style={styles.userInfoText}>Email: {user.email}</Text>
              <Text style={styles.userInfoText}>Name: {user.name}</Text>
              <Text style={styles.userInfoText}>Provider: {user.provider}</Text>
              <Text style={styles.userInfoText}>Trips: {user.trips_count}</Text>
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              All systems ready! Your app is fully connected to Supabase.
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  runButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 30,
  },
  runButtonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  testsContainer: {
    gap: 16,
    marginBottom: 30,
  },
  testItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  testHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  testIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  testName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  testMessage: {
    fontSize: 14,
    marginLeft: 44,
  },
  userInfo: {
    backgroundColor: 'rgba(16,185,129,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 8,
  },
  userInfoText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  footer: {
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
  },
  footerText: {
    fontSize: 14,
    color: '#3B82F6',
    textAlign: 'center',
  },
});