import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { trpc } from '@/lib/trpc';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider?: string;
  createdAt: string;
  tripsCount?: number;
  countriesVisited?: number;
  totalDistance?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  googleAuth: (idToken: string, accessToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const STORAGE_KEY = 'auth_token';
const USER_KEY = 'auth_user';

// Web storage fallback
const webStorage = {
  getItem: (key: string) => {
    if (typeof window !== 'undefined') {
      return Promise.resolve(localStorage.getItem(key));
    }
    return Promise.resolve(null);
  },
  setItem: (key: string, value: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    }
    return Promise.resolve();
  },
  deleteItem: (key: string) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
    return Promise.resolve();
  },
};

const storage = Platform.OS === 'web' ? webStorage : {
  getItem: SecureStore.getItemAsync,
  setItem: SecureStore.setItemAsync,
  deleteItem: SecureStore.deleteItemAsync,
};

export const [AuthProvider, useAuth] = createContextHook((): AuthContextType => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loginMutation = trpc.auth.login.useMutation();
  const registerMutation = trpc.auth.register.useMutation();
  const googleAuthMutation = trpc.auth.googleAuth.useMutation();
  const profileQuery = trpc.auth.profile.useQuery(
    { token: token || '' },
    { enabled: !!token }
  );

  const clearError = useCallback(() => setError(null), []);

  const saveAuthData = useCallback(async (userData: User, authToken: string) => {
    try {
      await storage.setItem(STORAGE_KEY, authToken);
      await storage.setItem(USER_KEY, JSON.stringify(userData));
      setToken(authToken);
      setUser(userData);
    } catch (err) {
      console.error('Failed to save auth data:', err);
    }
  }, []);

  const clearAuthData = useCallback(async () => {
    try {
      await storage.deleteItem(STORAGE_KEY);
      await storage.deleteItem(USER_KEY);
      setToken(null);
      setUser(null);
    } catch (err) {
      console.error('Failed to clear auth data:', err);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const result = await loginMutation.mutateAsync({ email, password });
      await saveAuthData(result.user, result.token);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [loginMutation, saveAuthData]);

  const register = useCallback(async (email: string, password: string, name: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const result = await registerMutation.mutateAsync({ email, password, name });
      await saveAuthData(result.user, result.token);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [registerMutation, saveAuthData]);

  const googleAuth = useCallback(async (idToken: string, accessToken?: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const result = await googleAuthMutation.mutateAsync({ idToken, accessToken });
      await saveAuthData(result.user, result.token);
    } catch (err: any) {
      setError(err.message || 'Google authentication failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [googleAuthMutation, saveAuthData]);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await clearAuthData();
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [clearAuthData]);

  // Load stored auth data on app start
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedToken = await storage.getItem(STORAGE_KEY);
        const storedUser = await storage.getItem(USER_KEY);
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error('Failed to load stored auth:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  // Update user data when profile query succeeds
  useEffect(() => {
    if (profileQuery.data && token) {
      setUser(profileQuery.data);
      // Update stored user data
      storage.setItem(USER_KEY, JSON.stringify(profileQuery.data));
    }
  }, [profileQuery.data, token]);

  return useMemo(() => ({
    user,
    token,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending || googleAuthMutation.isPending,
    isAuthenticated: !!user && !!token,
    login,
    register,
    googleAuth,
    logout,
    error,
    clearError,
  }), [user, token, isLoading, loginMutation.isPending, registerMutation.isPending, googleAuthMutation.isPending, login, register, googleAuth, logout, error, clearError]);
});