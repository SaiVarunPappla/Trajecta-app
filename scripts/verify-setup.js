#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Trajecta App Setup...\n');

// Check environment variables
console.log('📋 Checking Environment Variables:');
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const requiredVars = [
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_KEY',
    'EXPO_PUBLIC_GOOGLE_MAPS_API_KEY',
    'EXPO_PUBLIC_WEATHER_API_KEY',
    'EXPO_PUBLIC_GEMINI_API_KEY',
    'EXPO_PUBLIC_GOOGLE_CLIENT_ID'
  ];
  
  requiredVars.forEach(varName => {
    if (envContent.includes(varName)) {
      console.log(`  ✅ ${varName}`);
    } else {
      console.log(`  ❌ ${varName} - MISSING`);
    }
  });
} else {
  console.log('  ❌ .env file not found');
}

// Check package.json dependencies
console.log('\n📦 Checking Dependencies:');
const packagePath = path.join(process.cwd(), 'package.json');
if (fs.existsSync(packagePath)) {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const requiredDeps = [
    '@supabase/supabase-js',
    'react-native-url-polyfill',
    '@react-native-async-storage/async-storage',
    'expo-location',
    'react-native-calendars',
    '@google/generative-ai',
    '@trpc/react-query',
    '@trpc/server'
  ];
  
  requiredDeps.forEach(dep => {
    if (dependencies[dep]) {
      console.log(`  ✅ ${dep} - v${dependencies[dep]}`);
    } else {
      console.log(`  ❌ ${dep} - MISSING`);
    }
  });
} else {
  console.log('  ❌ package.json not found');
}

// Check key files
console.log('\n📁 Checking Key Files:');
const keyFiles = [
  'utils/supabase.ts',
  'lib/auth.ts',
  'lib/database.ts',
  'lib/services/maps.ts',
  'lib/services/weather.ts',
  'lib/services/ai.ts',
  'providers/AuthProvider.tsx',
  'providers/TravelProvider.tsx',
  'components/AITripPlanner.tsx',
  'supabase-schema.sql'
];

keyFiles.forEach(file => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - MISSING`);
  }
});

// Check Supabase configuration
console.log('\n🗄️ Checking Supabase Configuration:');
const supabaseUtilsPath = path.join(process.cwd(), 'utils/supabase.ts');
if (fs.existsSync(supabaseUtilsPath)) {
  const supabaseContent = fs.readFileSync(supabaseUtilsPath, 'utf8');
  
  if (supabaseContent.includes('react-native-url-polyfill/auto')) {
    console.log('  ✅ URL polyfill imported');
  } else {
    console.log('  ❌ URL polyfill missing');
  }
  
  if (supabaseContent.includes('EXPO_PUBLIC_SUPABASE_KEY')) {
    console.log('  ✅ Using EXPO_PUBLIC_SUPABASE_KEY');
  } else {
    console.log('  ❌ Not using EXPO_PUBLIC_SUPABASE_KEY');
  }
  
  if (supabaseContent.includes('AsyncStorage')) {
    console.log('  ✅ AsyncStorage configured');
  } else {
    console.log('  ❌ AsyncStorage not configured');
  }
} else {
  console.log('  ❌ utils/supabase.ts not found');
}

console.log('\n🎯 Setup Verification Complete!');
console.log('\n📋 Next Steps:');
console.log('1. Run the SQL schema in your Supabase dashboard');
console.log('2. Start the app: npm start');
console.log('3. Test the "Test Connection" button in the home screen');
console.log('4. Try the AI Trip Planner functionality');
console.log('\n🚀 Your app should be ready to run!');