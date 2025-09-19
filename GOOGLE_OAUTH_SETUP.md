# Google OAuth Setup Guide for Trajecta

## Current Issue
The app is showing "Unsupported provider: provider is not enabled" because Google OAuth is not configured in your Supabase project.

## Quick Fix (Temporary)
The app now handles this error gracefully and shows a user-friendly message. Users can still use email/password authentication while you set up Google OAuth.

## How to Enable Google OAuth in Supabase

### Step 1: Configure Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: `disco-circuit-472507-i9`
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client IDs"
5. Choose "Web application"
6. Add these authorized redirect URIs:
   ```
   https://zcmudrolnuruqcucjnbf.supabase.co/auth/v1/callback
   ```
7. Copy the Client ID and Client Secret

### Step 2: Configure Supabase
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/zcmudrolnuruqcucjnbf)
2. Navigate to "Authentication" > "Providers"
3. Find "Google" and toggle it ON
4. Enter your Google OAuth credentials:
   - **Client ID**: `717799251742-rair72r4f5vis28r0b20cmr5ukn2vak6.apps.googleusercontent.com`
   - **Client Secret**: (Get this from Google Cloud Console)
5. Click "Save"

### Step 3: Test the Integration
1. Restart your Expo development server
2. Try the Google authentication in your app
3. It should now work without the "provider not enabled" error

## Alternative: Disable Google Auth Button (Temporary)
If you want to temporarily hide the Google auth button until it's configured, you can:

1. Open `app/auth.tsx`
2. Find the Google button section
3. Add a condition to hide it:
```tsx
{/* Temporarily hide Google auth until configured */}
{false && (
  <TouchableOpacity
    style={styles.googleButton}
    onPress={handleGoogleAuth}
    // ... rest of the button
  >
)}
```

## Current App Status
✅ **Email/Password Authentication**: Working perfectly
✅ **Error Handling**: Graceful fallback when Google OAuth fails
✅ **User Experience**: Clear error messages
⚠️ **Google OAuth**: Needs Supabase configuration

The app is fully functional with email/password authentication while you set up Google OAuth.