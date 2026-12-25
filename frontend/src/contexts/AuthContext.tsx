import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { get, post, setToken, getToken, clearToken } from '../lib/api';
import type { User, AuthResponse } from '../../../shared/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ error: string | null }>;
  signup: (email: string, password?: string, name?: string) => Promise<{ error: string | null }>;
  demoLogin: (role?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const DEFAULT_MOCK_USER: User = {
  id: 'usr-demo',
  email: 'alex.mercer@mirror.ai',
  name: 'Alex Mercer',
  tier: 'PRO',
  sessionsUsedThisMonth: 24,
  createdAt: new Date().toISOString(),
};

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount: check token or mock session in localStorage
  const refreshUser = useCallback(async () => {
    const token = getToken();

    if (token) {
      try {
        const result = await get<User>('/users/me');
        if (result.data) {
          setUser(result.data);
          setIsLoading(false);
          return;
        }
        if (result.error && result.error.code !== 'NETWORK_ERROR') {
          clearToken();
        }
      } catch {
        // Backend offline
      }
    }

    const savedMockUser = localStorage.getItem('mirror_mock_user');
    if (savedMockUser) {
      try {
        setUser(JSON.parse(savedMockUser));
        setIsLoading(false);
        return;
      } catch {
        localStorage.removeItem('mirror_mock_user');
      }
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login: Connects to SQLite database; fallback to mock user only if server offline
  const login = async (email: string, password?: string) => {
    try {
      const result = await post<AuthResponse>('/auth/login', {
        email,
        password: password || 'demo1234',
      });

      if (result.data) {
        setToken(result.data.token);
        setUser(result.data.user);
        localStorage.removeItem('mirror_mock_user');
        return { error: null };
      }

      if (result.error && result.error.code !== 'NETWORK_ERROR') {
        return { error: result.error.message };
      }
    } catch {
      // Backend is offline — proceed in mock mode
    }

    // Offline mock authorization fallback
    const mockUser: User = {
      id: 'usr-' + Date.now().toString(36),
      email: email || 'alex.mercer@mirror.ai',
      name: email ? email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).trim() || 'Alex Mercer' : 'Alex Mercer',
      tier: 'PRO',
      sessionsUsedThisMonth: 24,
      createdAt: new Date().toISOString(),
    };

    setToken('mock-jwt-token-' + Date.now());
    setUser(mockUser);
    localStorage.setItem('mirror_mock_user', JSON.stringify(mockUser));
    return { error: null };
  };

  // Sign up: Creates real account in SQLite database; fallback only if server offline
  const signup = async (email: string, password?: string, name?: string) => {
    try {
      const result = await post<AuthResponse>('/auth/signup', {
        email,
        password: password || 'demo1234',
        name: name || 'Presenter',
      });

      if (result.data) {
        setToken(result.data.token);
        setUser(result.data.user);
        localStorage.removeItem('mirror_mock_user');
        return { error: null };
      }

      if (result.error && result.error.code !== 'NETWORK_ERROR') {
        return { error: result.error.message };
      }
    } catch {
      // Backend offline
    }

    const mockUser: User = {
      id: 'usr-' + Date.now().toString(36),
      email: email || 'alex.mercer@mirror.ai',
      name: name || (email ? email.split('@')[0] : 'Alex Mercer'),
      tier: 'PRO',
      sessionsUsedThisMonth: 0,
      createdAt: new Date().toISOString(),
    };

    setToken('mock-jwt-token-' + Date.now());
    setUser(mockUser);
    localStorage.setItem('mirror_mock_user', JSON.stringify(mockUser));
    return { error: null };
  };

  // One-click demo login for presentations — backed by SQLite
  const demoLogin = async (role?: string) => {
    try {
      const result = await post<AuthResponse>('/auth/login', {
        email: 'alex.mercer@mirror.ai',
        password: 'demo1234',
      });

      if (result.data) {
        setToken(result.data.token);
        setUser(result.data.user);
        localStorage.removeItem('mirror_mock_user');
        return;
      }
    } catch {
      // offline fallback
    }

    const mockUser: User = {
      ...DEFAULT_MOCK_USER,
      name: role === 'faculty' ? 'Dr. Harrison Vance' : 'Alex Mercer',
    };
    setToken('mock-jwt-token-demo');
    setUser(mockUser);
    localStorage.setItem('mirror_mock_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem('mirror_mock_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        demoLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
