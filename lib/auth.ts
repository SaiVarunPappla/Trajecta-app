import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider: string;
  provider_id?: string;
  email_verified: boolean;
  trips_count: number;
  countries_visited: number;
  total_distance: number;
  created_at?: string;
}

export class AuthService {
  // Initialize Google Sign-In
  static initializeGoogleSignIn() {
    console.log('Google Sign-In initialized (using Supabase OAuth)');
  }

  // Email/Password Registration
  static async registerWithEmail(email: string, password: string, name: string) {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create user profile in our users table
        try {
          const { data: userData, error: userError } = await supabase
            .from('users')
            .insert({
              id: authData.user.id,
              email: authData.user.email!,
              name,
              provider: 'email',
              email_verified: false,
            })
            .select()
            .single();

          if (userError) {
            console.warn('Users table not found, using basic auth data:', userError);
            // Return basic user data if users table doesn't exist
            return { 
              user: {
                id: authData.user.id,
                email: authData.user.email!,
                name,
                provider: 'email',
                email_verified: false,
                trips_count: 0,
                countries_visited: 0,
                total_distance: 0,
              }, 
              session: authData.session 
            };
          }
          return { user: userData, session: authData.session };
        } catch (error) {
          console.warn('Error creating user profile, using basic auth data:', error);
          return { 
            user: {
              id: authData.user.id,
              email: authData.user.email!,
              name,
              provider: 'email',
              email_verified: false,
              trips_count: 0,
              countries_visited: 0,
              total_distance: 0,
            }, 
            session: authData.session 
          };
        }
      }

      return { user: null, session: null };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Email/Password Login
  static async loginWithEmail(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Get user profile
        try {
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (userError) {
            console.warn('Users table not found, using basic auth data:', userError);
            return { 
              user: {
                id: data.user.id,
                email: data.user.email!,
                name: data.user.user_metadata?.name || 'User',
                provider: 'email',
                email_verified: data.user.email_confirmed_at ? true : false,
                trips_count: 0,
                countries_visited: 0,
                total_distance: 0,
              }, 
              session: data.session 
            };
          }
          return { user: userData, session: data.session };
        } catch (error) {
          console.warn('Error fetching user profile, using basic auth data:', error);
          return { 
            user: {
              id: data.user.id,
              email: data.user.email!,
              name: data.user.user_metadata?.name || 'User',
              provider: 'email',
              email_verified: data.user.email_confirmed_at ? true : false,
              trips_count: 0,
              countries_visited: 0,
              total_distance: 0,
            }, 
            session: data.session 
          };
        }
      }

      return { user: null, session: null };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Google Sign-In using Supabase OAuth
  static async signInWithGoogle() {
    try {
      const redirectUri = AuthSession.makeRedirectUri();

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUri,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      // Handle specific error cases
      if (error) {
        if (error.message?.includes('provider is not enabled') || 
            error.message?.includes('Unsupported provider')) {
          throw new Error('Google authentication is not configured yet. Please use email/password login or contact support.');
        }
        throw error;
      }

      if (data.url) {
        // Use WebBrowser for OAuth flow
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUri
        );

        if (result.type === 'success') {
          // Handle the OAuth callback
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) throw sessionError;
          
          if (sessionData.session?.user) {
            return {
              user: {
                id: sessionData.session.user.id,
                email: sessionData.session.user.email!,
                name: sessionData.session.user.user_metadata?.name || 'User',
                avatar: sessionData.session.user.user_metadata?.avatar_url,
                provider: 'google',
                email_verified: true,
                trips_count: 0,
                countries_visited: 0,
                total_distance: 0,
              },
              session: sessionData.session,
            };
          }
        } else if (result.type === 'cancel') {
          throw new Error('Google authentication was cancelled');
        }
        
        return { user: null, session: null, url: data.url };
      }

      return { user: null, session: null };
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      
      // Provide user-friendly error messages
      if (error.message?.includes('provider is not enabled') || 
          error.message?.includes('Unsupported provider')) {
        throw new Error('Google authentication is not set up yet. Please use email/password login instead.');
      } else if (error.message?.includes('cancelled')) {
        throw new Error('Google authentication was cancelled');
      } else {
        throw new Error('Google authentication failed. Please try again or use email/password login.');
      }
    }
  }

  // Sign Out
  static async signOut() {
    try {
      // await GoogleSignin.signOut(); // Commented for Expo Go
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  // Get Current User
  static async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        try {
          const { data: userData, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error) {
            console.warn('Users table not found, using basic auth data:', error);
            return {
              id: user.id,
              email: user.email!,
              name: user.user_metadata?.name || 'User',
              provider: 'email',
              email_verified: user.email_confirmed_at ? true : false,
              trips_count: 0,
              countries_visited: 0,
              total_distance: 0,
            };
          }
          return userData;
        } catch (error) {
          console.warn('Error fetching user profile, using basic auth data:', error);
          return {
            id: user.id,
            email: user.email!,
            name: user.user_metadata?.name || 'User',
            provider: 'email',
            email_verified: user.email_confirmed_at ? true : false,
            trips_count: 0,
            countries_visited: 0,
            total_distance: 0,
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // Update User Profile
  static async updateUserProfile(userId: string, updates: Partial<User>) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update user profile error:', error);
      throw error;
    }
  }

  // Update User Stats
  static async updateUserStats(userId: string, updates: {
    trips_count?: number;
    countries_visited?: number;
    total_distance?: number;
  }) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update user stats error:', error);
      throw error;
    }
  }

  // Get User Session
  static async getSession() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session;
    } catch (error) {
      console.error('Get session error:', error);
      return null;
    }
  }

  // Listen to Auth Changes
  static onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
}