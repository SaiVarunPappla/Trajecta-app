# Troubleshooting Guide

This guide helps you resolve common issues when developing or running Trajecta.

## 🚨 Common Issues

### **Installation & Setup**

#### **Metro bundler fails to start**
```bash
Error: Metro bundler failed to start
```
**Solutions:**
1. Clear Metro cache: `npx expo start --clear`
2. Delete node_modules: `rm -rf node_modules && npm install`
3. Reset Expo cache: `npx expo install --fix`

#### **Dependencies installation fails**
```bash
npm ERR! peer dep missing
```
**Solutions:**
1. Use exact versions: `npm install --legacy-peer-deps`
2. Clear npm cache: `npm cache clean --force`
3. Delete package-lock.json and reinstall

### **Authentication Issues**

#### **Google OAuth "provider not enabled"**
```
Error: Unsupported provider: provider is not enabled
```
**Solutions:**
1. Enable Google provider in Supabase Dashboard
2. Configure OAuth credentials in Supabase
3. Use email/password authentication as fallback
4. Check [Google OAuth Setup Guide](GOOGLE_OAUTH_SETUP.md)

#### **Supabase connection fails**
```
Error: Could not find the table 'public.users'
```
**Solutions:**
1. Run database schema: Copy `supabase-schema.sql` to Supabase SQL Editor
2. Check Supabase URL and keys in `.env`
3. Verify database permissions and RLS policies

### **API Integration Issues**

#### **Google Maps API "REQUEST_DENIED"**
```
Error: Google Maps API error: REQUEST_DENIED
```
**Solutions:**
1. Enable required APIs in Google Cloud Console:
   - Maps JavaScript API
   - Places API
   - Directions API
   - Geocoding API
2. Check API key restrictions
3. Verify billing is enabled
4. App uses fallback mock data when API fails

#### **Weather API fails**
```
Error: Tomorrow.io API error
```
**Solutions:**
1. Check API key in `.env`
2. Verify API quota limits
3. Check network connectivity
4. Use fallback weather data

### **Camera & Media Issues**

#### **Camera permission denied**
```
Error: Camera permission not granted
```
**Solutions:**
1. Grant camera permissions in device settings
2. Restart the app after granting permissions
3. Use development build for full camera functionality
4. Check if running on Expo Go (limited camera access)

#### **Photo save fails**
```
Error: Failed to save photo to gallery
```
**Solutions:**
1. Grant media library permissions
2. Check device storage space
3. Verify write permissions
4. Use development build for full media access

### **Navigation & Routing Issues**

#### **Screen not found**
```
Error: Route not found
```
**Solutions:**
1. Check file naming in `app/` directory
2. Ensure default export in screen components
3. Verify route parameters
4. Check Expo Router configuration

#### **Navigation params missing**
```
Error: Cannot read property of undefined
```
**Solutions:**
1. Check route parameter types
2. Use optional chaining: `params?.id`
3. Provide default values
4. Verify navigation calls

### **Performance Issues**

#### **App runs slowly**
**Solutions:**
1. Enable Hermes engine (usually enabled by default)
2. Optimize images and assets
3. Use React.memo for expensive components
4. Profile with React DevTools
5. Check for memory leaks

#### **Large bundle size**
**Solutions:**
1. Use dynamic imports for screens
2. Optimize images and assets
3. Remove unused dependencies
4. Use tree shaking

### **Build & Deployment Issues**

#### **EAS Build fails**
```
Error: Build failed with exit code 1
```
**Solutions:**
1. Check build logs for specific errors
2. Verify all dependencies are compatible
3. Update Expo SDK if needed
4. Check platform-specific configurations

#### **App crashes on device**
**Solutions:**
1. Check device logs
2. Test on different devices/OS versions
3. Use development build for better debugging
4. Check for platform-specific issues

## 🔧 Debugging Tools

### **Development Tools**
- **Expo DevTools**: Built-in debugging interface
- **React Native Debugger**: Advanced debugging
- **Flipper**: Mobile app debugger
- **Metro bundler logs**: Check terminal output

### **Logging & Monitoring**
```typescript
// Add debug logging
console.log('Debug info:', data);
console.error('Error occurred:', error);

// Use React Query DevTools
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
```

### **Network Debugging**
```typescript
// Check API calls
fetch(url)
  .then(response => {
    console.log('Response status:', response.status);
    return response.json();
  })
  .catch(error => {
    console.error('Network error:', error);
  });
```

## 📱 Platform-Specific Issues

### **iOS Issues**

#### **App doesn't load on iOS Simulator**
**Solutions:**
1. Reset iOS Simulator
2. Clear Expo cache
3. Check iOS version compatibility
4. Restart Xcode and Simulator

#### **Camera not working on iOS**
**Solutions:**
1. Check Info.plist permissions
2. Use development build
3. Test on physical device
4. Verify iOS version compatibility

### **Android Issues**

#### **App crashes on Android**
**Solutions:**
1. Check Android logs: `adb logcat`
2. Verify Android API level compatibility
3. Check memory usage
4. Test on different Android versions

#### **Maps not displaying on Android**
**Solutions:**
1. Add Google Maps API key to `android/app/src/main/AndroidManifest.xml`
2. Enable Maps SDK for Android
3. Check API key restrictions
4. Verify Google Play Services

### **Web Issues**

#### **Features not working on web**
**Solutions:**
1. Check web compatibility of packages
2. Use web-specific implementations
3. Test in different browsers
4. Check console for errors

## 🆘 Getting Help

### **Before Asking for Help**
1. Check this troubleshooting guide
2. Search existing GitHub issues
3. Check Expo documentation
4. Try the solutions above

### **When Asking for Help**
Include:
- **Platform**: iOS/Android/Web
- **Expo SDK version**
- **Node.js version**
- **Error messages** (full stack trace)
- **Steps to reproduce**
- **What you've already tried**

### **Support Channels**
- 🐛 [GitHub Issues](https://github.com/Mastan226ie/Trajecta/issues)
- 💬 [Expo Discord](https://chat.expo.dev)
- 📖 [Expo Documentation](https://docs.expo.dev)
- 🗺️ [Google Maps Support](https://developers.google.com/maps/support)

## 🔄 Reset & Clean Commands

### **Complete Reset**
```bash
# Clear all caches and reinstall
rm -rf node_modules
rm package-lock.json
npm cache clean --force
npm install
npx expo install --fix
npx expo start --clear
```

### **Expo-Specific Reset**
```bash
# Clear Expo cache
npx expo start --clear

# Reset Expo installation
npx expo install --fix

# Clear Metro cache
npx expo start --reset-cache
```

### **Platform-Specific Reset**
```bash
# iOS
npx expo run:ios --clear

# Android
npx expo run:android --clear

# Web
npx expo start --web --clear
```

---

If you're still experiencing issues after trying these solutions, please create a [GitHub issue](https://github.com/Mastan226ie/Trajecta/issues) with detailed information about your problem.