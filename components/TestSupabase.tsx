import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthService } from '../lib/auth';
import { DatabaseService } from '../lib/database';
import { AIService } from '../lib/services/ai';
import { MapsService } from '../lib/services/maps';
import { WeatherService } from '../lib/services/weather';
import { supabase } from '../lib/supabase';

export const TestSupabase: React.FC = () => {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (result: string) => {
    setTestResults(prev => [...prev, result]);
  };

  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    try {
      // Test 1: Supabase Connection
      addResult('🔗 Testing Supabase connection...');
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) {
        addResult(`❌ Supabase connection failed: ${error.message}`);
      } else {
        addResult('✅ Supabase connection successful');
      }

      // Test 2: Authentication Service
      addResult('🔐 Testing Authentication Service...');
      try {
        const currentUser = await AuthService.getCurrentUser();
        addResult(`✅ Auth service working - User: ${currentUser ? 'Logged in' : 'Not logged in'}`);
      } catch (error: any) {
        addResult(`⚠️ Auth service: ${error.message}`);
      }

      // Test 3: Database Service
      addResult('🗄️ Testing Database Service...');
      try {
        // This will fail if user is not logged in, which is expected
        const trips = await DatabaseService.getUserTrips('test-user-id');
        addResult('✅ Database service working');
      } catch (error: any) {
        addResult(`⚠️ Database service: ${error.message} (Expected if not logged in)`);
      }

      // Test 4: Maps Service
      addResult('🗺️ Testing Maps Service...');
      try {
        const places = await MapsService.searchPlaces('Paris', undefined, 5000);
        addResult(`✅ Maps service working - Found ${places.length} places`);
      } catch (error: any) {
        addResult(`❌ Maps service failed: ${error.message}`);
      }

      // Test 5: Weather Service
      addResult('🌤️ Testing Weather Service...');
      try {
        const weather = await WeatherService.getCurrentWeather(48.8566, 2.3522); // Paris coordinates
        addResult(`✅ Weather service working - Temp: ${weather.values.temperature}°C`);
      } catch (error: any) {
        addResult(`❌ Weather service failed: ${error.message}`);
      }

      // Test 6: AI Service
      addResult('🤖 Testing AI Service...');
      try {
        const response = await AIService.chatAboutTravel('What is the best time to visit Paris?');
        addResult(`✅ AI service working - Response length: ${response.length} chars`);
      } catch (error: any) {
        addResult(`❌ AI service failed: ${error.message}`);
      }

      addResult('🎉 All tests completed!');
    } catch (error: any) {
      addResult(`💥 Test suite failed: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supabase Integration Test</Text>
      
      <TouchableOpacity
        style={[styles.button, isRunning && styles.buttonDisabled]}
        onPress={runTests}
        disabled={isRunning}
      >
        <Text style={styles.buttonText}>
          {isRunning ? '🔄 Running Tests...' : '🧪 Run Integration Tests'}
        </Text>
      </TouchableOpacity>

      <View style={styles.results}>
        {testResults.map((result, index) => (
          <Text key={index} style={styles.resultText}>
            {result}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#0B1426',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#6B7280',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  results: {
    flex: 1,
  },
  resultText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 8,
    fontFamily: 'monospace',
  },
});